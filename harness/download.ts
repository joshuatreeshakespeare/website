export type Download = (url: string) => Promise<Uint8Array>;

export const download: Download = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed with ${response.status}: ${url}`);
  return response.bytes();
};
