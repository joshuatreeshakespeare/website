# Libraries that simulate color blindness and measure contrast from color values

Research for [#131](https://github.com/joshuatreeshakespeare/website/issues/131), part of the
[Color blindness coverage map (#130)](https://github.com/joshuatreeshakespeare/website/issues/130). Checked on
2026-12-12 against the npm registry, each package's published source (installed into a scratch directory, not this
repo) and each project's GitHub repository.

## Question

Which maintained JavaScript or TypeScript libraries take color values (not screenshots) and both simulate color blindness
(protan, deutan and tritan at degrees of severity, and achromatopsia) and measure WCAG contrast? Which simulation model
does each use, does it support severity, and what are its size, dependencies, license, maintenance and Bun support?

## Short answer

Only **culori** does both in one package: Machado (2009) simulation with a `severity` argument for protan, deutan and
tritan, a grayscale filter that serves for achromatopsia, and a WCAG 2 contrast function. It has no dependencies, is MIT
licensed, is actively maintained and runs under Bun. It has two caveats (severity snaps to 0.1 steps, and it applies
the matrices to gamma-encoded sRGB), covered below. Color.js, chroma.js and colord measure contrast but simulate nothing.
The dedicated simulators (@bjornlu/colorblind, color-blind, @cantoo/color-blindness) either lack severity, are
unmaintained, or carry a share-alike license.

## Comparison

| Library                 | Version (released)  | Simulation model                                                                      | Severity                          | Achromatopsia                          | WCAG contrast function                                | Deps       | Size, tree-shaken min / gzip¹ | License                                 | Last commit          | Runs under Bun² |
| ----------------------- | ------------------- | ------------------------------------------------------------------------------------- | --------------------------------- | -------------------------------------- | ----------------------------------------------------- | ---------- | ----------------------------- | --------------------------------------- | -------------------- | --------------- |
| culori                  | 4.0.2 (2025-06-27)  | Machado 2009, precomputed matrices                                                    | Yes, `[0, 1]`, snaps to 0.1 steps | `filterGrayscale(1, 'lrgb')`           | `wcagContrast(a, b)`                                  | none       | 7.4 KB / 3.2 KB               | MIT                                     | 2026-12-07           | Yes             |
| Color.js (`colorjs.io`) | 0.7.1 (2026-07-24)  | none                                                                                  | n/a                               | n/a                                    | `contrastWCAG21(a, b)`, `color.contrast(b, "WCAG21")` | none       | 12.4 KB / 5.0 KB              | MIT                                     | 2026-12-07           | Yes             |
| chroma.js (`chroma-js`) | 3.3.0 (2026-11-09)  | none                                                                                  | n/a                               | n/a                                    | `chroma.contrast(a, b)`                               | none       | 43.5 KB / 17.1 KB             | BSD-3-Clause AND Apache-2.0             | 2026-11-16           | Yes             |
| colord (a11y plugin)    | 2.14.1 (2026-11-25) | none                                                                                  | n/a                               | n/a                                    | `colord(a).contrast(b)`                               | none       | not measured                  | MIT                                     | 2026-11-25 (release) | not run         |
| @bjornlu/colorblind     | 1.0.3 (2020-10-22)  | LMS single-plane projection (ixora.io, Viénot-style)                                  | No                                | `simulate(rgb, 'achromatopsia')`       | none                                                  | none       | 1.3 KB / 0.7 KB               | MIT                                     | 2020-10-22           | Yes             |
| color-blind             | 0.1.3 (2022-10-13)  | Wickline/HCIRN confusion lines in CIE xyY (Meyer–Greenberg)                           | Fixed "-omaly" blend only         | `achromatopsia(c)`, `achromatomaly(c)` | none                                                  | `onecolor` | not measured                  | CC-BY-SA-4.0 (package.json field empty) | 2022-10-13           | not run         |
| @cantoo/color-blindness | 1.0.5 (2025-07-11)  | Advertised as Brettel 1997; source uses the same confusion-line method as color-blind | Fixed "-omaly" blend only         | `achromatopsia(c)`, `achromatomaly(c)` | none                                                  | none       | 6.9 KB / 2.7 KB               | MIT                                     | 2025-07-11 (2 stars) | Yes             |

¹ Measured with `bun build --minify --target=bun` on an entry that imports only the functions named in the table
(culori and Color.js through their `/fn` entry points). npm's "unpacked size" (culori 1.1 MB, Color.js 15.8 MB) counts
sources, maps and every bundle and says nothing about what ships.
² Bun 1.4.5, imported as ES modules from a TypeScript script. All "Yes" rows produced the outputs below.

No package found implements Brettel–Viénot–Mollon (1997) half-plane projection or Viénot (1999) in linear light with
severity. Newer npm results (`cvd-palette` 0.1.0, `klar-plugin-cvd-machado` 1.0.1) are a few weeks to months old with
four releases each; `klar-plugin-cvd-machado` depends on `colorjs.io` and fixes severity at 0.8. Neither is a general
simulation library.

## culori

- **Functions.** `filterDeficiencyProt(severity = 1)`, `filterDeficiencyDeuter(severity = 1)` and
  `filterDeficiencyTrit(severity = 1)` each return a function from a color to a color
  ([`src/deficiency.js`](https://github.com/Evercoder/culori/blob/main/src/deficiency.js)). The docs: "The `severity`
  parameter is in the interval `[0, 1]`, where `0` corresponds to normal vision and `1` (the default value)
  corresponds to protanopia" ([`docs/api.md`](https://github.com/Evercoder/culori/blob/main/docs/api.md)).
  `wcagContrast(a, b)` and `wcagLuminance(c)` live in
  [`src/wcag.js`](https://github.com/Evercoder/culori/blob/main/src/wcag.js) and use the WCAG 2 formula
  `(L1 + 0.05) / (L2 + 0.05)` with Rec. 709 luminance in linear RGB. Every function accepts any CSS color string or a
  culori color object, so axe's reported colors or values parsed from the CSS go straight in.
- **Model.** The source cites Machado, Oliveira and Fernandes (2009) and uses the precomputed matrices from the
  [authors' page](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html), which publishes 11
  matrices per type at severities 0.0 to 1.0 in steps of 0.1.
- **Caveat 1: severity snaps to the nearest 0.1.** The code is `i = Math.round(tt / 0.1)` and
  `w = Math.round(tt % 0.1)`. The remainder is always under 0.1, so `w` is always 0 and the interpolation branch never
  runs. Verified: severities 0.5, 0.52 and 0.54 all give `#79452a` for `#c0392b`; 0.56 gives `#6f462a` (the 0.6
  matrix). The same code is on `main` today (file last changed 2023-02-24). For a check that tests a handful of fixed
  severities (for example 0.6 and 1.0) this does not matter.
- **Caveat 2: gamma-encoded input.** `deficiency()` converts the color with `converter('rgb')`, gamma-encoded sRGB, not
  `lrgb`. The R `colorspace` package, which culori's comment names as its route to the matrices, applied them to
  gamma-corrected sRGB "up to version 2.0-3" and now defaults to `linear = TRUE`
  ([`simulate_cvd` reference](https://colorspace.r-forge.r-project.org/reference/simulate_cvd.html)). So culori matches
  colorspace's old behavior, not its current default. If linear-light simulation matters, a small adapter can apply the
  same published matrices to `converter('lrgb')` output; culori supplies the conversions.
- **Achromatopsia.** There is no dedicated function. `filterGrayscale(amount = 1, mode = 'rgb')` applies the CSS
  grayscale matrix (Rec. 709 weights) in the given mode ([`src/filter.js`](https://github.com/Evercoder/culori/blob/main/src/filter.js)).
  With `mode = 'lrgb'` it maps a color to a gray of identical WCAG luminance: `#c0392b` becomes `#6a6a6a`, and both have
  contrast 5.438 against white. With the default `'rgb'` mode it gives `#555555`, which is darker.
- **Maintenance.** 1,270 stars, last commit 2026-12-07, latest release 4.0.2 on 2025-06-27. MIT, no dependencies,
  exports `.`, `./fn` (tree-shakable functions), `./css`, `./all`, `./require`.

## Color.js

Contrast only. `src/contrast/` holds `WCAG21.js`, `APCA.js`, `Michelson.js`, `Weber.js`, `Lstar.js` and `deltaPhi.js`;
`contrastWCAG21(color1, color2)` is exported from `colorjs.io/fn`, and `new Color(a).contrast(b, "WCAG21")` is the
object form. It clamps luminance at 0 and is symmetric. A search of `src/` for deficiency or simulation code finds
none, and a search of the repo's issues for color blindness, CVD or protanopia finds no request for it. It offers APCA,
which matters only if the Bars ever adopt WCAG 3 drafts. MIT, no dependencies, 2,335 stars, last commit 2026-12-07,
still pre-1.0.

## chroma.js

Contrast only: `chroma.contrast(a, b)` in [`src/utils/contrast.js`](https://github.com/gka/chroma.js/blob/main/src/utils/contrast.js)
cites WCAG 2.0's contrast-ratio definition; `src/utils/contrastAPCA.js` adds APCA. No simulation code. The largest
bundle here (17 KB gzip for one function, since the default export is not tree-shakable). Dual BSD-3-Clause and
Apache-2.0, no dependencies, actively maintained.

## colord

Contrast only, through the `a11y` plugin: `contrast(color2)` and `isReadable(color2, options)` in
`plugins/a11y.d.ts`. MIT, no dependencies. Mentioned for completeness; it adds nothing culori lacks.

## @bjornlu/colorblind

`simulate(rgb: RGB, deficiency: Deficiency): RGB` with `Deficiency = 'protanopia' | 'deuteranopia' | 'tritanopia' |
'achromatopsia'`, plus `simulateDichromatic` and `simulateMonochromatic` (`dist/index.d.ts`). It follows the
[ixora.io research](https://ixora.io/projects/colorblindness/color-blindness-simulation-research/): RGB to LMS, a
single projection matrix per type, back to RGB. No severity. The README says it "makes no assumption of the color's
gamma, hence gamma correction must be applied or removed manually", and the source divides 0–255 values by 255 with
no linearization, so used as documented it projects gamma-encoded values. Input is `{ r, g, b }` in 0–255 only, output
is rounded to integers. Untouched since 2020-10-22. MIT, no dependencies, 1.3 KB.

## color-blind and @cantoo/color-blindness

Both expose `protanopia`, `protanomaly`, `deuteranopia`, `deuteranomaly`, `tritanopia`, `tritanomaly`, `achromatopsia`
and `achromatomaly`, each taking a CSS color and returning hex. Both use confusion points in CIE chromaticity (protan
x = 0.7465 in @cantoo, u = 0.735 in color-blind's Wickline code) and model "-omaly" as a fixed blend of 1.75 parts
simulated to 1 part original, not a severity scale.

- **color-blind** is a port of Matthew Wickline's HCIRN code. `lib/blind.js` relicenses it as "Creative Commons
  Attribution-ShareAlike 4.0" because HCIRN no longer exists; npm shows no license field. Share-alike is a poor fit for
  a dependency. Depends on `onecolor`. Last commit 2022-10-13.
- **@cantoo/color-blindness** says it implements Brettel, Viénot and Mollon (1997), but its source is the same
  confusion-line approach, not Brettel's two half-plane projections in LMS. MIT, no dependencies, TypeScript types, two
  stars, one burst of releases ending 2025-07-11.

## Probe

Run in a scratch directory with Bun 1.4.5, foreground `#c0392b` on background `#ffffff`:

| Call                                                       | Result                            |
| ---------------------------------------------------------- | --------------------------------- |
| culori `filterDeficiencyProt(1)`                           | `#50472a`                         |
| culori `filterDeficiencyProt(0.5)` / `(0.54)` / `(0.56)`   | `#79452a` / `#79452a` / `#6f462a` |
| culori `filterDeficiencyDeuter(0.6)`                       | `#7f542a`                         |
| culori `filterDeficiencyTrit(1)`                           | `#e52c35`                         |
| culori `filterGrayscale(1)` / `filterGrayscale(1, 'lrgb')` | `#555555` / `#6a6a6a`             |
| culori `wcagContrast`                                      | 5.4384                            |
| Color.js `contrastWCAG21`                                  | 5.4379                            |
| chroma.js `chroma.contrast`                                | 5.4384                            |
| @bjornlu/colorblind `simulate(…, 'protanopia')`            | `{ r: 80, g: 80, b: 42 }`         |
| @cantoo/color-blindness `protanopia`                       | `#756A39`                         |

The three contrast functions agree to three decimals; Color.js differs in the fourth because it derives luminance
through XYZ. The two protanopia models disagree visibly (`#50472a` versus `#756A39`), which is expected across models.

## Observation for the map

Achromatopsia simulated in linear light keeps each color's WCAG luminance, so the contrast ratio of a pair is unchanged
by construction (5.438 before and after above). A contrast check under simulated achromatopsia adds nothing to WCAG
1.4.3 or 1.4.11; what changes under any simulation is whether two colors stay distinguishable, which is a color
difference question rather than a contrast one. That is for the tickets that decide what the check measures.

## Recommendation

Use **culori** (`culori/fn`): one MIT package with no dependencies, about 3 KB gzip for the functions needed, actively
maintained, and the only candidate that covers protan, deutan and tritan with severity, achromatopsia (through
`filterGrayscale(1, 'lrgb')`) and `wcagContrast` from color values. Test at the 0.1 steps it actually honors. If the
gamma-encoded application of the Machado matrices turns out to matter, wrap the published matrices in a small adapter
over culori's `lrgb` conversion rather than switching libraries. Skip the dedicated simulators: no severity, stale, or
share-alike licensed.
