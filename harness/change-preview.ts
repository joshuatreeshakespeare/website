export const changePreviewSettingsFile = "change-preview.toml";

const previewsSiteUrl = "https://joshuatreeshakespeare.github.io/website-previews/";

export function changePreviewUrl(pullRequestNumber: number, previewsSite = previewsSiteUrl): string {
  return new URL(`pr-${pullRequestNumber}/`, previewsSite).href;
}
