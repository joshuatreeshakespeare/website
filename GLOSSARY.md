# JTSC Website

The public website of Joshua Tree Shakespeare Company, and the way people change it.

## People

**Editor**:
A board member, marketer or show-runner who changes the site's words and images, and nothing else.
_Avoid_: Content author, user, contributor

**Developer**:
A person who changes how the site is built, laid out or checked.
_Avoid_: Maintainer, engineer, admin

## Changes

**Content change**:
A proposed change that touches only the site's pages: their words, settings and images.
_Avoid_: Content PR, edit

**Developer change**:
A proposed change that touches anything other than the site's pages, even if it also touches pages.
_Avoid_: Code change, technical change

**Visual change**:
A difference in how a page looks between the live New site and a proposed change.
_Avoid_: Pixel diff, regression, screenshot diff

**Intended change**:
A Visual change that a proposed change declares it means to make. A proposed change that declares none promises no Visual change at all.
_Avoid_: Expected diff, allowed change

**Bar**:
The measurable minimum the New site must meet in one area, such as accessibility or performance. Checks fail any change that falls below it.
_Avoid_: Harness, standard, gate, guardrail

**Bars register**:
BARS.md, the list of every Bar that the checks read.

**Fast tier**:
The checks that run on every push to a pull request, draft or not: quick, with no browser.
_Avoid_: Quick checks, PR checks

**Slow tier**:
The checks that run once a pull request is ready for review, again on each push while it isn't a draft, and on every push to main: the site tests and the Visual change report, in parallel.
_Avoid_: Merge checks, full checks, nightly

## Sites

**Old site**:
The site built in GoDaddy's website builder, live at joshuatreeshakespeare.org until the switchover.
_Avoid_: Current site, GoDaddy site, legacy site

**New site**:
The site built from this repo.
_Avoid_: Hugo site, GitHub site, v2

**Preview site**:
A copy of the New site as it stands in main, that people can look at before it reaches the Production site. Search engines are asked not to list it.
_Avoid_: Staging, github.io site, test site

**Change preview**:
A copy of the New site with one proposed change applied, at its own address, removed when the change is merged or closed, after 7 days without an update, or by hand with Remove preview. Rebuild preview brings a removed one back. Search engines are asked not to list it.
_Avoid_: PR preview, preview link, draft site

**Production site**:
The New site that the public visits at the company's own domain.
_Avoid_: Live site, prod, DreamHost site

**Release**:
Putting what the Preview site shows onto the Production site, started by whoever merged. It's done when the Production site's Version stamp matches main.
_Avoid_: Deploy to prod, ship, publish, promote

**Version stamp**:
The short commit id every built page carries, naming the commit it was built from.
_Avoid_: Build number, version, SHA tag

**Test site**:
A build of the New site served locally for the site tests to run against.

**Fixture site**:
The Test site built from stand-in content, which tests the theme.

**Content site**:
The Test site built from the real `content/` folder.
_Avoid_: Real site, real built site

## Measures

**Timing record**:
How long each step of one run of the checks took, and its outcome, whether the run was pre-commit or CI.
_Avoid_: Trace, telemetry, metrics

**Performance-change report**:
Which steps of the checks got faster or slower than in the Baseline, and by how much. It never fails the checks.
_Avoid_: Timing diff, performance regression report

**Baseline**:
The Timing record kept on main that a change's Timing record is compared with. Each comes from a successful run of the checks on main, and a person chooses when to adopt a new one.
_Avoid_: Reference run, main timings

**Lab measure**:
How a page loads in a scripted browser on a throttled phone profile, on the Test site, a Change preview or the Production site.
_Avoid_: Synthetic monitoring, Lighthouse score

**Visitor measure**:
How a page loads in real visitors' browsers, with no identity attached.
_Avoid_: RUM, real user monitoring, analytics

## Growth

**Feature class**:
A kind of thing the New site does beyond serving pages, such as a form that sends data or sign-in. Each one raises the Bars it touches.
_Avoid_: Capability, dynamic feature

**Vendor**:
An outside company whose hosted service or closed tool the New site or its checks depend on, free or not. Open-source code the company runs itself isn't a Vendor.
_Avoid_: Provider, third party, dependency

**Vendor register**:
VENDORS.md, the list of every Vendor that the checks read.

## Audience

**Channel**:
A way people reach the site that the company controls, such as the board email or the supporter newsletter. Visits are counted by Channel, never by person.
_Avoid_: Source, segment, campaign
