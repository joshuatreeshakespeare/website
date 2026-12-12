import type { Page } from "@playwright/test";

export type ElementsBehindInPage = { elementsBehind(element: Element): Element[] };

// Defines window.elementsBehind in the page: the elements painted behind an element at its center on screen, nearest
// first, so a positioned element meets what's under it rather than its ancestors. Where the element itself isn't hit,
// such as an SVG shape whose center falls outside its fill, the list starts at its nearest ancestor that is.
export async function installElementsBehind(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as ElementsBehindInPage).elementsBehind = (element) => {
      element.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const { x, y, width, height } = element.getBoundingClientRect();
      const stack = document.elementsFromPoint(x + width / 2, y + height / 2);
      const hit = stack.findIndex((candidate) => candidate.contains(element));
      if (hit === -1) throw new Error(`Nothing on screen at the center of ${element.outerHTML.slice(0, 120)}`);
      return stack.slice(stack[hit] === element ? hit + 1 : hit);
    };
  });
}
