import { describe, expect, test } from "bun:test";
import { projectsFor } from "./site-test-projects.ts";

function phoneFlags() {
  return Object.fromEntries(projectsFor("Developer change").map(({ name, use }) => [name, use.phone]));
}

function projectsRunning(spec: string) {
  return projectsFor("Developer change")
    .filter(({ testIgnore }) => !testIgnore.includes(spec))
    .map(({ name }) => name);
}

describe("projectsFor", () => {
  test("flags the Pixel 7 project as a phone", () => {
    expect(phoneFlags()["Pixel 7"]).toBe(true);
  });

  test("flags the desktop project as no phone", () => {
    expect(phoneFlags()["desktop"]).toBe(false);
  });

  test("runs a width-independent spec only at desktop", () => {
    expect(projectsRunning("valid-html.spec.ts")).toEqual(["desktop"]);
  });

  test("runs a layout spec on every screen", () => {
    expect(projectsRunning("carousel.spec.ts")).toEqual(["desktop", "Pixel 7"]);
  });

  test("runs a Content change at desktop and Pixel 7", () => {
    const projects = projectsFor("Content change");

    expect(projects.map(({ name }) => name)).toEqual(["desktop", "Pixel 7"]);
  });
});
