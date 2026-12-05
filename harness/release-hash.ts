import type { HugoRelease } from "./hugo-release.ts";

export function refuseUnlessHashMatches(release: HugoRelease, file: Uint8Array): void {
  const actualHash = new Bun.CryptoHasher("sha256").update(file).digest("hex");
  if (actualHash !== release.expectedHash) {
    throw new Error(
      `Refusing ${release.fileName}: expected SHA-256 ${release.expectedHash}, got ${actualHash}`,
    );
  }
}
