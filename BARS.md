# Bars

Every Bar the New site meets: the measurable minimum in one area that a change must not fall below. Read this first to know what a change must meet. `bun run check:bars` fails when a Bar here names a check that doesn't exist, so the register can't drift from what runs.

## How a Bar is written

Each area is a `##` heading, and each Bar under it a `###` heading with these lines:

- Measure: what is counted or judged.
- Threshold: the level a change must meet.
- Checks: the checks that enforce it, each in backticks. A check is a script in `package.json`, run with `bun run <name>`, or a file in the repo, such as a site test under `site-tests/` that `test:site` runs.
- Runs: when the checks run. One of Every change, Developer change only, Weekly against the Production site, or Weekly on main.

A Bar that may only rise writes `- Ratchet: <the level it has reached>` in place of its Threshold. The level is written down now; the checks don't compare it yet.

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

## Browsers

### Features are Widely available

- Measure: features that aren't Widely available, which every major browser has supported for at least 30 months: CSS features in the stylesheet outside an `@supports` block, JavaScript features in the site's scripts, and HTML features in the templates outside Hugo's `{{ }}`
- Threshold: 0
- Checks: `lint:css`, through the stylelint-plugin-use-baseline rule in `stylelint.config.js`, and `lint`, through the eslint-plugin-baseline-js rule `eslint.config.js` turns on for the scripts in assets/js and the @html-eslint/eslint-plugin use-baseline rule it turns on for the templates in layouts; both are Fast checks, so they also run before each commit
- Runs: Developer change only

### No sideways scroll

- Measure: pages of the Content site wider than the screen, which covers WCAG 1.4.10 Reflow at 320 CSS pixels, in Chromium on a 320 × 568 phone and at desktop
- Threshold: 0
- Checks: `site-tests/sideways-scroll.spec.ts`
- Runs: Every change

### No sideways scroll in the theme

- Measure: pages of the Fixture site wider than the screen, which covers WCAG 1.4.10 Reflow at 320 CSS pixels, in Chromium on 320 × 568 and 390 × 844 phones, a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop, in WebKit on a 320 × 568 phone and at desktop, and in Firefox narrow at 320 and at desktop
- Threshold: 0
- Checks: `site-tests/sideways-scroll.spec.ts`
- Runs: Developer change only

### No sideways scroll in any engine at any screen

- Measure: pages of the Content site and the Fixture site wider than the screen, which covers WCAG 1.4.10 Reflow at 320 CSS pixels, in Chromium and WebKit on 320 × 568 and 390 × 844 phones, in Firefox narrow at 320 and 390, and in all three on a 768 × 1024 tablet in portrait, a 1024 × 768 tablet in landscape and at desktop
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
