import { describe, expect, test } from "bun:test";
import { refuseUnlessHashMatches } from "./release-hash.ts";

const standInFile = new TextEncoder().encode("a stand-in release file");
const release = {
  version: "0.171.1",
  fileName: "hugo_0.171.1_linux-amd64.tar.gz",
  expectedHash: "a30d29889401b19712f1994e7083d32588d28a23040b7c9e85025ea820258fd8",
  downloadUrl: "https://github.com/gohugoio/hugo/releases/download/v0.171.1/hugo_0.171.1_linux-amd64.tar.gz",
};

describe("refuseUnlessHashMatches", () => {
  test("refuses a download whose hash doesn't match", () => {
    const tampered = new TextEncoder().encode("a tampered release file");

    const check = () => refuseUnlessHashMatches(release, tampered);

    expect(check).toThrow(`Refusing hugo_0.171.1_linux-amd64.tar.gz: expected SHA-256 ${release.expectedHash}`);
  });

  test("accepts a download whose hash matches", () => {
    const check = () => refuseUnlessHashMatches(release, standInFile);

    expect(check).not.toThrow();
  });
});
