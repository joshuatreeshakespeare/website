import { colorContrastDataOf, selectorOf, type AxeNode } from "./axe-results.ts";
import type { PseudoElement } from "./color-blindness.ts";

export const reviewUnderVisionEmulation =
  "Whoever raises this Ratchet reviews it under DevTools' vision emulation and records what they saw in the pull request";

const backgroundsAxeCantRead = ["bgImage", "bgGradient"];

function reasonAxeCantCheck(node: AxeNode): string {
  const { messageKey } = colorContrastDataOf(node);
  if (messageKey === undefined) throw new Error(`axe gave no reason it can't check ${selectorOf(node)}`);
  return messageKey;
}

export function textOverImagesOrGradients(path: string, incompleteNodes: AxeNode[]): string[] {
  return incompleteNodes
    .filter((node) => backgroundsAxeCantRead.includes(reasonAxeCantCheck(node)))
    .map(
      (node) =>
        `${path} ${selectorOf(node)}: text over a background image or gradient, which axe can't check. ` +
        reviewUnderVisionEmulation,
    );
}

export type ElementName = { id: string; localName: string; classNames: string[] };

export type CssInsertion = { element: ElementName; pseudoElement: PseudoElement; content: string; display: string };

function nameOf({ id, localName, classNames }: ElementName): string {
  return id === "" ? [localName, ...classNames.map((className) => `.${className}`)].join("") : `#${id}`;
}

function insertedText(content: string): string {
  return content
    .replace(/url\([^)]*\)/g, "")
    .replace(/"\s*"/g, "")
    .trim();
}

function insertsText({ content, display }: CssInsertion): boolean {
  return display !== "none" && !["", "none", "normal"].includes(insertedText(content));
}

export function textTheCssInserts(path: string, insertions: CssInsertion[]): string[] {
  return insertions
    .filter(insertsText)
    .map(
      ({ element, pseudoElement, content }) =>
        `${path} ${nameOf(element)}${pseudoElement}: the CSS inserts ${content}, which no color check reads`,
    );
}
