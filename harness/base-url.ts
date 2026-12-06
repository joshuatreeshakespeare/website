export async function readBaseUrl(): Promise<string> {
  const { baseURL } = Bun.TOML.parse(await Bun.file("hugo.toml").text()) as { baseURL: string };
  return baseURL;
}
