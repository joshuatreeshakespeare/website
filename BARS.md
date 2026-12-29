# Bars

Every Bar the New site meets: the measurable minimum in one area that a change must not fall below. Read this first to know what a change must meet. `bun run check:bars` fails when a Bar here names a check that doesn't exist, so the register can't drift from what runs.

## How a Bar is written

Each area is a `##` heading, and each Bar under it a `###` heading with these lines:

- Measure: what is counted or judged.
- Threshold: the level a change must meet.
- Checks: the checks that enforce it, each in backticks. A check is a script in `package.json`, run with `bun run <name>`, or a file in the repo, such as a site test under `site-tests/` that `test:site` runs.
- Runs: when the checks run. One of Every change, Developer change only, Weekly against the Production site, or Weekly on main.

A Bar that counts known failures it can't fix yet writes `- Ratchet: <the level>` in place of its Threshold, and may add a note after a comma. Its check reads the level from here and fails when the count is above it, or below it, naming the new level to write, so the level only comes down.

## Accessibility

### No accessibility violations

- Measure: WCAG 2.2 AA violations axe finds on each page of the Content site, in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/accessibility.spec.ts`
- Runs: Every change

### No accessibility violations in the theme

- Measure: WCAG 2.2 AA violations axe finds on each page of the Fixture site, in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop
- Threshold: 0
- Checks: `site-tests/accessibility.spec.ts`
- Runs: Developer change only

### No accessibility violations in any engine at any screen

- Measure: WCAG 2.2 AA violations axe finds on each page of the Content site and the Fixture site, in Chromium and WebKit on 320 × 568 and 390 × 844 phones, in Firefox narrow at 320 and 390, and in all three on a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop
- Threshold: 0
- Checks: `site-tests/accessibility.spec.ts`, `test:full-matrix`
- Runs: Weekly on main

### Tap targets big enough to hit

- Measure: tap targets on each page of the Content site that axe's `target-size` rule finds smaller than 24 × 24 CSS pixels without the spacing WCAG 2.2 allows instead, in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/accessibility.spec.ts`
- Runs: Every change

### Tap targets big enough to hit in the theme

- Measure: tap targets on each page of the Fixture site that axe's `target-size` rule finds smaller than 24 × 24 CSS pixels without the spacing WCAG 2.2 allows instead, in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop
- Threshold: 0
- Checks: `site-tests/accessibility.spec.ts`
- Runs: Developer change only

### Text readable with Color blindness

