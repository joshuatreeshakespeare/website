import stylelint, { type PostcssResult } from "stylelint";
import type { Root } from "postcss";

export const ruleName = "jtsc/no-upper-bound-width-query";

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (params: string) =>
    `Unexpected upper-bound width query "${params}"; write styles for small screens first and widen them with width >=`,
});

const upperBoundWidth = /max-width|width\s*<|>=?\s*width/i;

const rejectUpperBoundWidthQueries = () => (root: Root, result: PostcssResult) => {
  root.walkAtRules(/^media$/i, (atRule) => {
    if (upperBoundWidth.test(atRule.params)) {
      stylelint.utils.report({ ruleName, result, node: atRule, message: messages.rejected(atRule.params) });
    }
  });
};

export default stylelint.createPlugin(ruleName, Object.assign(rejectUpperBoundWidthQueries, { ruleName, messages }));
