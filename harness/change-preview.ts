import type { Environment } from "./required-environment.ts";

export const changePreviewSettingsFile = "change-preview.toml";

const previewsSiteUrl = "https://joshuatreeshakespeare.github.io/website-previews/";

const folderPrefix = "pr-";

export function changePreviewFolder(pullRequestNumber: number): string {
  return `${folderPrefix}${pullRequestNumber}`;
}

export function changePreviewOfFolder(folder: string): number | undefined {
  const pullRequestNumber = new RegExp(`^${folderPrefix}(\\d+)$`).exec(folder)?.[1];
  return pullRequestNumber === undefined ? undefined : Number(pullRequestNumber);
}

export function changePreviewUrl(pullRequestNumber: number, previewsSite = previewsSiteUrl): string {
  return new URL(`${changePreviewFolder(pullRequestNumber)}/`, previewsSite).href;
}

// The site tests' workflow sets it only for a pull request from this repo: one from a fork gets no Change preview.
export function changePreviewOfRun(environment: Environment): string | undefined {
  const pullRequestNumber = environment.CHANGE_PREVIEW_PULL_REQUEST;
  return pullRequestNumber ? changePreviewUrl(Number(pullRequestNumber)) : undefined;
}
