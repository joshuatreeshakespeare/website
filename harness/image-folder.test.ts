import { describe, expect, test } from "bun:test";
import { imageFolder } from "./image-folder.ts";

describe("imageFolder", () => {
  test("names the home page's folder home", () => {
    expect(imageFolder("/", "desktop")).toBe("desktop/home");
  });

  test("names a page's folder after its path", () => {
    expect(imageFolder("/romeo-%26-juliet-auditions/", "phone 320")).toBe("phone 320/romeo-%26-juliet-auditions");
  });

  test("joins a nested page's path with dashes", () => {
    expect(imageFolder("/shows/2027/", "desktop")).toBe("desktop/shows-2027");
  });
});
