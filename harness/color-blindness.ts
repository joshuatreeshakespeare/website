import { luminanceSeenWithColorBlindness } from "./culori-color-vision.ts";

export type Kind = "protan" | "deutan" | "tritan";

export type ColorPair = { foreground: string; background: string };

export function contrastRatioWithColorBlindness(pair: ColorPair, kind: Kind, severity: number): number {
  const [lighter, darker] = [pair.foreground, pair.background]
    .map((color) => luminanceSeenWithColorBlindness(color, kind, severity))
    .sort((first, second) => second - first) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}
