import type { ColorBlindnessFailure } from "./color-blindness.ts";

function failingPairKey({ pairOnPage: { page, selector, state, pseudoElement, part }, vision }: ColorBlindnessFailure) {
  return JSON.stringify([page, selector, state, pseudoElement, part, vision]);
}

// A pair both engines fail is no difference, even when its ratio differs.
export function failuresChromiumLacks(
  engineFailures: ColorBlindnessFailure[],
  chromiumFailures: ColorBlindnessFailure[],
): ColorBlindnessFailure[] {
  const chromiumKeys = new Set(chromiumFailures.map(failingPairKey));
  return engineFailures.filter((failure) => !chromiumKeys.has(failingPairKey(failure)));
}
