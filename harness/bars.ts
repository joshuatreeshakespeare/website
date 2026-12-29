import { oneOf } from "./one-of.ts";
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
  return isRunTime(runs) ? runs : refuse(section.name, `runs "${runs}", which isn't ${oneOf(runTimes)}`);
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

export function ratchetLevel(bars: Bar[], name: string): number {
  const bar = bars.find((candidate) => candidate.name === name) ?? refuse(name, "isn't there");
  if (bar.limit.kind !== "ratchet") refuse(name, "has a Threshold, not a Ratchet");
  const level = /^\d+/.exec(bar.limit.value)?.[0];
  if (level === undefined)
    refuse(name, `has the Ratchet "${bar.limit.value}", which doesn't start with a whole number`);
  return Number(level);
}
