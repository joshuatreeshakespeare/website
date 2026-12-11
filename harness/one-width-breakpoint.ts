import stylelint, { type PostcssResult } from "stylelint";
import type { Root } from "postcss";
import {
  isMediaFeature,
  isMediaFeatureBoolean,
  isMediaFeatureRangeValueNameValue,
  parse,
  type MediaFeature,
  type MediaFeatureBoolean,
  type MediaFeatureValue,
  type MediaQuery,
} from "@csstools/media-query-list-parser";
import { wideFrom } from "./width-breakpoint.ts";

export const ruleName = "jtsc/one-width-breakpoint";

const breakpoint = `${wideFrom}px`;

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (params: string) =>
    `Unexpected width in "${params}"; the site's one width breakpoint is ${breakpoint}, from harness/width-breakpoint.ts`,
});

const widthNames = ["width", "min-width", "max-width"];

function comparedValues(feature: Exclude<MediaFeature["feature"], MediaFeatureBoolean>): MediaFeatureValue[] {
  if (isMediaFeatureRangeValueNameValue(feature)) return [feature.valueOne, feature.valueTwo];
  return [feature.value];
}

function widthValues({ feature }: MediaFeature): string[] {
  if (isMediaFeatureBoolean(feature) || !widthNames.includes(feature.getName().toLowerCase())) return [];
  return comparedValues(feature).map((value) => value.toString().trim());
}

function comparesWidthOffBreakpoint(query: MediaQuery): boolean {
  let found = false;
  query.walk(({ node }) => {
    if (isMediaFeature(node) && widthValues(node).some((value) => value !== breakpoint)) found = true;
  });
  return found;
}

const rejectWidthsOffBreakpoint = () => (root: Root, result: PostcssResult) => {
  root.walkAtRules(/^media$/i, (atRule) => {
    if (parse(atRule.params).some(comparesWidthOffBreakpoint)) {
      stylelint.utils.report({ ruleName, result, node: atRule, message: messages.rejected(atRule.params) });
    }
  });
};

export default stylelint.createPlugin(ruleName, Object.assign(rejectWidthsOffBreakpoint, { ruleName, messages }));
