const choices = new Intl.ListFormat("en-GB", { type: "disjunction" });

export function oneOf(items: readonly string[]): string {
  return choices.format(items);
}
