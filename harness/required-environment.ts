export type Environment = Readonly<Record<string, string | undefined>>;

export function requiredEnvironment(environment: Environment, name: string, neededBy: string): string {
  const value = environment[name];
  if (value === undefined) throw new Error(`${neededBy} needs ${name}, and it isn't set`);
  return value;
}
