import type { ColorBlindnessFailure } from "./color-blindness.ts";
import { partText, type Part } from "./element-on-page.ts";
import { pageUrl } from "./page-paths.ts";
import { textFragmentLink } from "./text-fragment.ts";

export function variableOfColor(declaredValue: string): string | undefined {
  return /var\(\s*(--[\w-]+)/.exec(declaredValue)?.[1];
}

export type VariableLocation = { name: string; file: string; line: number };

// variable is where the CSS variable a rule's color comes from gets its value, where a palette changes.
export type RuleLocation = { file: string; line: number; variable?: VariableLocation };

// A shape's color may come from its own attribute, such as fill, rather than a stylesheet rule.
export type ColorSource = RuleLocation | "attribute";

export type PairDetails = { text: string; foregroundRule?: ColorSource; backgroundRule?: ColorSource };

function ruleText(rule: ColorSource | undefined, part: Part | undefined): string {
  if (rule === "attribute") return `its ${part === undefined ? "color" : partText(part)} attribute`;
  if (rule === undefined) return "the browser's default";
  const variable =
    rule.variable === undefined ? "" : ` (${rule.variable.name} set at ${rule.variable.file}:${rule.variable.line})`;
  return `${rule.file}:${rule.line}${variable}`;
}

function linkToTheFlaggedText(pageAddress: string, text: string): string {
  return text.trim() === "" ? pageAddress : textFragmentLink(pageAddress, text);
}

export function failureLineToTheFix(
  { pairOnPage, line }: ColorBlindnessFailure,
  { text, foregroundRule, backgroundRule }: PairDetails,
  changePreview: string | undefined,
): string {
  const against = pairOnPage.surroundingText === undefined ? "background" : "the text's color";
  const { part } = pairOnPage;
  const rules = `color from ${ruleText(foregroundRule, part)}, ${against} from ${ruleText(backgroundRule, part)}`;
  const link = changePreview === undefined ? [] : [linkToTheFlaggedText(pageUrl(pairOnPage.page, changePreview), text)];
  return [line, rules, ...link].join("; ");
}
