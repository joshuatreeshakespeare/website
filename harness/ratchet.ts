export function ratchetFailure(level: number, counted: string[]): string | undefined {
  const count = counted.length;
  if (count > level) return [`${count} counted, above the Ratchet of ${level}:`, ...counted].join("\n");
  if (count < level)
    return `${count} counted, below the Ratchet of ${level}: write ${count} as its Ratchet in BARS.md, so the level only comes down`;
  return undefined;
}
