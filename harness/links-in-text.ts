import { colorBlindnessFailures, pairText, type ColorBlindnessFailure, type PairOnPage } from "./color-blindness.ts";
import { forcedStates, type ForcedState } from "./element-on-page.ts";

export type Cues = { rest: boolean } & Record<ForcedState, boolean>;

export type LinkInText = {
  page: string;
  selector: string;
  surroundingText: string;
  colors: { link: string; text: string };
  cues: Cues;
};

const linkThreshold = 3;

export function linkFailures({ page, selector, surroundingText, colors, cues }: LinkInText): ColorBlindnessFailure[] {
  if (cues.rest) return [];
  const pairOnPage = {
    page,
    selector,
    pair: { foreground: colors.link, background: colors.text },
    threshold: linkThreshold,
    surroundingText,
  };
  return [
    ...colorBlindnessFailures([pairOnPage]),
    ...forcedStates.flatMap((state) => missingCue(pairOnPage, state, cues)),
  ];
}

// A link that color alone sets apart needs a non-color cue on hover and focus (WCAG technique G183), whatever the Vision.
function missingCue(linkPair: PairOnPage, state: ForcedState, cues: Cues): ColorBlindnessFailure[] {
  if (cues[state]) return [];
  const pairOnPage = { ...linkPair, state };
  const line = `${pairText(pairOnPage)}, no non-color cue, needs one since color alone sets it apart`;
  return [{ pairOnPage, vision: "typical", line }];
}
