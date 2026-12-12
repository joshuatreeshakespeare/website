import type { CDPSession, Page } from "@playwright/test";
import type { PairDetails, PairOnPage, RuleLocation } from "../harness/color-blindness.ts";
import { inForcedState, pageDocument } from "./forced-states.ts";

function matchedStyles(session: CDPSession, nodeId: number) {
  return session.send("CSS.getMatchedStylesForNode", { nodeId });
}

type RuleMatch = NonNullable<Awaited<ReturnType<typeof matchedStyles>>["matchedCSSRules"]>[number];

type Declaration = RuleMatch["rule"]["style"]["cssProperties"][number];

const colorProperties = ["color"];

const backgroundProperties = ["background-color", "background"];

function declarationSetting({ rule }: RuleMatch, properties: string[]): Declaration | undefined {
  return rule.style.cssProperties.findLast(
    ({ name, range, disabled }) => properties.includes(name) && range !== undefined && disabled !== true,
  );
}

function lastRuleSetting(matchedRules: RuleMatch[], properties: string[]): RuleMatch | undefined {
  return matchedRules.findLast((match) => declarationSetting(match, properties) !== undefined);
}

// The cascade lists matched rules from weakest to strongest, and inherited ones from the parent outward.
async function ruleSettingColor(session: CDPSession, nodeId: number): Promise<RuleMatch | undefined> {
  const { matchedCSSRules = [], inherited = [] } = await matchedStyles(session, nodeId);
  return [matchedCSSRules, ...inherited.map((entry) => entry.matchedCSSRules)]
    .map((matchedRules) => lastRuleSetting(matchedRules, colorProperties))
    .find((match) => match !== undefined);
}

async function ruleSettingBackground(session: CDPSession, nodeId: number | undefined): Promise<RuleMatch | undefined> {
  if (nodeId === undefined) return undefined;
  const { matchedCSSRules = [] } = await matchedStyles(session, nodeId);
  return lastRuleSetting(matchedCSSRules, backgroundProperties);
}

type ElementsOfPair = { text: string; element: number; background: number; surroundingText: number };

// Indexes into every element in document order, the order CDP's querySelectorAll("*") lists them in.
function elementsOfPair(page: Page, { selector, surroundingText }: PairOnPage): Promise<ElementsOfPair> {
  return page.locator(selector).evaluate((element: HTMLElement, surroundingText) => {
    const elements = [...document.querySelectorAll("*")];
    const ancestors = (from: Element | null): Element[] =>
      from === null ? [] : [from, ...ancestors(from.parentElement)];
    const backgroundElement = ancestors(element).find(
      (candidate) => getComputedStyle(candidate).backgroundColor !== "rgba(0, 0, 0, 0)",
    );
    return {
      text: element.innerText,
      element: elements.indexOf(element),
      background: backgroundElement === undefined ? -1 : elements.indexOf(backgroundElement),
      surroundingText:
        surroundingText === undefined ? -1 : elements.indexOf(element.closest(surroundingText) as Element),
    };
  }, surroundingText);
}

// A site stylesheet is served from static/ as it is, so its lines are the repo's.
function staticFile(stylesheetUrl: string, siteUrl: string): string {
  return `static/${new URL(stylesheetUrl).pathname.slice(new URL(siteUrl).pathname.length)}`;
}

export async function colorPairDetailsReader(page: Page, siteUrl: string) {
  const session = await page.context().newCDPSession(page);
  const stylesheetUrls = new Map<string, string>();
  session.on("CSS.styleSheetAdded", ({ header }) => stylesheetUrls.set(header.styleSheetId, header.sourceURL));
  const document = await pageDocument(session);

  function ruleLocation(match: RuleMatch | undefined, properties: string[]): RuleLocation | undefined {
    if (match?.rule.origin !== "regular") return undefined;
    const stylesheetUrl = stylesheetUrls.get(match.rule.styleSheetId as string) as string;
    const startLine = declarationSetting(match, properties)?.range?.startLine as number;
    return { file: staticFile(stylesheetUrl, siteUrl), line: startLine + 1 };
  }

  async function details(pairOnPage: PairOnPage): Promise<PairDetails> {
    return inForcedState(page, document, pairOnPage, async () => {
      const { text, element, background, surroundingText } = await elementsOfPair(page, pairOnPage);
      const nodeIds = await document.nodeIdsOf("*");
      const foregroundRule = ruleLocation(await ruleSettingColor(session, nodeIds[element] as number), colorProperties);
      const backgroundRule =
        pairOnPage.surroundingText === undefined
          ? ruleLocation(await ruleSettingBackground(session, nodeIds[background]), backgroundProperties)
          : ruleLocation(await ruleSettingColor(session, nodeIds[surroundingText] as number), colorProperties);
      return {
        text,
        ...(foregroundRule === undefined ? {} : { foregroundRule }),
        ...(backgroundRule === undefined ? {} : { backgroundRule }),
      };
    });
  }

  return { details, close: () => session.detach() };
}
