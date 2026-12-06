function searchableSettingIn(settingsFile: string): boolean | undefined {
  const setting = [...settingsFile.matchAll(/^\s*searchable\s*=\s*(true|false)\b/gm)].at(-1)?.[1];
  return setting === undefined ? undefined : setting === "true";
}

export function isSearchable(settingsFiles: string[]): boolean {
  return settingsFiles.map(searchableSettingIn).findLast((setting) => setting !== undefined) ?? false;
}
