import { describe, expect, test } from "bun:test";
import { isSearchable } from "./searchable-setting.ts";

describe("isSearchable", () => {
  test("reads a site as searchable when its settings say so", () => {
    const settings = ['baseURL = "https://example.org/"\n\n[params]\nsearchable = true\n'];

    expect(isSearchable(settings)).toBe(true);
  });

  test("reads a site as unsearchable when its settings say so", () => {
    const settings = ["[params]\nsearchable = false\n"];

    expect(isSearchable(settings)).toBe(false);
  });

  test("reads a site as unsearchable when no settings file sets searchable", () => {
    const settings = ['[params]\ncontact = "someone@example.org"\n'];

    expect(isSearchable(settings)).toBe(false);
  });

  test("takes the setting from the last settings file that sets it", () => {
    const settings = [
      "[params]\nsearchable = false\n",
      '[params]\ncontact = "someone@example.org"\n',
      "[params]\nsearchable = true\n",
    ];

    expect(isSearchable(settings)).toBe(true);
  });
});
