import type { CDPSession, Page } from "@playwright/test";
import type { ColorSource, PairDetails, PairOnPage, RuleLocation } from "../harness/color-blindness.ts";
import type { Part } from "../harness/element-on-page.ts";
import { isDrawnOutside, propertiesSettingColor } from "../harness/controls-and-graphics.ts";
import {
  installElementsBehind,
  pseudoElementCenter,
  type ElementsBehindInPage,
  type PointOnPage,
} from "./elements-behind.ts";
import { inForcedState, pageDocument } from "./forced-states.ts";

function matchedStyles(session: CDPSession, nodeId: number) {
  return session.send("CSS.getMatchedStylesForNode", { nodeId });
}

type RuleMatch = NonNullable<Awaited<ReturnType<typeof matchedStyles>>["matchedCSSRules"]>[number];

type Declaration = RuleMatch["rule"]["style"]["cssProperties"][number];

const backgroundProperties = ["background-color", "background"];

function declarationSetting({ rule }: RuleMatch, properties: string[]): Declaration | undefined {
  return rule.style.cssProperties.findLast(
    ({ name, range, disabled }) => properties.includes(name) && range !== undefined && disabled !== true,
  );
}

function lastRuleSetting(matchedRules: RuleMatch[], properties: string[]): RuleMatch | undefined {
  return matchedRules.findLast((match) => declarationSetting(match, properties) !== undefined);
}

type ColorSetting = RuleMatch | "attribute" | undefined;

type MatchedStyles = Awaited<ReturnType<typeof matchedStyles>>;

const inheritedProperties = ["color", "fill", "stroke"];

function pseudoElementRules({ pseudoElements = [] }: MatchedStyles, pseudoElement: string): RuleMatch[] {
  return pseudoElements.find(({ pseudoType }) => `::${pseudoType}` === pseudoElement)?.matches ?? [];
}

function ownRules(styles: MatchedStyles, pseudoElement: string | undefined): RuleMatch[] {
  return pseudoElement === undefined ? (styles.matchedCSSRules ?? []) : pseudoElementRules(styles, pseudoElement);
}

function isSetByAttribute({ attributesStyle }: MatchedStyles, properties: string[]): boolean {
  return attributesStyle?.cssProperties.some(({ name }) => properties.includes(name)) === true;
}

function inheritedRuleSetting({ inherited = [] }: MatchedStyles, properties: string[]): RuleMatch | undefined {
  const inheritedOnes = properties.filter((property) => inheritedProperties.includes(property));
  return inherited
    .map((entry) => lastRuleSetting(entry.matchedCSSRules, inheritedOnes))
    .find((match) => match !== undefined);
}

// The cascade lists matched rules from weakest to strongest, and inherited ones from the parent outward.
// A stylesheet rule beats a presentation attribute, such as an SVG shape's fill.
async function ruleSettingColor(
  session: CDPSession,
  nodeId: number,
  { pseudoElement, part }: Pick<PairOnPage, "pseudoElement" | "part">,
): Promise<ColorSetting> {
  const properties = propertiesSettingColor(part);
  const styles = await matchedStyles(session, nodeId);
  const ownRule = lastRuleSetting(ownRules(styles, pseudoElement), properties);
  if (ownRule !== undefined) return ownRule;
  if (isSetByAttribute(styles, properties)) return "attribute";
  return inheritedRuleSetting(styles, properties);
}

async function ruleSettingBackground(session: CDPSession, nodeId: number | undefined): Promise<RuleMatch | undefined> {
  if (nodeId === undefined) return undefined;
  const { matchedCSSRules = [] } = await matchedStyles(session, nodeId);
  return lastRuleSetting(matchedCSSRules, backgroundProperties);
}

type ElementsOfPair = { text: string; element: number; background: number; surroundingText: number };

// Indexes into every element in document order, the order CDP's querySelectorAll("*") lists them in.
// A graphic has no innerText, and a field's innerText is empty.
function elementsOfPair(page: Page, pairOnPage: PairOnPage, center: PointOnPage | undefined): Promise<ElementsOfPair> {
  const { selector, surroundingText } = pairOnPage;
  return page.locator(selector).evaluate(
    (element: HTMLElement, { surroundingText, drawnOutside, center }) => {
      const elements = [...document.querySelectorAll("*")];
      const behind = (window as unknown as ElementsBehindInPage).elementsBehind(element, center);
      const backgroundElement = (drawnOutside ? behind : [element, ...behind]).find(
        (candidate) => getComputedStyle(candidate).backgroundColor !== "rgba(0, 0, 0, 0)",
      );
      const indexOfTextAround = (block: string) => {
        const textAround = element.closest(block);
        if (textAround === null) throw new Error(`${block} doesn't hold ${element.outerHTML.slice(0, 120)}`);
        return elements.indexOf(textAround);
      };
      return {
        text: element.innerText ?? "",
        element: elements.indexOf(element),
        background: backgroundElement === undefined ? -1 : elements.indexOf(backgroundElement),
        surroundingText: surroundingText === undefined ? -1 : indexOfTextAround(surroundingText),
      };
    },
    { surroundingText, drawnOutside: isDrawnOutside(pairOnPage), center },
  );
}

function indexAmongElements(page: Page, selector: string): Promise<number> {
  return page.locator(selector).evaluate((element) => [...document.querySelectorAll("*")].indexOf(element));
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
  await installElementsBehind(page);

  function settingLocation(setting: ColorSetting, part: Part | undefined): ColorSource | undefined {
    return setting === "attribute" ? setting : ruleLocation(setting, propertiesSettingColor(part));
  }

  function stylesheetUrlOf({ rule }: RuleMatch): string {
    const stylesheetUrl = rule.styleSheetId === undefined ? undefined : stylesheetUrls.get(rule.styleSheetId);
    if (stylesheetUrl === undefined) throw new Error(`No stylesheet address for the rule "${rule.selectorList.text}"`);
    return stylesheetUrl;
  }

  function ruleLocation(match: RuleMatch | undefined, properties: string[]): RuleLocation | undefined {
    if (match?.rule.origin !== "regular") return undefined;
    const range = declarationSetting(match, properties)?.range;
    if (range === undefined)
      throw new Error(`The rule "${match.rule.selectorList.text}" has no line setting ${properties.join(" or ")}`);
    return { file: staticFile(stylesheetUrlOf(match), siteUrl), line: range.startLine + 1 };
  }

  async function details(pairOnPage: PairOnPage): Promise<PairDetails> {
    return inForcedState(page, document, pairOnPage, async () => {
      const { selector, pseudoElement } = pairOnPage;
      const center =
        pseudoElement === undefined
          ? undefined
          : await pseudoElementCenter(page, document, await indexAmongElements(page, selector), pseudoElement);
      const { text, element, background, surroundingText } = await elementsOfPair(page, pairOnPage, center);
      const nodeIds = await document.nodeIdsOf("*");
      const foregroundRule = settingLocation(
        await ruleSettingColor(session, nodeIds[element] as number, pairOnPage),
        pairOnPage.part,
      );
      const backgroundRule =
        pairOnPage.surroundingText === undefined
          ? ruleLocation(await ruleSettingBackground(session, nodeIds[background]), backgroundProperties)
          : settingLocation(await ruleSettingColor(session, nodeIds[surroundingText] as number, {}), undefined);
      return {
        text,
        ...(foregroundRule === undefined ? {} : { foregroundRule }),
        ...(backgroundRule === undefined ? {} : { backgroundRule }),
      };
    });
  }

  return { details, close: () => session.detach() };
}
