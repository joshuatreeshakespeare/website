import { describe, expect, test } from "bun:test";
import { browsersFor, projectsFor, type SiteTestRun } from "./site-test-projects.ts";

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

  test("runs the screenshot-page spec only in Chromium at the 320 phone", () => {
    expect(projectsRunning("screenshot-page.spec.ts")).toEqual(["Chromium phone 320"]);
  });

  test("runs the share-cards spec only in Chromium at the 320 phone", () => {
    expect(projectsRunning("share-cards.spec.ts")).toEqual(["Chromium phone 320"]);
  });

  test("runs the ratchets spec only in Chromium at the 320 phone", () => {
    expect(projectsRunning("ratchets.spec.ts")).toEqual(["Chromium phone 320"]);
  });

  test("runs the band-looks spec only in Chromium at the 320 phone", () => {
    expect(projectsRunning("band-looks.spec.ts")).toEqual(["Chromium phone 320"]);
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

  test("runs the keyboard walk in all nine projects on a Developer change", () => {
    expect(projectsRunning("keyboard-walk.spec.ts")).toEqual([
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

  test("runs the keyboard walk at every engine's every screen weekly on main", () => {
    expect(projectsRunning("keyboard-walk.spec.ts", "Weekly on main")).toEqual([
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
    ]);
  });

  test("runs the accessibility-tree spec only in Chromium at the 320 phone and desktop on a Developer change", () => {
    expect(projectsRunning("accessibility-tree.spec.ts")).toEqual(["Chromium desktop", "Chromium phone 320"]);
  });

  test("runs the accessibility-tree spec only in Chromium at the 320 phone and desktop weekly on main", () => {
    expect(projectsRunning("accessibility-tree.spec.ts", "Weekly on main")).toEqual([
      "Chromium desktop",
      "Chromium phone 320",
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

  test("sizes the 200% zoom project as the desktop halved, 640 by 360", () => {
    expect(developerChangeProject("Chromium desktop at 200% zoom").use.viewport).toEqual({ width: 640, height: 360 });
  });

  test("doubles the text of the 200% zoom project", () => {
    expect(developerChangeProject("Chromium desktop at 200% zoom").use.deviceScaleFactor).toBe(2);
  });

  test("runs the zoom spec only in the 200% zoom project on a Developer change", () => {
    expect(projectsRunning("zoom.spec.ts")).toEqual(["Chromium desktop at 200% zoom"]);
  });

  test("runs the zoom spec only in the 200% zoom project on a Content change", () => {
    expect(projectsRunning("zoom.spec.ts", "Content change")).toEqual(["Chromium desktop at 200% zoom"]);
  });

  test("runs the zoom spec only in the 200% zoom project weekly on main", () => {
    expect(projectsRunning("zoom.spec.ts", "Weekly on main")).toEqual(["Chromium desktop at 200% zoom"]);
  });

  test("runs a Content change at desktop, the 320 phone, without JavaScript and at 200% zoom", () => {
    const projects = projectsFor("Content change");

    expect(projects.map(({ name }) => name)).toEqual([
      "Chromium desktop",
      "Chromium phone 320",
      "Chromium phone 320 without JavaScript",
      "Chromium desktop without JavaScript",
      "Chromium desktop at 200% zoom",
    ]);
  });

  test("runs every engine at every screen weekly on main, with the no-JavaScript, print and zoom projects", () => {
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
      "Chromium desktop at 200% zoom",
    ]);
  });

  test("runs a width-independent spec weekly on main only in Chromium at the 320 phone", () => {
    expect(projectsRunning("valid-html.spec.ts", "Weekly on main")).toEqual(["Chromium phone 320"]);
  });

  test("runs a width-independent spec on a Content change only in Chromium at the 320 phone", () => {
    expect(projectsRunning("valid-html.spec.ts", "Content change")).toEqual(["Chromium phone 320"]);
  });

  test("runs the engine-differences spec weekly on main in every Firefox and WebKit project", () => {
    expect(projectsRunning("color-blindness-engine-differences.spec.ts", "Weekly on main")).toEqual([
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
    ]);
  });

  test("runs the engine-differences spec in no project on a Developer change", () => {
    expect(projectsRunning("color-blindness-engine-differences.spec.ts")).toEqual([]);
  });

  test("runs the engine-differences spec in no project on a Content change", () => {
    expect(projectsRunning("color-blindness-engine-differences.spec.ts", "Content change")).toEqual([]);
  });
});

describe("browsersFor", () => {
  test("installs every engine's browser for a Developer change", () => {
    expect(browsersFor("Developer change")).toEqual(["chromium", "firefox", "webkit"]);
  });

  test("installs only Chromium for a Content change", () => {
    expect(browsersFor("Content change")).toEqual(["chromium"]);
  });
});
