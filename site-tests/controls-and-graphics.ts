import type { Page } from "@playwright/test";
import axe from "axe-core";
import { forcedStates, type ForcedState, type PairOnPage, type PseudoElement } from "../harness/color-blindness.ts";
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
import { inStateOfNode, pageDocument, type PageDocument } from "./forced-states.ts";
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

type Readings = {
  decorativeShapes: typeof decorativeShapes;
  controls: string;
  shapes: string;
  linksAndControls: string;
};

// The whole page at rest, or one link or control, indexed among them, with a state forced on it.
type Scope = { linkOrControl: number; state: ForcedState } | "page at rest";

// A pseudo-element that draws on screen, its element indexed among every element in document order.
type DrawnPseudoElement = { element: number; pseudoElement: PseudoElement };

type PseudoElementAt = DrawnPseudoElement & { at: PointOnPage };

type GraphicsReaderInPage = {
  graphicsReader: {
    visibleLinksAndControls(): number[];
    drawnPseudoElements(scope: Scope): DrawnPseudoElement[];
    graphics(scope: Scope, pseudoElements: PseudoElementAt[]): GraphicOnPage[];
  };
};

// Defines window.graphicsReader in the page: computed styles resolve currentColor, and axe names each element as its
// own results do. In a forced state it reads what the link or control and everything in it draws, and its outline.
function installGraphicsReader(page: Page): Promise<void> {
  return page.evaluate(
    ({ decorativeShapes, controls, shapes, linksAndControls }: Readings) => {
      const { utils } = (window as unknown as { axe: AxeInPage }).axe;
      const { elementsBehind } = window as unknown as ElementsBehindInPage;
      const elements = () => [...document.querySelectorAll("*")];
      const inScope = (scope: Scope) => {
        if (scope === "page at rest") return [...document.querySelectorAll("body *")];
        const linkOrControl = document.querySelectorAll(linksAndControls)[scope.linkOrControl] as Element;
        return [linkOrControl, ...linkOrControl.querySelectorAll("*")];
      };
      const visibleInScope = (scope: Scope) => inScope(scope).filter((element) => element.checkVisibility());
      const stateOf = (scope: Scope) => (scope === "page at rest" ? {} : { state: scope.state });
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
      const isDecorative = (element: Element, pseudoElement: string) =>
        decorativeShapes.some((shape) => shape.pseudoElement === pseudoElement && element.matches(shape.selector));

      (window as unknown as GraphicsReaderInPage).graphicsReader = {
        visibleLinksAndControls: () =>
          [...document.querySelectorAll(linksAndControls)].flatMap((element, index) =>
            element.checkVisibility() ? [index] : [],
          ),
        drawnPseudoElements: (scope) =>
          visibleInScope(scope).flatMap((element) =>
            (["::before", "::after"] as const)
              .filter((pseudoElement) => !isDecorative(element, pseudoElement))
              .filter((pseudoElement) => {
                const style = getComputedStyle(element, pseudoElement);
                return !["none", "normal"].includes(style.content) && style.display !== "none";
              })
              .map((pseudoElement) => ({ element: elements().indexOf(element), pseudoElement })),
          ),
        graphics: (scope, pseudoElements) => {
          const visible = visibleInScope(scope);
          const controlBorders = visible
            .filter((element) => element.matches(controls))
            .map((element) => ({
              selector: utils.getSelector(element),
              ...stateOf(scope),
              drawnBy: { border: borderSides(getComputedStyle(element)) },
              layers: layers(element),
            }));
          const shapeColors = visible
            .filter((element) => element.matches(shapes))
            .map((element) => {
              const { fill, stroke, strokeWidth } = getComputedStyle(element);
              return {
                selector: utils.getSelector(element),
                ...stateOf(scope),
                drawnBy: { shape: { fill, stroke, strokeWidth } },
                layers: layers(element),
              };
            });
          const pseudoElementBorders = pseudoElements.map(({ element: index, pseudoElement, at }) => {
            const element = elements()[index] as Element;
            return {
              selector: utils.getSelector(element),
              ...stateOf(scope),
              pseudoElement,
              drawnBy: { border: borderSides(getComputedStyle(element, pseudoElement)) },
              layers: layers(element, at),
            };
          });
          const outlines = (scope === "page at rest" ? [] : visible.slice(0, 1)).map((element) => {
            const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(element);
            return {
              selector: utils.getSelector(element),
              ...stateOf(scope),
              drawnBy: { outline: { style: outlineStyle, width: outlineWidth, color: outlineColor } },
              layers: layers(element),
            };
          });
          return [...controlBorders, ...shapeColors, ...pseudoElementBorders, ...outlines];
        },
      };
    },
    { decorativeShapes, controls, shapes, linksAndControls },
  );
}

