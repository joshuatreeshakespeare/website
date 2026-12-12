import type { Page } from "@playwright/test";
import axe from "axe-core";
import type { PairOnPage } from "../harness/color-blindness.ts";
import {
  graphicColorPairs,
  graphicsOverImagesOrGradients,
  type GraphicOnPage,
} from "../harness/controls-and-graphics.ts";
import { installElementsBehind, type ElementsBehindInPage } from "./elements-behind.ts";
import { inForcedState, pageDocument } from "./forced-states.ts";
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

// Reads in the page: computed styles resolve currentColor, and axe names each element as its own results do.
function graphicsAtRest(page: Page): Promise<GraphicOnPage[]> {
  return page.evaluate(
    ({ decorativeShapes, controls, shapes }: Readings) => {
      const { utils } = (window as unknown as { axe: AxeInPage }).axe;
      const { elementsBehind } = window as unknown as ElementsBehindInPage;
      const layer = (element: Element) => {
        const { backgroundColor, backgroundImage } = getComputedStyle(element);
        return { color: backgroundColor, image: backgroundImage };
      };
      const layers = (element: Element) => ({ ofElement: layer(element), behind: elementsBehind(element).map(layer) });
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
      const isDecorative = (element: Element, pseudoElement: string) =>
        decorativeShapes.some((shape) => shape.pseudoElement === pseudoElement && element.matches(shape.selector));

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
      const pseudoElementBorders = visible("body *").flatMap((element) =>
        (["::before", "::after"] as const)
          .filter((pseudoElement) => !isDecorative(element, pseudoElement))
          .flatMap((pseudoElement) => {
            const style = getComputedStyle(element, pseudoElement);
            if (["none", "normal"].includes(style.content) || style.display === "none") return [];
            return [
              {
                selector: utils.getSelector(element),
                pseudoElement,
                drawnBy: { border: borderSides(style) },
                layers: layers(element),
              },
            ];
          }),
      );
      return [...controlBorders, ...shapeColors, ...pseudoElementBorders];
    },
    { decorativeShapes, controls, shapes },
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

async function focusOutlines(page: Page): Promise<GraphicOnPage[]> {
  const session = await page.context().newCDPSession(page);
  const document = await pageDocument(session);
  const outlines: GraphicOnPage[] = [];
  for (const selector of await linkAndControlSelectors(page))
    outlines.push(
      await inForcedState(page, document, { selector, state: "focus-visible" }, () => outlineOf(page, selector)),
    );
  await session.detach();
  return outlines;
}

async function controlsAndGraphics(page: Page): Promise<GraphicOnPage[]> {
  await page.evaluate(axe.source);
  await page.evaluate(() => (window as unknown as { axe: AxeInPage }).axe.setup());
  await installElementsBehind(page);
  const graphics = [...(await graphicsAtRest(page)), ...(await focusOutlines(page))];
  await page.evaluate(() => (window as unknown as { axe: AxeInPage }).axe.teardown());
  return graphics;
}

export async function controlAndGraphicColorPairs(page: Page, path: string): Promise<PairOnPage[]> {
  return graphicColorPairs(path, await controlsAndGraphics(page));
}

export async function controlsAndGraphicsOverImagesOrGradients(page: Page, path: string): Promise<string[]> {
  return graphicsOverImagesOrGradients(path, await controlsAndGraphics(page));
}
