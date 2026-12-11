import { describe, expect, test } from "bun:test";
import { projectsFor, siteTestRun, visualChangeScreens, type SiteTestRun } from "./site-test-projects.ts";

function developerChangeProject(name: string) {
  const project = projectsFor("Developer change").find((candidate) => candidate.name === name);
  if (project === undefined) throw new Error(`No Developer change project is named ${name}`);
  return project;
}

function projectsRunning(spec: string, run: SiteTestRun = "Developer change") {
  return projectsFor(run)
    .filter(({ testMatch, testIgnore }) => (testMatch ?? [spec]).includes(spec) && !testIgnore.includes(spec))
    .map(({ name }) => name);
}

function developerChangeProjectsIn(browser: string) {
  return projectsFor("Developer change")
    .filter(({ use }) => use.defaultBrowserType === browser)
    .map(({ name }) => name);
}

const noJavaScriptProjects = ["Chromium phone 320 without JavaScript", "Chromium desktop without JavaScript"];

describe("projectsFor", () => {
  test("marks the 320 phone project narrow", () => {
    expect(developerChangeProject("Chromium phone 320").use.wide).toBe(false);
  });

  test("marks the 390 phone project narrow", () => {
    expect(developerChangeProject("Chromium phone 390").use.wide).toBe(false);
  });

  test("marks the tablet portrait project wide", () => {
    expect(developerChangeProject("Chromium tablet portrait").use.wide).toBe(true);
  });

  test("marks the desktop project wide", () => {
    expect(developerChangeProject("Chromium desktop").use.wide).toBe(true);
  });

  test("sizes the 320 phone project 320 by 568", () => {
    expect(developerChangeProject("Chromium phone 320").use.viewport).toEqual({ width: 320, height: 568 });
  });

  test("sizes the 390 phone project 390 by 844", () => {
    expect(developerChangeProject("Chromium phone 390").use.viewport).toEqual({ width: 390, height: 844 });
  });

  test("sizes the tablet portrait project 768 by 1024", () => {
    expect(developerChangeProject("Chromium tablet portrait").use.viewport).toEqual({ width: 768, height: 1024 });
  });

  test("sizes the tablet landscape project 1024 by 768", () => {
    expect(developerChangeProject("Chromium tablet landscape").use.viewport).toEqual({ width: 1024, height: 768 });
  });

  test("emulates a touch tablet at the tablet portrait project", () => {
    const { isMobile, hasTouch } = developerChangeProject("Chromium tablet portrait").use;

    expect({ isMobile, hasTouch }).toEqual({ isMobile: true, hasTouch: true });
  });

  test("emulates a touch tablet at the tablet landscape project", () => {
    const { isMobile, hasTouch } = developerChangeProject("Chromium tablet landscape").use;

    expect({ isMobile, hasTouch }).toEqual({ isMobile: true, hasTouch: true });
  });

  test("reports an Android Chrome user agent at the tablet portrait project", () => {
    expect(developerChangeProject("Chromium tablet portrait").use.userAgent).toMatch(/Android.*Chrome/);
  });

  test("reports an Android Chrome user agent at the tablet landscape project", () => {
    expect(developerChangeProject("Chromium tablet landscape").use.userAgent).toMatch(/Android.*Chrome/);
  });

  test("runs Firefox at desktop and narrow", () => {
    expect(developerChangeProjectsIn("firefox")).toEqual(["Firefox desktop", "Firefox narrow 320"]);
  });

  test("runs WebKit at desktop and the 320 phone", () => {
    expect(developerChangeProjectsIn("webkit")).toEqual(["WebKit desktop", "WebKit phone 320"]);
  });

  test("runs a width-independent spec only in Chromium at the 320 phone", () => {
    expect(projectsRunning("valid-html.spec.ts")).toEqual(["Chromium phone 320"]);
  });

  test("runs a layout spec in all nine projects", () => {
    expect(projectsRunning("carousel.spec.ts")).toEqual([
      "Chromium desktop",
      "Chromium phone 320",
      "Chromium phone 390",
      "Chromium tablet portrait",
      "Chromium tablet landscape",
      "Firefox desktop",
      "Firefox narrow 320",
      "WebKit desktop",
      "WebKit phone 320",
    ]);
  });

  test("turns JavaScript off in both no-JavaScript projects", () => {
    const projects = noJavaScriptProjects.map((name) => developerChangeProject(name));

    expect(projects.map(({ use }) => use.javaScriptEnabled)).toEqual([false, false]);
  });

  test("sizes the narrow no-JavaScript project as the 320 phone", () => {
    expect(developerChangeProject("Chromium phone 320 without JavaScript").use.viewport).toEqual({
      width: 320,
      height: 568,
    });
  });

  test("runs the no-JavaScript spec only at the 320 phone and desktop without JavaScript on a Developer change", () => {
    expect(projectsRunning("no-javascript.spec.ts")).toEqual(noJavaScriptProjects);
  });

  test("runs the no-JavaScript spec only at the 320 phone and desktop without JavaScript on a Content change", () => {
    expect(projectsRunning("no-javascript.spec.ts", "Content change")).toEqual(noJavaScriptProjects);
  });

  test("runs the print spec only in the print project on a Developer change", () => {
    expect(projectsRunning("print.spec.ts")).toEqual(["Chromium Letter page in print"]);
  });

  test("sizes the print project as a Letter page, 816 by 1056", () => {
    expect(developerChangeProject("Chromium Letter page in print").use.viewport).toEqual({ width: 816, height: 1056 });
  });

  test("runs a Content change at desktop and the 320 phone, and without JavaScript", () => {
    const projects = projectsFor("Content change");

    expect(projects.map(({ name }) => name)).toEqual([
      "Chromium desktop",
      "Chromium phone 320",
      "Chromium phone 320 without JavaScript",
      "Chromium desktop without JavaScript",
    ]);
  });

  test("runs every engine at every screen weekly on main, with the no-JavaScript and print projects", () => {
    const projects = projectsFor("Weekly on main");

    expect(projects.map(({ name }) => name)).toEqual([
      "Chromium desktop",
      "Chromium phone 320",
      "Chromium phone 390",
      "Chromium tablet portrait",
      "Chromium tablet landscape",
      "Firefox desktop",
      "Firefox narrow 320",
      "Firefox narrow 390",
      "Firefox tablet portrait",
      "Firefox tablet landscape",
      "WebKit desktop",
      "WebKit phone 320",
      "WebKit phone 390",
      "WebKit tablet portrait",
      "WebKit tablet landscape",
      "Chromium phone 320 without JavaScript",
      "Chromium desktop without JavaScript",
      "Chromium Letter page in print",
    ]);
  });

  test("runs a width-independent spec weekly on main only in Chromium at the 320 phone", () => {
    expect(projectsRunning("valid-html.spec.ts", "Weekly on main")).toEqual(["Chromium phone 320"]);
  });

  test("runs a width-independent spec on a Content change only in Chromium at the 320 phone", () => {
    expect(projectsRunning("valid-html.spec.ts", "Content change")).toEqual(["Chromium phone 320"]);
  });
});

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

describe("siteTestRun", () => {
  test("is a Developer change when SITE_TEST_RUN isn't set", () => {
    expect(siteTestRun({})).toBe("Developer change");
  });

  test("is the Content change SITE_TEST_RUN names", () => {
    expect(siteTestRun({ SITE_TEST_RUN: "Content change" })).toBe("Content change");
  });

  test("is the weekly run on main SITE_TEST_RUN names", () => {
    expect(siteTestRun({ SITE_TEST_RUN: "Weekly on main" })).toBe("Weekly on main");
  });

  test("refuses a SITE_TEST_RUN that names no site-test run", () => {
    expect(() => siteTestRun({ SITE_TEST_RUN: "content" })).toThrow(
      'SITE_TEST_RUN is "content", which isn\'t "Developer change", "Content change" or "Weekly on main"',
    );
  });
});
