import stylelint, { type PostcssResult } from "stylelint";
import type { Root } from "postcss";
import {
  isMediaFeature,
  isMediaFeatureBoolean,
  isMediaFeaturePlain,
  isMediaFeatureRangeNameValue,
  isMediaFeatureRangeValueName,
  isMediaNot,
  isMediaQueryWithType,
  MediaFeatureEQ,
  MediaFeatureGT,
  MediaFeatureLT,
  parse,
  type MediaFeature,
  type MediaFeatureComparison,
  type MediaFeatureRange,
  type MediaQuery,
} from "@csstools/media-query-list-parser";

export const ruleName = "jtsc/no-upper-bound-width-query";

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (params: string) =>
    `Unexpected upper-bound width query "${params}"; write styles for small screens first and widen them with width >=`,
});

type Bound = "upper" | "lower";

const otherBound: Record<Bound, Bound> = { upper: "lower", lower: "upper" };

const boundsOfWidthBeforeComparison: Record<MediaFeatureComparison, Bound[]> = {
  [MediaFeatureLT.LT]: ["upper"],
  [MediaFeatureLT.LT_OR_EQ]: ["upper"],
  [MediaFeatureGT.GT]: ["lower"],
  [MediaFeatureGT.GT_OR_EQ]: ["lower"],
  [MediaFeatureEQ.EQ]: ["upper", "lower"],
};

function boundsOfWidthBefore(comparison: MediaFeatureComparison | false): Bound[] {
  return comparison ? boundsOfWidthBeforeComparison[comparison] : [];
}

function boundsOfWidthAfter(comparison: MediaFeatureComparison | false): Bound[] {
  return boundsOfWidthBefore(comparison).map((bound) => otherBound[bound]);
}

const plainWidthBounds: Record<string, Bound[]> = {
  width: ["upper", "lower"],
  "max-width": ["upper"],
  "min-width": ["lower"],
};

function rangeWidthBounds(range: MediaFeatureRange): Bound[] {
  if (isMediaFeatureRangeNameValue(range)) return boundsOfWidthBefore(range.operatorKind());
  if (isMediaFeatureRangeValueName(range)) return boundsOfWidthAfter(range.operatorKind());
  return [...boundsOfWidthAfter(range.valueOneOperatorKind()), ...boundsOfWidthBefore(range.valueTwoOperatorKind())];
}

function widthBounds({ feature }: MediaFeature): Bound[] {
  if (isMediaFeatureBoolean(feature)) return [];
  const name = feature.getName().toLowerCase();
  if (isMediaFeaturePlain(feature)) return plainWidthBounds[name] ?? [];
  return name === "width" ? rangeWidthBounds(feature) : [];
}

function upperBoundUnder(negated: boolean): Bound {
  return negated ? "lower" : "upper";
}

function boundsWidthFromAbove(query: MediaQuery): boolean {
  let found = false;
  const negatedQuery = isMediaQueryWithType(query) && query.getModifier().toLowerCase() === "not";
  query.walk(
    ({ node, state }) => {
      if (!state) return;
      if (isMediaNot(node)) state.negated = !state.negated;
      if (isMediaFeature(node) && widthBounds(node).includes(upperBoundUnder(state.negated))) found = true;
    },
    { negated: negatedQuery },
  );
  return found;
}

const rejectUpperBoundWidthQueries = () => (root: Root, result: PostcssResult) => {
  root.walkAtRules(/^media$/i, (atRule) => {
    if (parse(atRule.params).some(boundsWidthFromAbove)) {
      stylelint.utils.report({ ruleName, result, node: atRule, message: messages.rejected(atRule.params) });
    }
  });
};

export default stylelint.createPlugin(ruleName, Object.assign(rejectUpperBoundWidthQueries, { ruleName, messages }));
