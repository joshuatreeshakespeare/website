import type { Page } from "@playwright/test";
import axe from "axe-core";
import type { PairOnPage, PseudoElement } from "../harness/color-blindness.ts";
import {
  graphicColorPairs,
  graphicsOverImagesOrGradients,
  type GraphicOnPage,
} from "../harness/controls-and-graphics.ts";
import {
  installElementsBehind,
  pseudoElementCenter,
  type ElementsBehindInPage,
  type PointOnPage,
} from "./elements-behind.ts";
import { inForcedState, pageDocument, type PageDocument } from "./forced-states.ts";
import { linksAndControls } from "./keyboard-steps.ts";

const controls = 'button, input:not([type="hidden"]), select, textarea, summary';

const shapes = "svg circle, svg ellipse, svg line, svg path, svg polygon, svg polyline, svg rect";

// Shapes that only decorate, which WCAG 1.4.11 doesn't hold to 3:1.
const decorativeShapes = [
  { selector: ".site-footer", pseudoElement: "::before" },
  { selector: ".mail-send button", pseudoElement: "::before" },
  { selector: ".mail-send button", pseudoElement: "::after" },
];

// getSelector is the axe utility that names each element in axe's own results, missing from its published types.
type AxeInPage = { setup(): void; teardown(): void; utils: { getSelector(element: Element): string } };

type Readings = { decorativeShapes: typeof decorativeShapes; controls: string; shapes: string };

// A pseudo-element that draws on screen, its element indexed among every element in document order.
type DrawnPseudoElement = { element: number; pseudoElement: PseudoElement };

type PseudoElementAt = DrawnPseudoElement & { at: PointOnPage };

function drawnPseudoElements(page: Page): Promise<DrawnPseudoElement[]> {
  return page.evaluate((decorativeShapes) => {
    const elements = [...document.querySelectorAll("*")];
    const isDecorative = (element: Element, pseudoElement: string) =>
      decorativeShapes.some((shape) => shape.pseudoElement === pseudoElement && element.matches(shape.selector));
    return [...document.querySelectorAll("body *")]
      .filter((element) => element.checkVisibility())
      .flatMap((element) =>
        (["::before", "::after"] as const)
          .filter((pseudoElement) => !isDecorative(element, pseudoElement))
          .filter((pseudoElement) => {
            const style = getComputedStyle(element, pseudoElement);
            return !["none", "normal"].includes(style.content) && style.display !== "none";
          })
          .map((pseudoElement) => ({ element: elements.indexOf(element), pseudoElement })),
      );
  }, decorativeShapes);
}

async function pseudoElementsAt(page: Page, document: PageDocument): Promise<PseudoElementAt[]> {
  const pseudoElements: PseudoElementAt[] = [];
  for (const drawn of await drawnPseudoElements(page))
    pseudoElements.push({
      ...drawn,
      at: await pseudoElementCenter(page, document, drawn.element, drawn.pseudoElement),
    });
  return pseudoElements;
}

// Reads in the page: computed styles resolve currentColor, and axe names each element as its own results do.
function graphicsAtRest(page: Page, pseudoElements: PseudoElementAt[]): Promise<GraphicOnPage[]> {
  return page.evaluate(
    ({ readings: { controls, shapes }, pseudoElements }) => {
      const { utils } = (window as unknown as { axe: AxeInPage }).axe;
      const { elementsBehind } = window as unknown as ElementsBehindInPage;
      const elements = [...document.querySelectorAll("*")];
      const layer = (element: Element) => {
        const { backgroundColor, backgroundImage } = getComputedStyle(element);
        return { color: backgroundColor, image: backgroundImage };
      };
      const layers = (element: Element, at?: PointOnPage) => ({
        ofElement: layer(element),
        behind: elementsBehind(element, at).map(layer),
      });
      const borderSides = (style: CSSStyleDeclaration) => {
        const side = (name: string) => ({
          style: style.getPropertyValue(`border-${name}-style`),
          width: style.getPropertyValue(`border-${name}-width`),
          color: style.getPropertyValue(`border-${name}-color`),
        });
        return { top: side("top"), right: side("right"), bottom: side("bottom"), left: side("left") };
      };
      const visible = (selector: string) =>
        [...document.querySelectorAll(selector)].filter((element) => element.checkVisibility());

      const controlBorders = visible(controls).map((element) => ({
        selector: utils.getSelector(element),
        drawnBy: { border: borderSides(getComputedStyle(element)) },
        layers: layers(element),
      }));
      const shapeColors = visible(shapes).map((element) => {
        const { fill, stroke, strokeWidth } = getComputedStyle(element);
        return {
          selector: utils.getSelector(element),
          drawnBy: { shape: { fill, stroke, strokeWidth } },
          layers: layers(element),
        };
      });
      const pseudoElementBorders = pseudoElements.map(({ element: index, pseudoElement, at }) => {
        const element = elements[index] as Element;
        return {
          selector: utils.getSelector(element),
          pseudoElement,
          drawnBy: { border: borderSides(getComputedStyle(element, pseudoElement)) },
          layers: layers(element, at),
        };
      });
      return [...controlBorders, ...shapeColors, ...pseudoElementBorders];
    },
    { readings: { decorativeShapes, controls, shapes } as Readings, pseudoElements },
  );
}

function outlineOf(page: Page, selector: string): Promise<GraphicOnPage> {
  return page.locator(selector).evaluate((element, selector) => {
    const { elementsBehind } = window as unknown as ElementsBehindInPage;
    const layer = (candidate: Element) => {
      const { backgroundColor, backgroundImage } = getComputedStyle(candidate);
      return { color: backgroundColor, image: backgroundImage };
    };
    const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(element);
    return {
      selector,
      state: "focus-visible" as const,
      drawnBy: { outline: { style: outlineStyle, width: outlineWidth, color: outlineColor } },
      layers: { ofElement: layer(element), behind: elementsBehind(element).map(layer) },
    };
  }, selector);
}

function linkAndControlSelectors(page: Page): Promise<string[]> {
  return page.evaluate((linksAndControls) => {
    const { utils } = (window as unknown as { axe: AxeInPage }).axe;
    return [...document.querySelectorAll(linksAndControls)]
      .filter((element) => element.checkVisibility())
      .map((element) => utils.getSelector(element));
  }, linksAndControls);
}

async function focusOutlines(page: Page, document: PageDocument): Promise<GraphicOnPage[]> {
  const outlines: GraphicOnPage[] = [];
  for (const selector of await linkAndControlSelectors(page))
    outlines.push(
      await inForcedState(page, document, { selector, state: "focus-visible" }, () => outlineOf(page, selector)),
    );
  return outlines;
}

async function controlsAndGraphics(page: Page): Promise<GraphicOnPage[]> {
  await page.evaluate(axe.source);
  await page.evaluate(() => (window as unknown as { axe: AxeInPage }).axe.setup());
  await installElementsBehind(page);
  const session = await page.context().newCDPSession(page);
  const document = await pageDocument(session);
  const graphics = [
    ...(await graphicsAtRest(page, await pseudoElementsAt(page, document))),
    ...(await focusOutlines(page, document)),
  ];
  await session.detach();
  await page.evaluate(() => (window as unknown as { axe: AxeInPage }).axe.teardown());
  return graphics;
}

export async function controlAndGraphicColorPairs(page: Page, path: string): Promise<PairOnPage[]> {
  return graphicColorPairs(path, await controlsAndGraphics(page));
}

export async function controlsAndGraphicsOverImagesOrGradients(page: Page, path: string): Promise<string[]> {
  return graphicsOverImagesOrGradients(path, await controlsAndGraphics(page));
}
