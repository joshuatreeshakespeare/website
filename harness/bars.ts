const runTimes = ["Every change", "Developer change only", "Weekly against the Production site"] as const;

export type RunTime = (typeof runTimes)[number];

export type Limit = { kind: "threshold" | "ratchet"; value: string };

export type Bar = {
  area: string;
  name: string;
  measure: string;
  limit: Limit;
  checks: string[];
  runs: RunTime;
};

type Section = { area: string; name: string; fields: Map<string, string> };

function addField(section: Section | undefined, line: string): void {
  const separator = line.indexOf(": ");
  if (!line.startsWith("- ") || separator === -1) return;
  section?.fields.set(line.slice("- ".length, separator), line.slice(separator + ": ".length));
}

function splitIntoSections(register: string): Section[] {
  const sections: Section[] = [];
  let area = "";
  for (const line of register.split("\n")) {
    if (line.startsWith("## ")) area = line.slice("## ".length);
    if (line.startsWith("### ")) sections.push({ area, name: line.slice("### ".length), fields: new Map() });
    addField(sections.at(-1), line);
  }
  return sections;
}

function refuse(name: string, problem: string): never {
  throw new Error(`BARS.md: the Bar "${name}" ${problem}`);
}

function readField({ name, fields }: Section, field: string): string {
  return fields.get(field) ?? refuse(name, `has no ${field}`);
}

function readLimit({ name, fields }: Section): Limit {
  const ratchet = fields.get("Ratchet");
  if (ratchet !== undefined) return { kind: "ratchet", value: ratchet };
  const threshold = fields.get("Threshold") ?? refuse(name, "has neither a Threshold nor a Ratchet");
  return { kind: "threshold", value: threshold };
}

function isRunTime(runs: string): runs is RunTime {
  return (runTimes as readonly string[]).includes(runs);
}

function readRunTime(section: Section): RunTime {
  const runs = readField(section, "Runs");
  return isRunTime(runs)
    ? runs
    : refuse(
        section.name,
        `runs "${runs}", which isn't Every change, Developer change only or Weekly against the Production site`,
      );
}

function readChecks(section: Section): string[] {
  return [...readField(section, "Checks").matchAll(/`[^`]+`/g)].map(([check]) => check.slice(1, -1));
}

function toBar(section: Section): Bar {
  return {
    area: section.area,
    name: section.name,
    measure: readField(section, "Measure"),
    limit: readLimit(section),
    checks: readChecks(section),
    runs: readRunTime(section),
  };
}

export function parseBars(register: string): Bar[] {
  return splitIntoSections(register).map(toBar);
}

export function findMissingChecks(bars: Bar[], checkExists: (check: string) => boolean): string[] {
  return bars.flatMap((bar) =>
    bar.checks
      .filter((check) => !checkExists(check))
      .map((check) => `BARS.md: the Bar "${bar.name}" names the check "${check}", which doesn't exist`),
  );
}
