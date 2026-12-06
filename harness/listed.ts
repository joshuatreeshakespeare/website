export function listed(items: string[]): string {
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
