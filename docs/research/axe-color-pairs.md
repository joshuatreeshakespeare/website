# What axe reports about the colors of each pair it checks

Research for [#132](https://github.com/joshuatreeshakespeare/website/issues/132), under the map [#130](https://github.com/joshuatreeshakespeare/website/issues/130) (Color blindness coverage).

Question: does axe-core 4.14 report the foreground and background colors of each text pair its `color-contrast` rule checks, in passes and incomplete results as well as violations, and the link and text colors its `link-in-text-block` rule compares? What does it leave out, and can those reported colors be re-checked under a simulation without loading the page again?

Sources: axe-core source at tag `v4.14.1` (commit `c3f48c6`), the version `package.json` pins through `@axe-core/playwright` 4.14.1, and its `doc/API.md`; plus one experiment, a throwaway Playwright spec run with `bun run test:site` in Chromium desktop (described at the end, not committed). Source paths below are relative to <https://github.com/dequelabs/axe-core/tree/v4.14.1>.

## Answer in brief

- `color-contrast` reports `fgColor`, `bgColor`, `contrastRatio`, `fontSize`, `fontWeight` and `expectedContrastRatio` on **every passing node** as well as every violation. Incomplete nodes carry the font fields and a `messageKey` naming why, but usually no colors.
- `link-in-text-block` reports the link and surrounding text colors (`nodeColor`, `parentColor`) **only on violations**. Its passes carry no colors (`data: null`), and its incomplete results only a `messageKey`.
- The colors are opaque `#rrggbb` hex strings, already composited (alpha, opacity, the white page backdrop), so they can be re-checked in plain code, with no page, under any color-vision simulation.
- Re-running axe under a simulation does nothing: Chromium's vision-deficiency emulation and a CSS `filter: grayscale(1)` on `html` both left axe's output byte-for-byte identical, because axe reads computed CSS colors, not rendered pixels.
- axe checks only text in elements with their own text nodes. Text over images or gradients and text under a sizeable pseudo-element background go to incomplete without colors; borders, focus outlines, icons, SVG and other non-text graphics (WCAG 1.4.11) aren't checked by any axe rule.

## `color-contrast`

The rule (`lib/rules/color-contrast.json`, tags `wcag2aa`, `wcag143`) runs one check, also named `color-contrast` (`lib/checks/color/color-contrast-evaluate.js`). It sets the check's `data` with `this.data({...})` before it decides the outcome (lines 157–167), so the same fields reach passes, violations and most incomplete results:

| Field                   | Value                                                                   | Example from the run |
| ----------------------- | ----------------------------------------------------------------------- | -------------------- |
| `fgColor`               | text color as `#rrggbb`, or `undefined` when it can't be found          | `"#333333"`          |
| `bgColor`               | background color as `#rrggbb`, or `undefined`                           | `"#ffffff"`          |
| `contrastRatio`         | ratio truncated (rounded down) to two decimals, a number                | `12.63`              |
| `fontSize`              | `"<pt>pt (<px>px)"`, a string                                           | `"12.0pt (16px)"`    |
| `fontWeight`            | `"bold"` (≥ 700 or `bold`) or `"normal"`                                | `"normal"`           |
| `expectedContrastRatio` | `"4.5:1"` for normal text, `"3:1"` for large (≥ 18 pt, or ≥ 14 pt bold) | `"4.5:1"`            |
| `messageKey`            | why it failed or is incomplete, absent or `null` on a plain pass        | `"bgGradient"`       |
| `shadowColor`           | flattened `text-shadow` color, only when a thin shadow takes part       | `"#9a9a9a"`          |
| `colorParse`            | the color string axe couldn't parse, only then                          | —                    |

The check's options set the thresholds (`lib/checks/color/color-contrast.json`): `contrastRatio.normal.expected` 4.5, `large.expected` 3, `largeTextPt` 18, `boldTextPt` 14, `boldValue` 700.

How the colors are worked out:

- `fgColor` comes from `getForegroundColor` (`lib/commons/color/get-foreground-color.js`): `-webkit-text-stroke` if thick enough, then `-webkit-text-fill-color` or `color`, then text shadows seen through translucent text, each flattened onto the next, then blended through every ancestor's `opacity` and finally onto white. In the run, `rgba(0,0,0,0.5)` on white came out as `#808080`.
- `bgColor` comes from `getBackgroundColor` (`lib/commons/color/get-background-color.js`): it walks the elements stacked under the text (by hit-testing, `get-background-stack.js`) and blends their `background-color`s until one is opaque, adds `html`/`body` backgrounds and finally white.
- `toHexString` (`lib/commons/color/color.js`, line 101) writes only red, green and blue, so every reported color is opaque.
- `relatedNodes` is empty on a pass and lists the elements that made up the background on a violation or incomplete result (lines 179, 184).

The rule's `failureSummary` and the check's `message` are templated from the same `data` (`color-contrast.json` `metadata.messages`), for example the fail message names the foreground color, background color, font size and font weight.

### When it goes to incomplete, and what it then reports

`messageKey` values for incomplete results (`color-contrast.json`), and where they come from:

| `messageKey`                                                                    | Cause                                                                                                                                                 | Colors reported?                                           |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `bgImage`                                                                       | an element under the text has a `background-image` (`element-has-image.js`)                                                                           | no; `contrastRatio` is `0`                                 |
| `bgGradient`                                                                    | that `background-image` is a gradient                                                                                                                 | no; `contrastRatio` is `0`                                 |
| `imgNode`                                                                       | an `img`, `canvas`, `object`, `iframe`, `video` or `svg` is under the text                                                                            | no                                                         |
| `bgOverlap`, `elmPartiallyObscured`, `elmPartiallyObscuring`, `outsideViewport` | other elements overlap the text, or it's off screen (`get-background-stack.js`, `filtered-rect-stack.js`)                                             | no                                                         |
| `pseudoContent`                                                                 | a `position: absolute` `::before`/`::after` with a background covers more than 25% of the element or an ancestor (`findPseudoElement`, lines 190–206) | no; only `fontSize`, `fontWeight`, `expectedContrastRatio` |
| `complexTextShadows`                                                            | text shadows axe can't model                                                                                                                          | no                                                         |
| `fgAlpha`                                                                       | foreground transparency it can't resolve                                                                                                              | —                                                          |
| `equalRatio`                                                                    | ratio exactly 1:1                                                                                                                                     | yes                                                        |
| `shortTextContent`                                                              | failing text one character long                                                                                                                       | yes                                                        |
| `emptyValue`                                                                    | empty text field that would fail                                                                                                                      | yes                                                        |
| `nonBmp`                                                                        | text made only of emoji or other non-BMP characters                                                                                                   | no                                                         |
| `colorParse`                                                                    | a color string it can't parse                                                                                                                         | the unparsed string in `colorParse`                        |

So on incomplete results, colors appear only for the last few keys; text over an image, gradient, picture element, overlap or pseudo-element background has no colors at all.

### What `color-contrast` never looks at

From `lib/rules/color-contrast-matches.js` and the evaluate function:

- **Only elements with their own text.** `hasRealTextChildren` (line 182) requires a direct text-node child, and icon ligatures are skipped. Text inserted by CSS `content` on a pseudo-element isn't checked; in the run, `::after { content: " (pseudo text)"; color: #ccc }` (1.6:1 on white) produced no result, and the element only reported its own `#333333` text.
- **Not hidden, disabled or inert controls**, `option` elements, empty `select`s, or `input`s of type `hidden`, `range`, `color`, `checkbox`, `radio` or `image`.
- **One state only.** It reads the computed style at the moment it runs: no `:hover` or `:focus` colors, nothing in a closed drawer or menu.
- **Not CSS filters.** axe reads `filter` only to work out stacking contexts (`lib/commons/dom/create-grid.js`), never to change a color. In the run, red text under `filter: grayscale(1)` still reported `fgColor: "#cc0000"`.
- **No non-text contrast.** No axe 4.14 rule carries the `wcag1411` tag (only `color-contrast`, `color-contrast-enhanced` and `link-in-text-block` are `cat.color`, `doc/rule-descriptions.md`). Borders, focus outlines, form-control edges, icons and SVG aren't checked; in the run, a `#ddd` border, a `#ffe` focus outline and a `#eee` SVG circle on white produced nothing. `color-contrast-enhanced` (AAA, 7:1 and 4.5:1) is the same check with other thresholds and isn't in the tags the site runs.

## `link-in-text-block`

The rule (`lib/rules/link-in-text-block.json`, tags `wcag2a`, `wcag141`) applies to `a[href], [role=link]` with visible text that sits inside a block of mostly ordinary text (`link-in-text-block-matches.js` and `lib/commons/dom/is-in-text-block.js`, which compares the length of link text with surrounding text, so a block that is mostly links doesn't match; in the run, a paragraph with four links in one short sentence was inapplicable until each link got its own longer sentence). It passes if either of two `any` checks passes:

- `link-in-text-block-style` (`link-in-text-block-style-evaluate.js`, `lib/commons/color/element-is-distinct.js`): passes when the link differs from its block in `background-image`, a top or bottom border or an outline, its first font family, `text-decoration`, `font-weight`, `font-style` or `font-size`. Its `data` is always `null` except `messageKey: "pseudoContent"` when it's incomplete.
- `link-in-text-block` (`link-in-text-block-evaluate.js`): compares the link's `getForegroundColor` with its block's, and failing that their background colors, against `requiredContrastRatio` 3 (`link-in-text-block.json`).

What its `data` holds:

| Outcome                                                                                         | `data`                                                                                                               |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| pass (text or background contrast ≥ 3, or same color and same background with `allowSameColor`) | `null`, returned with no `this.data` call (lines 58–60, 71–73, 89–91)                                                |
| fail, text colors too close                                                                     | `messageKey: "fgContrast"`, `contrastRatio`, `requiredContrastRatio`, `nodeColor`, `parentColor`                     |
| fail, same text color, backgrounds too close                                                    | `messageKey: "bgContrast"`, `contrastRatio`, `requiredContrastRatio`, `nodeBackgroundColor`, `parentBackgroundColor` |
| incomplete                                                                                      | `messageKey` only (`bgImage`, `bgGradient`, `imgNode`, `bgOverlap`, `bgContrast`)                                    |

`relatedNodes` always holds the link's block parent, the element whose color it compared against. Note that `contrastRatio` here is a number with no `:1`, unlike `expectedContrastRatio` above.

In the run, a `#0645ad` link with no underline in `#333333` text failed with `nodeColor: "#0645ad"`, `parentColor: "#333333"`, `contrastRatio: 1.48`; an underlined link passed through `link-in-text-block-style` with `data: null`; a link the same color as its text passed through `link-in-text-block` with `data: null`.

### Getting the colors of passing link pairs anyway

Every link with its own text is also a `color-contrast` node, so its `fgColor` is in `color-contrast`'s passes; the block parent named in `link-in-text-block`'s `relatedNodes` is usually a `color-contrast` node too (a paragraph with its own text), with its own `fgColor`. Joining the two by target recovers the link and text colors of passing link pairs. The join fails when the block has no direct text of its own, for example text wrapped wholly in `span`s; `link-in-text-block` uses the block's computed `color` even then.

## Re-checking under a simulation without reloading

- **The reported colors are enough.** Each `fgColor`/`bgColor`/`nodeColor`/`parentColor` is an opaque sRGB hex value already blended with everything behind it, and `getContrast` (`lib/commons/color/get-contrast.js`) is the WCAG formula, `(L1 + 0.05) / (L2 + 0.05)` on relative luminance (`color.js`, `getRelativeLuminance`). A pure function can transform each pair with a color-vision-deficiency matrix and recompute the ratio with no browser at all. axe also exposes its own `Color` and `getContrast` in the page as `axe.commons.color` once injected; in the run, `getContrast` of `#ffffff` and `#c00` gave 5.886…, matching the reported (truncated) 5.88.
- **The reported ratio is truncated**, not rounded, to two decimals (`Math.floor(contrast * 100) / 100`), so a re-check that wants the exact ratio should recompute it from the hex colors rather than reuse `contrastRatio`.
- **Re-running axe under a simulation changes nothing.** In the run, axe's `color-contrast` and `link-in-text-block` results were identical across a plain run, a run with Chromium's `Emulation.setEmulatedVisionDeficiency` set to `deuteranopia` (through a CDP session), and a run with `html { filter: grayscale(1); }` added. axe reads computed style, which neither changes; emulation and filters change only the rendered pixels.
- **What a re-check can't cover** is everything axe gave no colors for: incomplete results over images, gradients, picture elements, overlaps and pseudo-element backgrounds, pseudo-element text, other states, and all non-text graphics. Those would need the CSS itself or rendered pixels.
- The site's existing axe call (`site-tests/accessibility.spec.ts` on the `accessibility` branch) already returns `passes` and `incomplete` alongside `violations` from the one `analyze()` call, and its tags (`wcag2a`, `wcag2aa`, …) include both rules. Nothing it sets limits passes; only the `resultTypes` run option would cut passes down to one node per rule (`doc/API.md`, "resultTypes").

## The experiment

A throwaway spec (deleted, not committed) copied the `accessibility` branch's `AxeBuilder` pattern, ran `color-contrast` and `link-in-text-block` only, and dumped each node's checks, `data` and `relatedNodes` for passes, incomplete and violations:

1. On a synthetic page set with `page.setContent`: plain text, text over a gradient, over a background image, half-transparent text, white text with a thin shadow, text over an absolutely positioned `::before` background, `::after` text, four links (color-only blue, underlined, color-only red, same color as text), a bordered box, a button with a pale focus outline, an SVG circle, red text under `filter: grayscale(1)` and large bold grey text.
2. The same page under Chromium's deuteranopia emulation, then under a grayscale filter on `html`, without reloading.
3. axe's own `getContrast` called in the page.
4. The Fixture site's home page (`unsearchable` Test site).

Results as reported above. On the Fixture home page, all 30 `color-contrast` nodes were passes, each with `fgColor`, `bgColor`, `contrastRatio`, `fontSize`, `fontWeight` and `expectedContrastRatio`, for example `.site-donate` at `#827560` on `#ffffff`, 4.5; nothing was incomplete and `link-in-text-block` was inapplicable there.
