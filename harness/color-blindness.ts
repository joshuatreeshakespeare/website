import { luminanceSeenWithColorBlindness } from "./culori-color-vision.ts";

export type Kind = "protan" | "deutan" | "tritan";

export type ColorPair = { foreground: string; background: string };

export type PairOnPage = { page: string; selector: string; pair: ColorPair; threshold: number };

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
  { page, selector, pair, threshold }: PairOnPage,
  kind: Kind,
  steps: StepResult[],
): string | undefined {
  const runs = neighborRuns(steps, ({ ratio }) => ratio < threshold);
  if (runs.length === 0) return undefined;
  const worst = worstStep(runs.flat());
  return (
    `${page} ${selector}: ${pair.foreground} on ${pair.background}, ` +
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
