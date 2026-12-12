import {
  converter,
  formatHex,
  parse,
  filterDeficiencyDeuter,
  filterDeficiencyProt,
  filterDeficiencyTrit,
  wcagLuminance,
  type Rgb,
} from "culori";
import type { Kind } from "./color-blindness.ts";

const toLinearRgb = converter("lrgb");

const deficiencyFilters = {
  protan: filterDeficiencyProt,
  deutan: filterDeficiencyDeuter,
  tritan: filterDeficiencyTrit,
};

function clampToDisplay(channel: number): number {
  return Math.min(1, Math.max(0, channel));
}

// culori applies Machado's matrices to whatever channels it is given, so it is handed linear channels in an rgb color.
export function luminanceSeenWithColorBlindness(color: string, kind: Kind, severity: number): number {
  const { r, g, b } = toLinearRgb(color) ?? refuseColor(color);
  const seen = deficiencyFilters[kind](severity)({ mode: "rgb", r, g, b }) as Rgb;
  return wcagLuminance({
    mode: "lrgb",
    r: clampToDisplay(seen.r),
    g: clampToDisplay(seen.g),
    b: clampToDisplay(seen.b),
  });
}

export function luminanceSeenWithTypicalColorVision(color: string): number {
  return wcagLuminance(toLinearRgb(color) ?? refuseColor(color));
}

export function hexColor(color: string): string {
  return formatHex(parse(color) ?? refuseColor(color));
}

const toRgb = converter("rgb");

// Browsers composite backgrounds in sRGB, blending each gamma-encoded channel by the front color's alpha.
export function colorOver(front: string, back: string): string {
  const frontRgb = toRgb(front) ?? refuseColor(front);
  const backRgb = toRgb(back) ?? refuseColor(back);
  const alpha = frontRgb.alpha ?? 1;
  const blend = (channel: "r" | "g" | "b") => frontRgb[channel] * alpha + backRgb[channel] * (1 - alpha);
  return formatHex({ mode: "rgb", r: blend("r"), g: blend("g"), b: blend("b") });
}

export function opacity(color: string): number {
  return (parse(color) ?? refuseColor(color)).alpha ?? 1;
}

function refuseColor(color: string): never {
  throw new Error(`"${color}" isn't a color culori can read`);
}
