export function findAddresses(contents: string): string[] {
  return [...new Set(contents.match(/https?:\/\/[a-z0-9.-]+[^\s"'`<>()\]\\]*[^\s"'`<>()\]\\.,;:]/gi))];
}

export function findActions(workflow: string): string[] {
  return [...workflow.matchAll(/^\s*(?:- )?uses:\s*(\S+)/gm)]
    .map(([, action]) => action as string)
    .filter((action) => !action.startsWith("./"));
}

const scannedFolders = [".github/", "hooks/", "scripts/", "harness/", "site-tests/", "layouts/", "assets/"];
const rootFileExtensions = [".toml", ".ts", ".js", ".json"];
const unscannedExtensions = [".md", ".jpg", ".png"];

export function isScannedForVendors(path: string): boolean {
  if (unscannedExtensions.some((extension) => path.endsWith(extension))) return false;
  const isRootFile = !path.includes("/");
  return isRootFile
    ? rootFileExtensions.some((extension) => path.endsWith(extension))
    : scannedFolders.some((folder) => path.startsWith(folder));
}
