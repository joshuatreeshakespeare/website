export function findAddresses(contents: string): string[] {
  return [...new Set(contents.match(/https?:\/\/[a-z0-9.-]+[^\s"'`<>()\]\\]*[^\s"'`<>()\]\\.,;:]/gi))];
}

export function findActions(workflow: string): string[] {
  return [...workflow.matchAll(/^\s*(?:- )?uses:\s*(\S+)/gm)]
    .map(([, action]) => action as string)
    .filter((action) => !action.startsWith("./"));
}

export function findRunnerImages(actConfig: string): string[] {
  return [...actConfig.matchAll(/^\s*(?:-P|--platform)[\s=]+[^=\s]+=(\S+)/gm)].map(([, image]) => image as string);
}

const scannedFolders = [".github/", "hooks/", "scripts/", "harness/", "site-tests/", "layouts/", "assets/"];
export const actConfig = ".actrc";

const rootFiles = [actConfig];
const rootFileExtensions = [".toml", ".ts", ".js", ".json"];
const unscannedExtensions = [".md", ".jpg", ".png"];

export function isScannedForVendors(path: string): boolean {
  if (unscannedExtensions.some((extension) => path.endsWith(extension))) return false;
  const isRootFile = !path.includes("/");
  return isRootFile
    ? rootFiles.includes(path) || rootFileExtensions.some((extension) => path.endsWith(extension))
    : scannedFolders.some((folder) => path.startsWith(folder));
}
