import { readField, readQuoted, readRegisterSections, type RegisterSection } from "./register-sections.ts";

export type Vendor = {
  name: string;
  purpose: string;
  cost: string;
  alternatives: string;
  vettedIn: string;
  hosts: string[];
  actionPublishers: string[];
};

const entry = "VENDORS.md: the Vendor";

function toVendor(section: RegisterSection): Vendor {
  return {
    name: section.name,
    purpose: readField(section, "Purpose", entry),
    cost: readField(section, "Cost", entry),
    alternatives: readField(section, "Alternatives considered", entry),
    vettedIn: readField(section, "Vetted in", entry),
    hosts: readQuoted(readField(section, "Reaches", entry)),
    actionPublishers: readQuoted(section.fields.get("Actions") ?? ""),
  };
}

export function parseVendors(register: string): Vendor[] {
  return readRegisterSections(register).map(toVendor);
}
