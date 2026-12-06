import { describe, expect, test } from "bun:test";
import { classifyChange } from "./classify-change.ts";

describe("classifyChange", () => {
  test("only content paths is a Content change", () => {
    const changedPaths = ["content/about/index.md", "content/about/cast.jpg"];

    expect(classifyChange(changedPaths)).toBe("Content change");
  });

  test("a path outside the content area is a Developer change", () => {
    const changedPaths = ["layouts/index.html"];

    expect(classifyChange(changedPaths)).toBe("Developer change");
  });

  test("content plus anything else is a Developer change", () => {
    const changedPaths = ["content/about/index.md", "hugo.toml"];

    expect(classifyChange(changedPaths)).toBe("Developer change");
  });

  test("a path that only begins with the content area's name is a Developer change", () => {
    const changedPaths = ["content-notes.md"];

    expect(classifyChange(changedPaths)).toBe("Developer change");
  });

  test("no changed paths is a Developer change", () => {
    expect(classifyChange([])).toBe("Developer change");
  });
});
