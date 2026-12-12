import { describe, expect, test } from "bun:test";
import { visualChangeScreens } from "./visual-change-screens.ts";

describe("visualChangeScreens", () => {
  test("shoots the 320 phone and desktop sized as the site tests size them", () => {
    const sizes = visualChangeScreens.screens.map(({ name, settings }) => [name, settings.viewport]);

    expect(sizes).toEqual([
      ["phone 320", { width: 320, height: 568 }],
      ["desktop", { width: 1280, height: 720 }],
    ]);
  });

  test("shoots in Chromium", () => {
    expect(visualChangeScreens.engine).toBe("Chromium");
  });
});
