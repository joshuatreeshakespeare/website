import type { Page } from "@playwright/test";
import { changePreviewOfRun } from "../harness/change-preview.ts";
import type { ColorBlindnessFailure, PairOnPage } from "../harness/color-blindness.ts";
import { failureLineToTheFix, type PairDetails } from "../harness/failure-line-to-the-fix.ts";
import { colorPairDetailsReader } from "./color-pair-details.ts";

export async function colorBlindnessFailureLinesToTheFix(
  page: Page,
  failures: ColorBlindnessFailure[],
  siteUrl: string,
): Promise<string[]> {
  const reader = await colorPairDetailsReader(page, siteUrl);
  const detailsOfPairs = new Map<PairOnPage, PairDetails>();
  for (const { pairOnPage } of failures)
    if (!detailsOfPairs.has(pairOnPage)) detailsOfPairs.set(pairOnPage, await reader.details(pairOnPage));
  await reader.close();
  const changePreview = changePreviewOfRun(process.env);
  return failures.map((failure) =>
    failureLineToTheFix(failure, detailsOfPairs.get(failure.pairOnPage) as PairDetails, changePreview),
  );
}
