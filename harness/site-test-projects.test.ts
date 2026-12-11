import { describe, expect, test } from "bun:test";
import { projectsFor, siteTestRun, type SiteTestRun } from "./site-test-projects.ts";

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

describe("projectsFor", () => {
  test("flags the 320 phone project as a phone", () => {
    expect(developerChangeProject("Chromium phone 320").use.phone).toBe(true);
  });

  test("flags the 390 phone project as a phone", () => {
    expect(developerChangeProject("Chromium phone 390").use.phone).toBe(true);
  });

  test("flags the tablet portrait project as no phone", () => {
    expect(developerChangeProject("Chromium tablet portrait").use.phone).toBe(false);
  });

  test("flags the desktop project as no phone", () => {
    expect(developerChangeProject("Chromium desktop").use.phone).toBe(false);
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

  test("runs Firefox at desktop and the 320 phone", () => {
    expect(developerChangeProjectsIn("firefox")).toEqual(["Firefox desktop", "Firefox phone 320"]);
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
      "Firefox phone 320",
      "WebKit desktop",
      "WebKit phone 320",
    ]);
  });

  test("turns JavaScript off in the no-JavaScript project", () => {
    expect(developerChangeProject("Chromium desktop without JavaScript").use.javaScriptEnabled).toBe(false);
  });

  test("runs the no-JavaScript spec only in the no-JavaScript project on a Developer change", () => {
    expect(projectsRunning("no-javascript.spec.ts")).toEqual(["Chromium desktop without JavaScript"]);
  });

  test("runs the no-JavaScript spec only in the no-JavaScript project on a Content change", () => {
    expect(projectsRunning("no-javascript.spec.ts", "Content change")).toEqual(["Chromium desktop without JavaScript"]);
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
      "Firefox phone 320",
      "Firefox phone 390",
      "Firefox tablet portrait",
      "Firefox tablet landscape",
      "WebKit desktop",
      "WebKit phone 320",
      "WebKit phone 390",
      "WebKit tablet portrait",
      "WebKit tablet landscape",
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
