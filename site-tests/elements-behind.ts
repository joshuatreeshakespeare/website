import type { Page } from "@playwright/test";
import type { PseudoElement } from "../harness/element-on-page.ts";
import type { PageDocument } from "./forced-states.ts";

// A point on the page, from its top left corner however far it's scrolled.
export type PointOnPage = { x: number; y: number };

export type BoxOnScreen = { x: number; y: number; width: number; height: number };

export type ElementsBehindInPage = {
  boxCenteredOnScreen(element: Element): BoxOnScreen;
  elementsBehind(element: Element, point?: PointOnPage): Element[];
};

// Defines window.elementsBehind in the page: the elements painted behind an element on screen, at its center or at a
// point it draws, such as its pseudo-element's, nearest first, so a positioned element meets what's under it rather
// than its ancestors. Where the element itself isn't hit, such as an SVG shape whose center falls outside its fill,
// the list starts at its nearest ancestor that is. Every element takes the pointer while it reads, since the hit test
// skips one with pointer-events: none, whose background still shows.
export async function installElementsBehind(page: Page): Promise<void> {
  await page.evaluate(() => {
    const boxCenteredOnScreen = (element: Element) => {
      element.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const centerOnScreen = (element: Element) => {
      const { x, y, width, height } = boxCenteredOnScreen(element);
      return { x: x + width / 2, y: y + height / 2 };
    };
    const pointOnScreen = (point: PointOnPage) => {
      window.scrollTo({ left: point.x - innerWidth / 2, top: point.y - innerHeight / 2, behavior: "instant" });
      return { x: point.x - scrollX, y: point.y - scrollY };
    };
    const everyElementTakesThePointer = new CSSStyleSheet();
    everyElementTakesThePointer.replaceSync("*, *::before, *::after { pointer-events: auto !important }");
    const elementsFromPoint = (x: number, y: number) => {
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, everyElementTakesThePointer];
      const stack = document.elementsFromPoint(x, y);
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (sheet) => sheet !== everyElementTakesThePointer,
      );
      return stack;
    };
    (window as unknown as ElementsBehindInPage).boxCenteredOnScreen = boxCenteredOnScreen;
    (window as unknown as ElementsBehindInPage).elementsBehind = (element, point) => {
      const { x, y } = point === undefined ? centerOnScreen(element) : pointOnScreen(point);
      const stack = elementsFromPoint(x, y);
      const hit = stack.findIndex((candidate) => candidate.contains(element));
      if (hit === -1) throw new Error(`Nothing on screen at (${x}, ${y}) for ${element.outerHTML.slice(0, 120)}`);
      return stack.slice(stack[hit] === element ? hit + 1 : hit);
    };
  });
}

// The center of a pseudo-element's own box, which a positioned one may draw away from its element. element indexes
// into every element in document order, the order CDP's querySelectorAll("*") lists them in.
export async function pseudoElementCenter(
  page: Page,
  { session, nodeIdsOf }: PageDocument,
  element: number,
  pseudoElement: PseudoElement,
): Promise<PointOnPage> {
  const nodeId = (await nodeIdsOf("*"))[element] as number;
  const { node } = await session.send("DOM.describeNode", { nodeId });
  const pseudoNode = node.pseudoElements?.find(({ pseudoType }) => `::${pseudoType}` === pseudoElement);
  if (pseudoNode === undefined) throw new Error(`No ${pseudoElement} on ${node.nodeName}, element ${element}`);
  const { model } = await session.send("DOM.getBoxModel", { nodeId: pseudoNode.nodeId });
  const [left, top, , , right, bottom] = model.border as [number, number, number, number, number, number];
  const scroll = await page.evaluate(() => ({ x: scrollX, y: scrollY }));
  return { x: (left + right) / 2 + scroll.x, y: (top + bottom) / 2 + scroll.y };
}