async function graphicsIn(page: Page, document: PageDocument, scope: Scope): Promise<GraphicOnPage[]> {
  const drawn = await page.evaluate(
    (scope) => (window as unknown as GraphicsReaderInPage).graphicsReader.drawnPseudoElements(scope),
    scope,
  );
  const pseudoElements: PseudoElementAt[] = [];
  for (const { element, pseudoElement } of drawn)
    pseudoElements.push({
      element,
      pseudoElement,
      at: await pseudoElementCenter(page, document, element, pseudoElement),
    });
  return page.evaluate(
    ({ scope, pseudoElements }) =>
      (window as unknown as GraphicsReaderInPage).graphicsReader.graphics(scope, pseudoElements),
    { scope, pseudoElements },
  );
}

async function graphicsInForcedStates(page: Page, document: PageDocument): Promise<GraphicOnPage[]> {
  const linkOrControlNodeIds = await document.nodeIdsOf(linksAndControls);
  const visibleLinksAndControls = await page.evaluate(() =>
    (window as unknown as GraphicsReaderInPage).graphicsReader.visibleLinksAndControls(),
  );
  const graphics: GraphicOnPage[] = [];
  for (const linkOrControl of visibleLinksAndControls)
    for (const state of forcedStates)
      graphics.push(
        ...(await inStateOfNode(document.session, linkOrControlNodeIds[linkOrControl] as number, state, () =>
          graphicsIn(page, document, { linkOrControl, state }),
        )),
      );
  return graphics;
}

async function withGraphicsReader(page: Page, read: () => Promise<GraphicOnPage[]>): Promise<GraphicOnPage[]> {
  await page.evaluate(axe.source);
  await page.evaluate(() => (window as unknown as { axe: AxeInPage }).axe.setup());
  await installElementsBehind(page);
  await installGraphicsReader(page);
  const graphics = await read();
  await page.evaluate(() => (window as unknown as { axe: AxeInPage }).axe.teardown());
  return graphics;
}

function controlsAndGraphics(page: Page): Promise<GraphicOnPage[]> {
  return withGraphicsReader(page, async () => {
    const session = await page.context().newCDPSession(page);
    const document = await pageDocument(session);
    const graphics = [
      ...(await graphicsIn(page, document, "page at rest")),
      ...(await graphicsInForcedStates(page, document)),
    ];
    await session.detach();
    return graphics;
  });
}

export async function controlAndGraphicColorPairs(page: Page, path: string): Promise<PairOnPage[]> {
  return graphicColorPairs(path, await controlsAndGraphics(page));
}

export async function controlsAndGraphicsOverImagesOrGradients(page: Page, path: string): Promise<string[]> {
  return graphicsOverImagesOrGradients(path, await controlsAndGraphics(page));
}

// Without Chromium's DevTools Protocol, which finds a pseudo-element's own box and forces states, every engine reads the
// borders of controls and the shapes of icons at rest.
export async function controlAndGraphicColorPairsInEveryEngine(page: Page, path: string): Promise<PairOnPage[]> {
  const graphics = await withGraphicsReader(page, () =>
    page.evaluate(() => (window as unknown as GraphicsReaderInPage).graphicsReader.graphics("page at rest", [])),
  );
  return graphicColorPairs(path, graphics);
}
