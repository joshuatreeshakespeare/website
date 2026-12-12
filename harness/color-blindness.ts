import { luminanceSeenWithColorBlindness } from "./culori-color-vision.ts";
import { oneOf } from "./one-of.ts";

export type Kind = "protan" | "deutan" | "tritan";

export type ColorPair = { foreground: string; background: string };

export type ForcedState = "hover" | "focus-visible";

export type PairOnPage = { page: string; selector: string; state?: ForcedState; pair: ColorPair; threshold: number };

export type StepResult = { severity: number; ratio: number };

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

export function colorBlindnessFailureLine(
  { page, selector, state, pair, threshold }: PairOnPage,
  kind: Kind,
  steps: StepResult[],
): string | undefined {
  const runs = neighborRuns(steps, ({ ratio }) => ratio < threshold);
  if (runs.length === 0) return undefined;
  const worst = worstStep(runs.flat());
  const stateText = state === undefined ? "" : `:${state}`;
  return (
    `${page} ${selector}${stateText}: ${pair.foreground} on ${pair.background}, ` +
    `${kind} ${runs.map(rangeText).join(", ")}, ` +
    `worst ${ratioText(worst.ratio)} at ${severityText(worst.severity)}, needs ${ratioText(threshold)}`
  );
}

export function contrastRatioWithColorBlindness(pair: ColorPair, kind: Kind, severity: number): number {
  const [lighter, darker] = [pair.foreground, pair.background]
    .map((color) => luminanceSeenWithColorBlindness(color, kind, severity))
    .sort((first, second) => second - first) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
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

export function colorBlindnessFailureLines(pairs: PairOnPage[]): string[] {
  return pairs.flatMap((pairOnPage) =>
    kinds.flatMap((kind) => colorBlindnessFailureLine(pairOnPage, kind, stepResults(pairOnPage.pair, kind)) ?? []),
  );
}
