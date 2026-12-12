import { luminanceSeenWithColorBlindness, luminanceSeenWithTypicalColorVision } from "./culori-color-vision.ts";
import { oneOf } from "./one-of.ts";
import { pageUrl } from "./page-paths.ts";
import { textFragmentLink } from "./text-fragment.ts";

export type Kind = "protan" | "deutan" | "tritan";

export type ColorPair = { foreground: string; background: string };

export type ForcedState = "hover" | "focus-visible";

export type PairOnPage = { page: string; selector: string; state?: ForcedState; pair: ColorPair; threshold: number };

export type StepResult = { severity: number; ratio: number };

export type Vision = "typical" | Kind;

export type ColorBlindnessFailure = { pairOnPage: PairOnPage; vision: Vision; line: string };

function severityText(severity: number): string {
  return severity.toFixed(1);
}

function ratioText(ratio: number): string {
  return `${Math.floor(ratio * 100) / 100}:1`;
}

function neighborRuns(steps: StepResult[], fails: (step: StepResult) => boolean): StepResult[][] {
  return steps.reduce<StepResult[][]>((runs, step, index) => {
    if (!fails(step)) return runs;
    const previous = steps[index - 1];
    const lastRun = runs.at(-1);
    if (previous !== undefined && fails(previous) && lastRun !== undefined) lastRun.push(step);
    else runs.push([step]);
    return runs;
  }, []);
}

function rangeText(run: StepResult[]): string {
  const [first, last] = [run[0], run.at(-1)] as [StepResult, StepResult];
  return first === last
    ? severityText(first.severity)
    : `${severityText(first.severity)}–${severityText(last.severity)}`;
}

function worstStep(steps: StepResult[]): StepResult {
  return steps.reduce((worst, step) => (step.ratio < worst.ratio ? step : worst));
}

function pairText({ page, selector, state, pair }: PairOnPage): string {
  const stateText = state === undefined ? "" : `:${state}`;
  return `${page} ${selector}${stateText}: ${pair.foreground} on ${pair.background}`;
}

export function colorBlindnessFailureLine(pairOnPage: PairOnPage, kind: Kind, steps: StepResult[]): string | undefined {
  const { threshold } = pairOnPage;
  const runs = neighborRuns(steps, ({ ratio }) => ratio < threshold);
  if (runs.length === 0) return undefined;
  const worst = worstStep(runs.flat());
  return (
    `${pairText(pairOnPage)}, ${kind} ${runs.map(rangeText).join(", ")}, ` +
    `worst ${ratioText(worst.ratio)} at ${severityText(worst.severity)}, needs ${ratioText(threshold)}`
  );
}

function contrastRatio({ foreground, background }: ColorPair, luminanceSeen: (color: string) => number): number {
  const [lighter, darker] = [foreground, background].map(luminanceSeen).sort((first, second) => second - first) as [
    number,
    number,
  ];
  return (lighter + 0.05) / (darker + 0.05);
}

export function contrastRatioWithColorBlindness(pair: ColorPair, kind: Kind, severity: number): number {
  return contrastRatio(pair, (color) => luminanceSeenWithColorBlindness(color, kind, severity));
}

function typicalColorVisionFailureLine(pairOnPage: PairOnPage): string | undefined {
  const ratio = contrastRatio(pairOnPage.pair, luminanceSeenWithTypicalColorVision);
  if (ratio >= pairOnPage.threshold) return undefined;
  return `${pairText(pairOnPage)}, typical + grayscale, ${ratioText(ratio)}, needs ${ratioText(pairOnPage.threshold)}`;
}

const kinds: Kind[] = ["protan", "deutan", "tritan"];

const severitySteps = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];

const contrastThresholds = { text: 4.5, largeText: 3 };

export function thresholdAxeAssigned(expectedContrastRatio: string): number {
  const allowed = Object.values(contrastThresholds).map(ratioText);
  if (!allowed.includes(expectedContrastRatio))
    throw new Error(`axe assigned the threshold "${expectedContrastRatio}", which isn't ${oneOf(allowed)}`);
  return Number.parseFloat(expectedContrastRatio);
}

function stepResults(pair: ColorPair, kind: Kind): StepResult[] {
  return severitySteps.map((severity) => ({ severity, ratio: contrastRatioWithColorBlindness(pair, kind, severity) }));
}

function failuresUnder(pairOnPage: PairOnPage, vision: Vision, line: string | undefined): ColorBlindnessFailure[] {
  return line === undefined ? [] : [{ pairOnPage, vision, line }];
}

export function colorBlindnessFailures(pairs: PairOnPage[]): ColorBlindnessFailure[] {
  return pairs.flatMap((pairOnPage) => [
    ...failuresUnder(pairOnPage, "typical", typicalColorVisionFailureLine(pairOnPage)),
    ...kinds.flatMap((kind) =>
      failuresUnder(pairOnPage, kind, colorBlindnessFailureLine(pairOnPage, kind, stepResults(pairOnPage.pair, kind))),
    ),
  ]);
}

export type RuleLocation = { file: string; line: number };

export type PairDetails = { text: string; foregroundRule?: RuleLocation; backgroundRule?: RuleLocation };

function ruleText(rule: RuleLocation | undefined): string {
  return rule === undefined ? "the browser's default" : `${rule.file}:${rule.line}`;
}

export function failureLineToTheFix(
  { pairOnPage, line }: ColorBlindnessFailure,
  { text, foregroundRule, backgroundRule }: PairDetails,
  changePreview: string | undefined,
): string {
  const rules = `color from ${ruleText(foregroundRule)}, background from ${ruleText(backgroundRule)}`;
  const link = changePreview === undefined ? [] : [textFragmentLink(pageUrl(pairOnPage.page, changePreview), text)];
  return [line, rules, ...link].join("; ");
}

export type PictureVision = Vision | "grayscale";

export type ColorBlindnessPicture = { pairOnPage: PairOnPage; vision: PictureVision; fileName: string };

function picturedVisions(failedVisions: Vision[]): PictureVision[] {
  const grayscale: PictureVision[] = failedVisions.includes("typical") ? ["grayscale"] : [];
  return ["typical", ...failedVisions.filter((vision) => vision !== "typical"), ...grayscale];
}

function pictureFileName({ page, selector, state }: PairOnPage, vision: PictureVision): string {
  const pairName = [page, selector, state ?? ""]
    .join(" ")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${pairName}-${vision}.png`;
}

export function colorBlindnessPictures(failures: ColorBlindnessFailure[]): ColorBlindnessPicture[] {
  const failedVisionsOfPairs = Map.groupBy(failures, ({ pairOnPage }) => pairOnPage);
  return [...failedVisionsOfPairs].flatMap(([pairOnPage, failuresOfPair]) =>
    picturedVisions(failuresOfPair.map(({ vision }) => vision)).map((vision) => ({
      pairOnPage,
      vision,
      fileName: pictureFileName(pairOnPage, vision),
    })),
  );
}
