import type { ColorBlindnessFailure, PairOnPage, Vision } from "./color-blindness.ts";
import { elementOnPageText } from "./element-on-page.ts";

export type PictureVision = Vision | "grayscale";

export type ColorBlindnessPicture = { pairOnPage: PairOnPage; vision: PictureVision; fileName: string };

function picturedVisions(failedVisions: Vision[]): PictureVision[] {
  const grayscale: PictureVision[] = failedVisions.includes("typical") ? ["grayscale"] : [];
  return ["typical", ...failedVisions.filter((vision) => vision !== "typical"), ...grayscale];
}

function pictureFileName(pairOnPage: PairOnPage, vision: PictureVision): string {
  const pairName = elementOnPageText(pairOnPage)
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