- Measure: text Color pairs on each page of the Content site, from axe's `color-contrast` passes and violations at rest and with each link and control forced into `:hover`, then `:focus-visible`, that fall below the contrast threshold axe assigned them for Typical color vision or for a color-blind visitor of any Kind (protan, deutan, tritan) at any Severity from 0.1 to 1.0, in Chromium on a 320 × 568 phone and at desktop, counted once for Typical color vision and once for each Kind they fail, in each state at each Screen
- Ratchet: 78, its colors tracked in [#153](https://github.com/joshuatreeshakespeare/website/issues/153)
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Every change

### Text readable with Color blindness in the theme

- Measure: text Color pairs on each page of the Fixture site, from axe's `color-contrast` passes and violations at rest and with each link and control forced into `:hover`, then `:focus-visible`, that fall below the contrast threshold axe assigned them for Typical color vision or for a color-blind visitor of any Kind (protan, deutan, tritan) at any Severity from 0.1 to 1.0, in Chromium on a 320 × 568 phone and at desktop, counted once for Typical color vision and once for each Kind they fail, in each state at each Screen
- Ratchet: 179, failing under deutan only, at rest and in `:hover` and `:focus-visible`: 151 for text in `rgb(130 117 96)` and 28 for text in `rgb(163 146 119)`, both on white, their colors tracked in [#153](https://github.com/joshuatreeshakespeare/website/issues/153)
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Developer change only

### Links stand apart from their text

- Measure: links on each page of the Content site that axe's `link-in-text-block` finds in a block of text and with no non-color cue at rest, whose color falls below 3:1 beside the color of that text, with no rounding, for Typical color vision or for a color-blind visitor of any Kind (protan, deutan, tritan) at any Severity from 0.1 to 1.0, or that gain no non-color cue with the link forced into `:hover`, then `:focus-visible`, in Chromium on a 320 × 568 phone and at desktop, counted once for Typical color vision, once for each Kind they fail and once for each state without a cue, at each Screen
- Ratchet: 0, since axe finds no link of the Content site in a block of text today; how in-text links look waits on [#141](https://github.com/joshuatreeshakespeare/website/issues/141)
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Every change

### Links stand apart from their text in the theme

- Measure: links on each page of the Fixture site that axe's `link-in-text-block` finds in a block of text and with no non-color cue at rest, whose color falls below 3:1 beside the color of that text, with no rounding, for Typical color vision or for a color-blind visitor of any Kind (protan, deutan, tritan) at any Severity from 0.1 to 1.0, or that gain no non-color cue with the link forced into `:hover`, then `:focus-visible`, in Chromium on a 320 × 568 phone and at desktop, counted once for Typical color vision, once for each Kind they fail and once for each state without a cue, at each Screen
- Ratchet: 2, for the link in the square-photo band's text in `:hover` at both Screens, `rgb(130 117 96)` beside the text's `rgb(27 27 27)` with no non-color cue, its colors tracked in [#153](https://github.com/joshuatreeshakespeare/website/issues/153)
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Developer change only

### Controls and graphics stand out

- Measure: Color pairs on each page of the Content site of a control's border, an SVG shape's fill or stroke and a shape a `::before` or `::after` draws with its border, at rest and with each link and control forced into `:hover`, then `:focus-visible`, which also reads its outline, read from computed styles with `currentColor` resolved, beside the background painted behind the element on screen at its center, or at the center of a pseudo-element's own box, its own background included except for its own border or outline, with see-through backgrounds composited over what's behind them and backgrounds on elements with `pointer-events: none` read too, that fall below 3:1, with no rounding, for Typical color vision or for a color-blind visitor of any Kind (protan, deutan, tritan) at any Severity from 0.1 to 1.0, in Chromium on a 320 × 568 phone and at desktop, counted once for Typical color vision and once for each Kind they fail, in each state at each Screen. The decorative shapes on one list in `harness/controls-and-graphics.ts`, the footer triangle and the lines on the mail-send button, aren't counted. One drawn over a background image or gradient is counted by "Unchecked controls and graphics over images or gradients" instead
- Ratchet: 224, failing under Typical color vision and all three Kinds at both Screens: 192 for the underline of each of the 8 mail fields, `rgb(226 226 226)` on white at 1.29:1, at rest, in `:hover` and in `:focus-visible`, tracked in [#154](https://github.com/joshuatreeshakespeare/website/issues/154); and 32 for the border of each of the 4 mail-send buttons in `:hover`, `rgb(254 222 169)` on white at 1.29:1, tracked in [#155](https://github.com/joshuatreeshakespeare/website/issues/155)
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Every change

### Controls and graphics stand out in the theme

- Measure: Color pairs on each page of the Fixture site of a control's border, an SVG shape's fill or stroke and a shape a `::before` or `::after` draws with its border, at rest and with each link and control forced into `:hover`, then `:focus-visible`, which also reads its outline, read from computed styles with `currentColor` resolved, beside the background painted behind the element on screen at its center, or at the center of a pseudo-element's own box, its own background included except for its own border or outline, with see-through backgrounds composited over what's behind them and backgrounds on elements with `pointer-events: none` read too, that fall below 3:1, with no rounding, for Typical color vision or for a color-blind visitor of any Kind (protan, deutan, tritan) at any Severity from 0.1 to 1.0, in Chromium on a 320 × 568 phone and at desktop, counted once for Typical color vision and once for each Kind they fail, in each state at each Screen. The decorative shapes on one list in `harness/controls-and-graphics.ts`, the footer triangle and the lines on the mail-send button, aren't counted. One drawn over a background image or gradient is counted by "Unchecked controls and graphics over images or gradients" instead
- Ratchet: 368, failing under Typical color vision and all three Kinds at both Screens: 312 for the underline of each of the 13 mail fields, `rgb(226 226 226)` on white at 1.29:1, at rest, in `:hover` and in `:focus-visible`, tracked in [#154](https://github.com/joshuatreeshakespeare/website/issues/154); and 56 for the border of each of the 7 mail-send buttons in `:hover`, `rgb(254 222 169)` on white at 1.29:1, tracked in [#155](https://github.com/joshuatreeshakespeare/website/issues/155)
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Developer change only

### Unchecked text over images or gradients

- Measure: text on each page of the Content site that axe's `color-contrast` rule can't check, reporting it as needing review because it sits over a background image or gradient, in Chromium on a 320 × 568 phone and at desktop. Whoever raises the Ratchet reviews the text under DevTools' vision emulation and records what they saw in the pull request
- Ratchet: 0
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Every change

### Unchecked text over images or gradients in the theme

- Measure: text on each page of the Fixture site that axe's `color-contrast` rule can't check, reporting it as needing review because it sits over a background image or gradient, in Chromium on a 320 × 568 phone and at desktop. Whoever raises the Ratchet reviews the text under DevTools' vision emulation and records what they saw in the pull request
- Ratchet: 0
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Developer change only

### Unchecked controls and graphics over images or gradients

- Measure: borders, outlines and shapes on each page of the Content site, read as "Controls and graphics stand out" reads them, drawn over a background image or gradient that shows through to them, which has no single color to measure against, in Chromium on a 320 × 568 phone and at desktop. Whoever raises the Ratchet reviews them under DevTools' vision emulation and records what they saw in the pull request
- Ratchet: 0
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Every change

### Unchecked controls and graphics over images or gradients in the theme

- Measure: borders, outlines and shapes on each page of the Fixture site, read as "Controls and graphics stand out" reads them, drawn over a background image or gradient that shows through to them, which has no single color to measure against, in Chromium on a 320 × 568 phone and at desktop. Whoever raises the Ratchet reviews them under DevTools' vision emulation and records what they saw in the pull request
- Ratchet: 0
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Developer change only

### Unchecked text the CSS inserts

- Measure: `::before` and `::after` elements on each page of the Content site whose `content` puts text on screen, which no color check reads, in Chromium on a 320 × 568 phone and at desktop. Text inserted only in print isn't counted
- Ratchet: 0
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Every change

### Unchecked text the CSS inserts in the theme

- Measure: `::before` and `::after` elements on each page of the Fixture site whose `content` puts text on screen, which no color check reads, in Chromium on a 320 × 568 phone and at desktop. Text inserted only in print isn't counted
- Ratchet: 0
- Checks: `site-tests/ratchets.spec.ts`
- Runs: Developer change only

### Color blindness failures the same in every engine

- Measure: Color pairs on each page of the Content site and the Fixture site that fail in Firefox or WebKit but not in Chromium at the same Screen, with the same viewport and device settings, at every Screen of each engine: text Color pairs from axe's `color-contrast` passes and violations, the borders of controls and the fills and strokes of SVG shapes, read and judged as "Text readable with Color blindness" and "Controls and graphics stand out" read and judge them, at rest. Simulating Color blindness is the same math in every engine, so another engine can only add a failure by computing a color differently. Without Chromium's DevTools Protocol, Firefox and WebKit skip what those Bars read through it: the stylesheet lines of a failure line, forced `:hover` and `:focus-visible` and the focus outlines they show, shapes a `::before` or `::after` draws, whose own box only it finds, and the pictures of a failure. Links in text are skipped too, since their Color pairs are made of the text colors already read. The counts of "Unchecked text over images or gradients", "Unchecked controls and graphics over images or gradients" and "Unchecked text the CSS inserts" don't run in Firefox or WebKit either, so text or a graphic only those engines leave unchecked isn't counted
- Threshold: 0
- Checks: `site-tests/color-blindness-engine-differences.spec.ts`, `test:full-matrix`
- Runs: Weekly on main

### Still for a visitor who prefers reduced motion

- Measure: pages of the Content site that, with `prefers-reduced-motion: reduce` emulated, run an animation or advance a carousel over time, in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/reduced-motion.spec.ts`
- Runs: Every change

### The theme is still for a visitor who prefers reduced motion

- Measure: pages of the Fixture site that, with `prefers-reduced-motion: reduce` emulated, run an animation or advance a carousel over time, in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop
- Threshold: 0
- Checks: `site-tests/reduced-motion.spec.ts`
- Runs: Developer change only

### Usable at 200% zoom

- Measure: pages of the Content site that, at 200% zoom (WCAG 1.4.4 Resize text), hide their main content or are wider than the screen, in Chromium at desktop halved to 640 × 360 with text at 200%
- Threshold: 0
- Checks: `site-tests/zoom.spec.ts`
- Runs: Every change

### The theme is usable at 200% zoom

- Measure: pages of the Fixture site that, at 200% zoom (WCAG 1.4.4 Resize text), hide their main content or are wider than the screen, in Chromium at desktop halved to 640 × 360 with text at 200%
- Threshold: 0
- Checks: `site-tests/zoom.spec.ts`
- Runs: Developer change only

### A skip link to the main content

- Measure: pages of the Content site whose first Tab doesn't show a skip link to the main content (WCAG 2.4.1 Bypass blocks), in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/skip-link.spec.ts`
- Runs: Every change

### A skip link to the main content in the theme

- Measure: pages of the Fixture site whose first Tab doesn't show a skip link to the main content (WCAG 2.4.1 Bypass blocks), and a skip link that doesn't move focus to the main content when pressed, in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop, and without JavaScript in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/skip-link.spec.ts`, `site-tests/no-javascript.spec.ts`
- Runs: Developer change only

### The site menu works by keyboard in the theme

- Measure: ways the site menu fails a keyboard user (WCAG 2.1.1 Keyboard, 2.4.11 Focus not obscured): Enter or Space on its button not opening or closing it, Escape not closing it and returning focus to its button, or Tab or Shift+Tab out of the open drawer not closing it or landing focus on an element something covers, in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop, and Enter not opening or closing it without JavaScript in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/site-menu-keyboard.spec.ts`, `site-tests/no-javascript.spec.ts`
- Runs: Developer change only

### Every link and control reached by keyboard with focus in sight

- Measure: pages of the Content site where Tab, walking from the skip link until focus leaves the page, misses a link or control, leaves reading order, gets stuck, or focuses an element that looks no different focused from unfocused or that is out of view or covered by something else (WCAG 2.1.1 Keyboard, 2.1.2 No keyboard trap, 2.4.3 Focus order, 2.4.7 Focus visible, 2.4.11 Focus not obscured), in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/keyboard-walk.spec.ts`
- Runs: Every change

### Every link and control reached by keyboard with focus in sight in the theme

- Measure: pages of the Fixture site where Tab, walking from the skip link until focus leaves the page, misses a link or control, leaves reading order, gets stuck, or focuses an element that looks no different focused from unfocused or that is out of view or covered by something else (WCAG 2.1.1 Keyboard, 2.1.2 No keyboard trap, 2.4.3 Focus order, 2.4.7 Focus visible, 2.4.11 Focus not obscured), in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop
- Threshold: 0
- Checks: `site-tests/keyboard-walk.spec.ts`
- Runs: Developer change only

### What a screen reader hears changes only where intended

- Measure: accessibility-tree changes, what a screen reader hears of headings, landmarks and names, on pages of the Content site, compared with `main` built in the same run, in Chromium on a 320 × 568 phone and at desktop, on pages the proposed change doesn't declare as Intended changes
- Threshold: 0
- Checks: `report:visual-changes`
- Runs: Every change

### What a screen reader hears in the theme matches its saved snapshot

- Measure: pages of the Fixture site whose accessibility tree differs from the ARIA snapshot saved in the repo, in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/accessibility-tree.spec.ts`
- Runs: Developer change only

## WCAG 2.2 A and AA criteria the Bars cover

Every Level A and AA success criterion of [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (W3C Recommendation, 12 December 2024), with the Bars that cover it and what no check covers, so the gap in the Accessibility Bars is visible. 4.1.1 Parsing is obsolete and removed from WCAG 2.2, so it isn't listed. This area holds no Bars. A Bar named here stands for its theme and any-engine Bars too, and "axe" means its Bar "No accessibility violations", which runs only the rules axe-core tags with the five WCAG 2.2 AA tags; axe leaves out its experimental and deprecated rules even when their tags are named. A change that adds or narrows an accessibility Bar updates this table.

| Criterion                                                  | Level | Covered by                                                                                                                                                                                                                                                                                                                                                                                                         | Not covered, and why                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1.1 Non-text Content                                     | A     | Partly: axe finds images, SVGs and image buttons with no text alternative                                                                                                                                                                                                                                                                                                                                          | Whether the alternative says what the image shows, or a decorative image is marked as one: judging meaning needs a person, and alt text's meaning belongs to initiative 8                                                                                                                                                                   |
| 1.2.1 Audio-only and Video-only (Prerecorded)              | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No page has audio or video today; axe's `audio-caption` rule is deprecated, and whether a transcript matches the media needs a person                                                                                                                                                                                                       |
| 1.2.2 Captions (Prerecorded)                               | A     | Partly: axe finds a video with no captions track                                                                                                                                                                                                                                                                                                                                                                   | Whether the captions are accurate and complete needs a person. No page has video today                                                                                                                                                                                                                                                      |
| 1.2.3 Audio Description or Media Alternative (Prerecorded) | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | Whether a description covers what the video shows needs a person. No page has video today                                                                                                                                                                                                                                                   |
| 1.2.4 Captions (Live)                                      | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No page has live media; live captions can't be judged before they're made                                                                                                                                                                                                                                                                   |
| 1.2.5 Audio Description (Prerecorded)                      | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | Whether a description covers what the video shows needs a person. No page has video today                                                                                                                                                                                                                                                   |
| 1.3.1 Info and Relationships                               | A     | Partly: axe checks lists, tables and ARIA parents and children, and "What a screen reader hears changes only where intended" catches an Accessibility-tree change, to a page's headings, landmarks and names                                                                                                                                                                                                       | Whether text that looks like a heading, list or table is marked up as one: axe's `p-as-heading` and `td-has-header` rules are experimental, and comparing a Content site page's tree with `main`'s, or a Fixture site page's with its saved snapshot, shows an Accessibility-tree change without judging that the tree was right            |
| 1.3.2 Meaningful Sequence                                  | A     | Partly: "Every link and control reached by keyboard with focus in sight" checks focus follows the source order of links and controls                                                                                                                                                                                                                                                                               | Whether the source order of the text reads in a meaningful order, or matches an order the stylesheet shows differently, needs a person                                                                                                                                                                                                      |
| 1.3.3 Sensory Characteristics                              | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | Instructions that rely on shape, size, position or sound are words, and judging them needs a person                                                                                                                                                                                                                                         |
| 1.3.4 Orientation                                          | AA    | Partly: "No sideways scroll" and axe run on a tablet in portrait and in landscape                                                                                                                                                                                                                                                                                                                                  | That nothing locks a page to one orientation: axe's `css-orientation-lock` rule is experimental                                                                                                                                                                                                                                             |
| 1.3.5 Identify Input Purpose                               | AA    | Partly: axe finds an `autocomplete` value that isn't valid                                                                                                                                                                                                                                                                                                                                                         | A field asking for the visitor's own details with no `autocomplete` at all; that needs a person to say what each field asks for                                                                                                                                                                                                             |
| 1.4.1 Use of Color                                         | A     | Partly: axe finds a link in a block of text told apart only by color, and "Links stand apart from their text" checks those links for every Kind and Severity of Color blindness and for a non-color cue on hover and focus                                                                                                                                                                                         | Information other than links that color alone conveys needs a person, and so does a link axe doesn't count as in a block of text, one with as much text as the rest of its block or more, as every link on the Content site has today                                                                                                       |
| 1.4.2 Audio Control                                        | A     | Partly: axe finds an `audio` or `video` element that plays sound on its own without a control                                                                                                                                                                                                                                                                                                                      | Sound from an embed or a script. No page plays sound today                                                                                                                                                                                                                                                                                  |
| 1.4.3 Contrast (Minimum)                                   | AA    | Partly: axe measures text contrast for Typical color vision, "Text readable with Color blindness" re-checks the same text Color pairs for every Kind and Severity of Color blindness and checks them again, for Typical color vision too, with each link and control in hover and focus, and "Unchecked text over images or gradients" and "Unchecked text the CSS inserts" count the text those checks can't read | The contrast of text over an image or a gradient, and of text the CSS inserts, which their Bars count rather than measure                                                                                                                                                                                                                   |
| 1.4.4 Resize Text                                          | AA    | Partly: "Usable at 200% zoom" checks the main content shows and the page isn't wider than the screen, and axe finds a page whose `meta` tag blocks zoom                                                                                                                                                                                                                                                            | Text clipped, overlapping or hidden at 200% outside what those two measures catch needs a person to see                                                                                                                                                                                                                                     |
| 1.4.5 Images of Text                                       | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | Whether an image holds text needs a person; no check reads text in images                                                                                                                                                                                                                                                                   |
| 1.4.10 Reflow                                              | AA    | Partly: "No sideways scroll" checks no page is wider than the 320 phone, 320 CSS pixels across                                                                                                                                                                                                                                                                                                                     | That no content or function is lost at 320 pixels, beyond the main content showing and the other Bars passing there, needs a person to see                                                                                                                                                                                                  |
| 1.4.11 Non-text Contrast                                   | AA    | Partly: "Controls and graphics stand out" checks the borders of controls, icons, shapes the CSS draws and focus outlines reach 3:1 at rest, in hover and in focus, beside the background painted behind them on screen, for Typical color vision and every Kind and Severity of Color blindness, and "Unchecked controls and graphics over images or gradients" counts those over a background image or gradient   | The contrast of a control or graphic over an image or a gradient, which its Bar counts rather than measures                                                                                                                                                                                                                                 |
| 1.4.12 Text Spacing                                        | AA    | Partly: axe finds inline styles that stop a visitor's text spacing from applying                                                                                                                                                                                                                                                                                                                                   | No check applies the larger spacing and looks for lost or overlapping text                                                                                                                                                                                                                                                                  |
| 1.4.13 Content on Hover or Focus                           | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check hovers or focuses each element to find content that appears and test that it can be dismissed, hovered and kept                                                                                                                                                                                                                    |
| 2.1.1 Keyboard                                             | A     | Partly: "Every link and control reached by keyboard with focus in sight" reaches every link and control by Tab, "The site menu works by keyboard in the theme" operates the site menu, "A skip link to the main content" operates the skip link, and axe finds scrolling regions and frames a keyboard can't reach                                                                                                 | That each other control, such as the carousel's buttons or a mail form's button, works once reached by keyboard                                                                                                                                                                                                                             |
| 2.1.2 No Keyboard Trap                                     | A     | Partly: "Every link and control reached by keyboard with focus in sight" fails when Tab gets stuck, and "The site menu works by keyboard in the theme" checks Escape, Tab and Shift+Tab leave the open drawer                                                                                                                                                                                                      | A trap that only Shift+Tab or another key meets outside the site menu: the walk presses Tab forward only                                                                                                                                                                                                                                    |
| 2.1.4 Character Key Shortcuts                              | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check presses single character keys to find a shortcut                                                                                                                                                                                                                                                                                   |
| 2.2.1 Timing Adjustable                                    | A     | Partly: axe finds a page that refreshes or redirects itself on a timer                                                                                                                                                                                                                                                                                                                                             | A time limit a script sets, which needs a person to find                                                                                                                                                                                                                                                                                    |
| 2.2.2 Pause, Stop, Hide                                    | A     | Partly: "Still for a visitor who prefers reduced motion" checks no animation runs and no carousel advances, and axe finds `blink` and `marquee`                                                                                                                                                                                                                                                                    | That a visitor who hasn't asked for reduced motion can pause moving content: `site-tests/carousel.spec.ts` tests the carousel's Pause slideshow button, but no Bar names it. An animation that starts after the page loads, on hover, focus, scroll or a delay: the reduced-motion check reads the running animations once, just after load |
| 2.3.1 Three Flashes or Below Threshold                     | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check measures flashes; it needs frame-by-frame analysis of what the page shows                                                                                                                                                                                                                                                          |
| 2.4.1 Bypass Blocks                                        | A     | Fully: "A skip link to the main content" checks the first Tab shows a skip link that moves focus to the main content, and axe checks each page has a way to bypass its repeated blocks                                                                                                                                                                                                                             |                                                                                                                                                                                                                                                                                                                                             |
| 2.4.2 Page Titled                                          | A     | Partly: axe finds a page with no title                                                                                                                                                                                                                                                                                                                                                                             | Whether the title describes the page's topic or purpose needs a person                                                                                                                                                                                                                                                                      |
| 2.4.3 Focus Order                                          | A     | Partly: "Every link and control reached by keyboard with focus in sight" checks focus follows the source order of links and controls                                                                                                                                                                                                                                                                               | Whether the source order is a meaningful order, and an order the stylesheet shows differently from the source, need a person                                                                                                                                                                                                                |
| 2.4.4 Link Purpose (In Context)                            | A     | Partly: axe finds a link with no name                                                                                                                                                                                                                                                                                                                                                                              | Whether a link's text, with its context, says where it goes needs a person                                                                                                                                                                                                                                                                  |
| 2.4.5 Multiple Ways                                        | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check finds each page by more than one way, such as the site menu and a link from another page                                                                                                                                                                                                                                           |
| 2.4.6 Headings and Labels                                  | AA    | Partly: "What a screen reader hears changes only where intended" catches an Accessibility-tree change to headings and labels                                                                                                                                                                                                                                                                                       | Whether a heading or label describes its topic or purpose needs a person                                                                                                                                                                                                                                                                    |
| 2.4.7 Focus Visible                                        | AA    | Partly: "Every link and control reached by keyboard with focus in sight" checks each element Tab reaches looks different focused from unfocused                                                                                                                                                                                                                                                                    | The site menu drawer's links: the walk reaches only the links and controls visible when the page loads and never opens the drawer                                                                                                                                                                                                           |
| 2.4.11 Focus Not Obscured (Minimum)                        | AA    | Partly: "Every link and control reached by keyboard with focus in sight" checks each focused element is in view and not entirely covered, and "The site menu works by keyboard in the theme" checks Tab out of the open drawer lands on nothing covered                                                                                                                                                            | Focus on the site menu drawer's links: the walk reaches only the links and controls visible when the page loads and never opens the drawer, and the site menu's keyboard Bar checks only where focus lands once it leaves the drawer                                                                                                        |
| 2.5.1 Pointer Gestures                                     | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check finds a function that needs a path or multipoint gesture; that needs a person to read the scripts                                                                                                                                                                                                                                  |
| 2.5.2 Pointer Cancellation                                 | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check presses and releases a pointer to find an action on the down event                                                                                                                                                                                                                                                                 |
| 2.5.3 Label in Name                                        | A     | Partly: axe finds a control whose name doesn't contain its visible text                                                                                                                                                                                                                                                                                                                                            | A control labelled by an image of text or by text outside it                                                                                                                                                                                                                                                                                |
| 2.5.4 Motion Actuation                                     | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check moves the device to find a function that motion runs                                                                                                                                                                                                                                                                               |
| 2.5.7 Dragging Movements                                   | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check finds a function that only dragging runs                                                                                                                                                                                                                                                                                           |
| 2.5.8 Target Size (Minimum)                                | AA    | Partly: "Tap targets big enough to hit" checks axe's `target-size` rule                                                                                                                                                                                                                                                                                                                                            | Targets that overlap or are partly covered, which axe can't measure and reports as needing review, which the check doesn't fail on                                                                                                                                                                                                          |
| 3.1.1 Language of Page                                     | A     | Partly: axe finds a page with no valid `lang`                                                                                                                                                                                                                                                                                                                                                                      | Whether `lang` names the language the page is written in needs a person                                                                                                                                                                                                                                                                     |
| 3.1.2 Language of Parts                                    | AA    | Partly: axe finds a `lang` value that isn't valid                                                                                                                                                                                                                                                                                                                                                                  | A passage in another language with no `lang` needs a person to notice                                                                                                                                                                                                                                                                       |
| 3.2.1 On Focus                                             | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | The keyboard walk focuses every link and control but doesn't check that focusing one changes nothing else                                                                                                                                                                                                                                   |
| 3.2.2 On Input                                             | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check changes each field and looks for an unexpected change of context                                                                                                                                                                                                                                                                   |
| 3.2.3 Consistent Navigation                                | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check compares the banner and site menu across pages                                                                                                                                                                                                                                                                                     |
| 3.2.4 Consistent Identification                            | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | Whether the same function has the same name on every page needs a person                                                                                                                                                                                                                                                                    |
| 3.2.6 Consistent Help                                      | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check compares where contact details appear across pages                                                                                                                                                                                                                                                                                 |
| 3.3.1 Error Identification                                 | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | `site-tests/mail-forms.spec.ts` tests that a mail form with no email asks for one, but no Bar names it, and the wording of an error needs a person                                                                                                                                                                                          |
| 3.3.2 Labels or Instructions                               | A     | Partly: axe finds a field with no label or with several                                                                                                                                                                                                                                                                                                                                                            | Whether the labels and instructions are enough, such as what a required marker means, needs a person                                                                                                                                                                                                                                        |
| 3.3.3 Error Suggestion                                     | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | Whether an error message suggests a fix needs a person                                                                                                                                                                                                                                                                                      |
| 3.3.4 Error Prevention (Legal, Financial, Data)            | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check finds a submission with legal or financial effect and tests that it can be reversed, checked or confirmed                                                                                                                                                                                                                          |
| 3.3.7 Redundant Entry                                      | A     | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check walks a multi-step process to find information asked for twice                                                                                                                                                                                                                                                                     |
| 3.3.8 Accessible Authentication (Minimum)                  | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check signs in to find a cognitive function test                                                                                                                                                                                                                                                                                         |
| 4.1.2 Name, Role, Value                                    | A     | Partly: axe finds controls with no name, ARIA misused and duplicate ARIA ids, and "What a screen reader hears changes only where intended" catches an Accessibility-tree change to names and roles                                                                                                                                                                                                                 | That a control's state, such as the menu button's expanded state, updates as it changes: axe and the accessibility-tree comparisons read each page as it loads                                                                                                                                                                              |
| 4.1.3 Status Messages                                      | AA    | None                                                                                                                                                                                                                                                                                                                                                                                                               | No check finds a status message and tests that it's announced without taking focus                                                                                                                                                                                                                                                          |

## Browsers

### Features are Widely available

- Measure: features that aren't Widely available, which every major browser has supported for at least 30 months: CSS features in the stylesheet outside an `@supports` block, JavaScript features in the site's scripts, and HTML features in the templates outside Hugo's `{{ }}`
- Threshold: 0
- Checks: `lint:css`, through the stylelint-plugin-use-baseline rule in `stylelint.config.js`, and `lint`, through the eslint-plugin-baseline-js rule `eslint.config.js` turns on for the scripts in assets/js and the @html-eslint/eslint-plugin use-baseline rule it turns on for the templates in layouts; both are Fast checks, so they also run before each commit
- Runs: Developer change only

### No sideways scroll

- Measure: pages of the Content site wider than the screen, which covers part of WCAG 1.4.10 Reflow, no sideways scroll at 320 CSS pixels, in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/sideways-scroll.spec.ts`
- Runs: Every change

### No sideways scroll in the theme

- Measure: pages of the Fixture site wider than the screen, which covers part of WCAG 1.4.10 Reflow, no sideways scroll at 320 CSS pixels, in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop
- Threshold: 0
- Checks: `site-tests/sideways-scroll.spec.ts`
- Runs: Developer change only

### No sideways scroll in any engine at any screen

- Measure: pages of the Content site and the Fixture site wider than the screen, which covers part of WCAG 1.4.10 Reflow, no sideways scroll at 320 CSS pixels, in Chromium and WebKit on 320 × 568 and 390 × 844 phones, in Firefox narrow at 320 and 390, and in all three on a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop
- Threshold: 0
- Checks: `site-tests/sideways-scroll.spec.ts`, `test:full-matrix`
- Runs: Weekly on main

## Readable everywhere

### Readable without JavaScript

- Measure: pages of the Content site whose main content doesn't show, in Chromium on a 320 × 568 phone and at desktop with JavaScript off
- Threshold: 0
- Checks: `site-tests/no-javascript.spec.ts`
- Runs: Every change

### The theme works without JavaScript

- Measure: pages of the Fixture site whose main content doesn't show, and failures of the site menu to open, the carousel to show its photos or a mail form to leave the browser its email, in Chromium on a 320 × 568 phone and at desktop with JavaScript off
- Threshold: 0
- Checks: `site-tests/no-javascript.spec.ts`
- Runs: Developer change only

### The theme prints cleanly

- Measure: Fixture site pages in Chromium on an 816 × 1056 Letter page in print that print the site menu, the banner, the carousel's controls or thumbnails or a mail form, that don't print the carousel's photo or the address of a link leaving the site, that print the address of an absolute link to the site itself, or that print an email link's address other than once and bare
- Threshold: 0
- Checks: `site-tests/print.spec.ts`
- Runs: Developer change only

## Valid HTML

### HTML passes html-validate

- Measure: messages from html-validate's recommended rules on each page of the Content site
- Threshold: 0
- Checks: `site-tests/valid-html.spec.ts`
- Runs: Every change

### The theme's HTML passes html-validate

- Measure: messages from html-validate's recommended rules on each page of the Fixture site
- Threshold: 0
- Checks: `site-tests/valid-html.spec.ts`
- Runs: Developer change only

## Privacy

### No requests to other domains

- Measure: requests each page of the Content site makes to another domain
- Threshold: 0
- Checks: `site-tests/other-domains.spec.ts`
- Runs: Every change

### No requests to other domains from the theme

- Measure: requests each page of the Fixture site makes to another domain
- Threshold: 0
- Checks: `site-tests/other-domains.spec.ts`
- Runs: Developer change only

## Vendors

### Every Vendor is registered

- Measure: addresses and Action publishers in the workflows, scripts, harness, site tests, templates, site scripts and `hugo.toml`, and runner image registries in `.actrc`, that no Vendor in VENDORS.md lists
- Threshold: 0
- Checks: `check:vendors`
- Runs: Every change

## Visual changes

### No unintended Visual changes

- Measure: Visual changes on pages the proposed change doesn't declare as Intended changes: a Developer change lists them in its description, and a Content change declares the pages whose files it touches plus any its description lists
- Threshold: 0
- Checks: `report:visual-changes`
- Runs: Every change

## Search engines

### Out of search engines until the switchover

- Measure: pages of the Content site without `noindex`, and a `robots.txt` that doesn't disallow every crawler, while `searchable` in `hugo.toml` is `false`
- Threshold: 0
- Checks: `site-tests/search-engines.spec.ts`
- Runs: Every change

### The theme follows the searchable setting

- Measure: pages of the unsearchable Fixture site without `noindex` and a `robots.txt` of it that doesn't disallow every crawler, and pages of the searchable Fixture site with `noindex` and a `robots.txt` of it that disallows any
- Threshold: 0
- Checks: `site-tests/search-engines.spec.ts`
- Runs: Developer change only

### Change previews stay out of search engines

- Measure: pages of a Change preview of the searchable Fixture site without `noindex`, and a `robots.txt` of it that doesn't disallow every crawler
- Threshold: 0
- Checks: `site-tests/change-preview.spec.ts`
- Runs: Developer change only

## Links

### Internal links and images resolve

- Measure: links and images in the built site that point to no page or file
- Threshold: 0
- Checks: `check:links`
- Runs: Every change

### Change previews keep their links and images

- Measure: links from a Change preview of the Fixture site to its own pages that leave its `/pr-<number>/` address, and images on it that don't load
- Threshold: 0
- Checks: `site-tests/change-preview.spec.ts`
- Runs: Developer change only

## Content

### Front matter is valid

- Measure: missing, mistyped or unknown settings in each page's front matter
- Threshold: 0
- Checks: `check:front-matter`
- Runs: Every change

## Code

### Formatted

- Measure: files Prettier would change
- Threshold: 0
- Checks: `format:check`
- Runs: Developer change only

### Lint

- Measure: ESLint errors, including functions over the complexity limit
- Threshold: 0
- Checks: `lint`
- Runs: Developer change only

### CSS lint

- Measure: Stylelint errors in the stylesheet
- Threshold: 0
- Checks: `lint:css`
- Runs: Developer change only

### Mobile-first stylesheet

The mobile-first rule: the narrow screen gets every capability. A wide screen may add a convenience, but never the only way to do something. The site tests assert what each width shows under it (README, Developing).

- Measure: upper-bound width queries (width <, width <= or max-width) in the stylesheet, whose styles are written for small screens first and widened with width >= queries
- Threshold: 0
- Checks: `lint:css`, through the repo's own Stylelint rules: `harness/no-upper-bound-width-query.ts` rejects width < and width <= in either order, ranges whose upper bound is width, and max-width, and `harness/one-width-breakpoint.ts` rejects any width but the site's one breakpoint in `harness/width-breakpoint.ts`, which the site tests read too
- Runs: Developer change only

### Typecheck

- Measure: errors from strict TypeScript
- Threshold: 0
- Checks: `typecheck`
- Runs: Developer change only

### Unit tests

- Measure: failing unit tests
- Threshold: 0
- Checks: `test:unit`
- Runs: Developer change only
