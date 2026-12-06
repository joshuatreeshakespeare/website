export type RegisterSection = { area: string; name: string; fields: Map<string, string> };

function addField(section: RegisterSection | undefined, line: string): void {
  const separator = line.indexOf(": ");
  if (!line.startsWith("- ") || separator === -1) return;
  section?.fields.set(line.slice("- ".length, separator), line.slice(separator + ": ".length));
}

export function readRegisterSections(register: string): RegisterSection[] {
  const sections: RegisterSection[] = [];
  let area = "";
  let current: RegisterSection | undefined;
  for (const line of register.split("\n")) {
    if (line.startsWith("#")) current = undefined;
    if (line.startsWith("## ")) area = line.slice("## ".length);
    if (line.startsWith("### "))
      sections.push((current = { area, name: line.slice("### ".length), fields: new Map() }));
    addField(current, line);
  }
  return sections;
}

export function readField({ name, fields }: RegisterSection, field: string, entry: string): string {
  const value = fields.get(field);
  if (value === undefined) throw new Error(`${entry} "${name}" has no ${field}`);
  return value;
}

export function readQuoted(text: string): string[] {
  return [...text.matchAll(/`[^`]+`/g)].map(([quoted]) => quoted.slice(1, -1));
}
