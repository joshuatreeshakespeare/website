import type { NodeResult } from "axe-core";

export type ColorContrastData = {
  fgColor: string;
  bgColor: string;
  expectedContrastRatio: string;
  messageKey?: string;
};

export type AxeNode = { target: Pick<NodeResult, "target">["target"]; any: { id: string; data: unknown }[] };

export function selectorOf({ target }: Pick<AxeNode, "target">): string {
  return target.join(" ");
}

export function colorContrastDataOf(node: AxeNode): ColorContrastData {
  const check = node.any.find(({ id }) => id === "color-contrast");
  if (check === undefined) throw new Error(`axe ran no color-contrast check on ${selectorOf(node)}`);
  return check.data as ColorContrastData;
}
