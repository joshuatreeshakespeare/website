export function tempLeftoversRefusal(leftovers: readonly string[]): string | undefined {
  if (leftovers.length === 0) return undefined;
  return `The unit tests left ${leftovers.length} temp folders behind: ${leftovers.join(", ")}. Make each test remove what it makes, as harness/scratch-folders.ts does.`;
}

export function unitTestsExitCode(testExitCode: number, leftovers: readonly string[]): number {
  if (testExitCode !== 0) return testExitCode;
  return leftovers.length === 0 ? 0 : 1;
}
