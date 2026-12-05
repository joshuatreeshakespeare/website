import type { Download } from "./install-hugo.ts";

export const download: Download = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed with ${response.status}: ${url}`);
  return response.bytes();
};
