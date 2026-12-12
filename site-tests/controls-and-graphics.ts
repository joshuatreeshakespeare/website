import type { Page } from "@playwright/test";
import type { PairOnPage } from "../harness/color-blindness.ts";
import { forcedStates, type ForcedState } from "../harness/element-on-page.ts";
import {
  decorativeShapeSelectors,
  drawnPseudoElements,
  graphicColorPairs,
  graphicsOverImagesOrGradients,
  type DrawnPseudoElement,
  type GraphicOnPage,
  type PseudoElementStyle,
} from "../harness/controls-and-graphics.ts";
import { installAxe, type AxeInPage } from "./axe-in-page.ts";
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

type GraphicSelectors = {
  decorativeShapeSelectors: string[];
  controls: string;
  shapes: string;
  linksAndControls: string;
};

// The whole page at rest, or one link or control, indexed among them, with a state forced on it.
type PageAtRest = "page at rest";

type Scope = { linkOrControl: number; state: ForcedState } | PageAtRest;

type PseudoElementWithCenter = DrawnPseudoElement & { center: PointOnPage };

type GraphicsReaderInPage = {
  graphicsReader: {
    visibleLinksAndControls(): number[];
    pseudoElementStyles(scope: Scope): PseudoElementStyle[];
    graphics(scope: Scope, pseudoElements: PseudoElementWithCenter[]): GraphicOnPage[];
  };
};

// Defines window.graphicsReader in the page: computed styles resolve currentColor, and axe names each element as its
// own results do. In a forced state it reads what the link or control and everything in it draws, and its outline.
function installGraphicsReader(page: Page): Promise<void> {
  return page.evaluate(
    ({ decorativeShapeSelectors, controls, shapes, linksAndControls }: GraphicSelectors) => {
      const { utils } = (window as unknown as AxeInPage).axe;
      const { elementsBehind } = window as unknown as ElementsBehindInPage;
      const elements = () => [...document.querySelectorAll("*")];
      const inScope = (scope: Scope) => {
        if (scope === "page at rest") return [...document.querySelectorAll("body *")];
        const linkOrControl = document.querySelectorAll(linksAndControls)[scope.linkOrControl] as Element;
        return [linkOrControl, ...linkOrControl.querySelectorAll("*")];
      };
      const visibleInScope = (scope: Scope) => inScope(scope).filter((element) => element.checkVisibility());
      const layer = (element: Element) => {
        const { backgroundColor, backgroundImage } = getComputedStyle(element);
        return { color: backgroundColor, image: backgroundImage };
      };
      const borderSides = (style: CSSStyleDeclaration) => {
        const side = (name: string) => ({
          style: style.getPropertyValue(`border-${name}-style`),
          width: style.getPropertyValue(`border-${name}-width`),
          color: style.getPropertyValue(`border-${name}-color`),
        });
        return { top: side("top"), right: side("right"), bottom: side("bottom"), left: side("left") };
      };
      const outline = ({ outlineStyle, outlineWidth, outlineColor }: CSSStyleDeclaration) => ({
        style: outlineStyle,
        width: outlineWidth,
        color: outlineColor,
      });
      const shape = ({ fill, stroke, strokeWidth }: CSSStyleDeclaration) => ({ fill, stroke, strokeWidth });
      const graphic = (
        scope: Scope,
        element: Element,
        drawnBy: GraphicOnPage["drawnBy"],
        pseudoElement?: PseudoElementWithCenter,
      ) => ({
        selector: utils.getSelector(element),
        ...(scope === "page at rest" ? {} : { state: scope.state }),
        ...(pseudoElement === undefined ? {} : { pseudoElement: pseudoElement.pseudoElement }),
        drawnBy,
        layers: { ofElement: layer(element), behind: elementsBehind(element, pseudoElement?.center).map(layer) },
      });

      (window as unknown as GraphicsReaderInPage).graphicsReader = {
        visibleLinksAndControls: () =>
          [...document.querySelectorAll(linksAndControls)].flatMap((element, index) =>
            element.checkVisibility() ? [index] : [],
          ),
        pseudoElementStyles: (scope) =>
          visibleInScope(scope).flatMap((element) =>
            (["::before", "::after"] as const).map((pseudoElement) => {
              const { content, display } = getComputedStyle(element, pseudoElement);
              const selectorsMatched = decorativeShapeSelectors.filter((selector) => element.matches(selector));
              return { element: elements().indexOf(element), pseudoElement, content, display, selectorsMatched };
            }),
          ),
        graphics: (scope, pseudoElements) => {
          const visible = visibleInScope(scope);
          const graphicOf = (element: Element, drawnBy: GraphicOnPage["drawnBy"]) => graphic(scope, element, drawnBy);
          return [
            ...visible
              .filter((element) => element.matches(controls))
              .map((element) => graphicOf(element, { border: borderSides(getComputedStyle(element)) })),
            ...visible
              .filter((element) => element.matches(shapes))
              .map((element) => graphicOf(element, { shape: shape(getComputedStyle(element)) })),
            ...pseudoElements.map((pseudoElement) => {
              const element = elements()[pseudoElement.element] as Element;
              const drawnBy = { border: borderSides(getComputedStyle(element, pseudoElement.pseudoElement)) };
              return graphic(scope, element, drawnBy, pseudoElement);
            }),
            ...(scope === "page at rest" ? [] : visible.slice(0, 1)).map((element) =>
              graphicOf(element, { outline: outline(getComputedStyle(element)) }),
            ),
          ];
        },
      };
    },
    { decorativeShapeSelectors, controls, shapes, linksAndControls },
  );
}

async function graphicsIn(page: Page, document: PageDocument, scope: Scope): Promise<GraphicOnPage[]> {
  const styles = await page.evaluate(
    (scope) => (window as unknown as GraphicsReaderInPage).graphicsReader.pseudoElementStyles(scope),
    scope,
  );
  const pseudoElements: PseudoElementWithCenter[] = [];
  for (const { element, pseudoElement } of drawnPseudoElements(styles))
    pseudoElements.push({
      element,
      pseudoElement,
      center: await pseudoElementCenter(page, document, element, pseudoElement),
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
  await installAxe(page);
  await page.evaluate(() => (window as unknown as AxeInPage).axe.setup());
  await installElementsBehind(page);
  await installGraphicsReader(page);
  const graphics = await read();
  await page.evaluate(() => (window as unknown as AxeInPage).axe.teardown());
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
