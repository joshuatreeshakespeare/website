import { readField, readQuoted, readRegisterSections, type RegisterSection } from "./register-sections.ts";

const runTimes = [
  "Every change",
  "Developer change only",
  "Weekly against the Production site",
  "Weekly on main",
] as const;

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

const entry = "BARS.md: the Bar";

function refuse(name: string, problem: string): never {
  throw new Error(`${entry} "${name}" ${problem}`);
}

function readLimit({ name, fields }: RegisterSection): Limit {
  const ratchet = fields.get("Ratchet");
  if (ratchet !== undefined) return { kind: "ratchet", value: ratchet };
  const threshold = fields.get("Threshold") ?? refuse(name, "has neither a Threshold nor a Ratchet");
  return { kind: "threshold", value: threshold };
}

function isRunTime(runs: string): runs is RunTime {
  return (runTimes as readonly string[]).includes(runs);
}

function readRunTime(section: RegisterSection): RunTime {
  const runs = readField(section, "Runs", entry);
  return isRunTime(runs)
    ? runs
    : refuse(
        section.name,
        `runs "${runs}", which isn't Every change, Developer change only, Weekly against the Production site or Weekly on main`,
      );
}

function toBar(section: RegisterSection): Bar {
  return {
    area: section.area,
    name: section.name,
    measure: readField(section, "Measure", entry),
    limit: readLimit(section),
    checks: readQuoted(readField(section, "Checks", entry)),
    runs: readRunTime(section),
  };
}

export function parseBars(register: string): Bar[] {
  return readRegisterSections(register).map(toBar);
}

export function findMissingChecks(bars: Bar[], checkExists: (check: string) => boolean): string[] {
  return bars.flatMap((bar) =>
    bar.checks
      .filter((check) => !checkExists(check))
      .map((check) => `${entry} "${bar.name}" names the check "${check}", which doesn't exist`),
  );
}
