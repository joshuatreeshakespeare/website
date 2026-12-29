import { expect, test, type Page } from "@playwright/test";
import { controlAndGraphicColorPairs, controlsAndGraphicsOverImagesOrGradients } from "./controls-and-graphics.ts";

async function showStandInPage(page: Page, style: string, body: string): Promise<void> {
  await page.setContent(
    `<!doctype html><html lang="en"><title>Stand-in</title><style>${style}</style>` +
      `<main style="background: #ffebcd">${body}</main></html>`,
  );
}

test("reads a form field's border beside the background outside it", async ({ page }) => {
  await showStandInPage(
    page,
    "input { border: 0; border-bottom: 1px solid rgb(226 226 226); background: white }",
    `<label>Email <input id="email"></label>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({
      selector: "#email",
      part: { border: ["bottom"] },
      pair: { foreground: "#e2e2e2", background: "#ffebcd" },
    }),
  );
});

test("reads an icon drawn in currentColor in the color of its link", async ({ page }) => {
  await showStandInPage(
    page,
    "a { color: rgb(130 117 96) }",
    `<a href="#sign-in" aria-label="Sign in"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">` +
      `<path fill="currentColor" d="M4 4h16v16H4z"/></svg></a>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({ part: "fill", pair: { foreground: "#827560", background: "#ffebcd" } }),
  );
});

test("reads a link's focus outline in the forced focus-visible state", async ({ page }) => {
  await showStandInPage(
    page,
    "a:focus-visible { outline: 2px solid rgb(27 27 27) }",
    `<a href="#more" id="more">More</a>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({
      selector: "#more",
      state: "focus-visible",
      part: "outline",
      pair: { foreground: "#1b1b1b", background: "#ffebcd" },
    }),
  );
});

test("skips the decorative lines on the mail-send button", async ({ page }) => {
  await showStandInPage(
    page,
    ".mail-send button { border: 0 } .mail-send button::before { width: 16px; border-top: 1px solid rgb(226 226 226); content: '' }",
    `<p class="mail-send"><button type="submit">Send</button></p>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs.filter(({ state }) => state === undefined)).toEqual([]);
});

test("reads a shape a pseudo-element draws beside the background of its element", async ({ page }) => {
  await showStandInPage(
    page,
    ".divider::after { display: block; width: 40px; border-top: 2px solid rgb(226 226 226); content: '' }",
    `<p class="divider">Act one</p>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({
      pseudoElement: "::after",
      part: { border: ["top"] },
      pair: { foreground: "#e2e2e2", background: "#ffebcd" },
    }),
  );
});

test("reads a positioned shape beside the background behind it on screen, not its parent's", async ({ page }) => {
  await showStandInPage(
    page,
    ".banner { height: 80px; background: rgb(27 27 27) } .mark { position: absolute; top: 20px; left: 20px }",
    `<div class="banner"></div><p><svg class="mark" viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">` +
      `<rect id="mark" width="24" height="24" fill="rgb(226 226 226)"/></svg></p>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({ selector: "#mark", pair: { foreground: "#e2e2e2", background: "#1b1b1b" } }),
  );
});

test("reads a see-through background composited over the background behind it", async ({ page }) => {
  await showStandInPage(
    page,
    ".panel { background: rgb(0 0 0 / 50%) }",
    `<div class="panel"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">` +
      `<rect id="mark" width="24" height="24" fill="rgb(226 226 226)"/></svg></div>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({ selector: "#mark", pair: { foreground: "#e2e2e2", background: "#807667" } }),
  );
});

test("counts a shape over a gradient as unchecked", async ({ page }) => {
  await showStandInPage(
    page,
    ".panel { background: linear-gradient(rgb(27 27 27), rgb(255 255 255)) }",
    `<div class="panel"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">` +
      `<rect id="mark" width="24" height="24" fill="rgb(226 226 226)"/></svg></div>`,
  );

  const unchecked = await controlsAndGraphicsOverImagesOrGradients(page, "/stand-in/");

  expect(unchecked).toEqual([
    expect.stringMatching(/^\/stand-in\/ #mark fill: drawn over a background image or gradient/),
  ]);
});

test("reads a positioned pseudo-element's shape beside the background behind its own box", async ({ page }) => {
  await showStandInPage(
    page,
    ".banner { height: 80px; background: rgb(27 27 27) } .tag { position: relative; margin: 0 }" +
      " .tag::after { position: absolute; top: -60px; left: 0; width: 20px; height: 20px;" +
      " border: 2px solid rgb(226 226 226); content: '' }",
    `<div class="banner"></div><p class="tag" id="tag">Act one</p>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({
      selector: "#tag",
      pseudoElement: "::after",
      pair: { foreground: "#e2e2e2", background: "#1b1b1b" },
    }),
  );
});

test("reads a background on an element that lets the pointer through", async ({ page }) => {
  await showStandInPage(
    page,
    ".panel { background: rgb(27 27 27); pointer-events: none }",
    `<div class="panel"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">` +
      `<rect id="mark" width="24" height="24" fill="rgb(226 226 226)" style="pointer-events: auto"/></svg></div>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({ selector: "#mark", pair: { foreground: "#e2e2e2", background: "#1b1b1b" } }),
  );
});

test("reads a control's border in the forced hover state", async ({ page }) => {
  await showStandInPage(
    page,
    "button { border: 2px solid rgb(27 27 27) } button:hover { border-color: rgb(254 222 169) }",
    `<button type="button" id="send">Send</button>`,
  );

  const pairs = await controlAndGraphicColorPairs(page, "/stand-in/");

  expect(pairs).toContainEqual(
    expect.objectContaining({
      selector: "#send",
      state: "hover",
      part: { border: ["top", "right", "bottom", "left"] },
      pair: { foreground: "#fedea9", background: "#ffebcd" },
    }),
  );
});
