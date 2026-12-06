export type Vendor = {
  name: string;
  purpose: string;
  cost: string;
  alternatives: string;
  vettedIn: string;
  hosts: string[];
  actionPublishers: string[];
};

type Section = { name: string; fields: Map<string, string> };

function addField(section: Section | undefined, line: string): void {
  const separator = line.indexOf(": ");
  if (!line.startsWith("- ") || separator === -1) return;
  section?.fields.set(line.slice("- ".length, separator), line.slice(separator + ": ".length));
}

function splitIntoSections(register: string): Section[] {
  const sections: Section[] = [];
  let current: Section | undefined;
  for (const line of register.split("\n")) {
    if (line.startsWith("#")) current = undefined;
    if (line.startsWith("### ")) sections.push((current = { name: line.slice("### ".length), fields: new Map() }));
    addField(current, line);
  }
  return sections;
}

function readField({ name, fields }: Section, field: string): string {
  const value = fields.get(field);
  if (value === undefined) throw new Error(`VENDORS.md: the Vendor "${name}" has no ${field}`);
  return value;
}

function readQuoted(text: string): string[] {
  return [...text.matchAll(/`[^`]+`/g)].map(([quoted]) => quoted.slice(1, -1));
}

function toVendor(section: Section): Vendor {
  return {
    name: section.name,
    purpose: readField(section, "Purpose"),
    cost: readField(section, "Cost"),
    alternatives: readField(section, "Alternatives considered"),
    vettedIn: readField(section, "Vetted in"),
    hosts: readQuoted(readField(section, "Reaches")),
    actionPublishers: readQuoted(section.fields.get("Actions") ?? ""),
  };
}

export function parseVendors(register: string): Vendor[] {
  return splitIntoSections(register).map(toVendor);
}
