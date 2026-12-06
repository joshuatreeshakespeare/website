export type ChangeKind = "Content change" | "Developer change";

export function classifyChange(changedPaths: string[]): ChangeKind {
  const onlyContent = changedPaths.length > 0 && changedPaths.every((path) => path.startsWith("content/"));
  return onlyContent ? "Content change" : "Developer change";
}
