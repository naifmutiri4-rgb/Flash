---
name: full-review
description: Combined design review that runs the review skills together (impeccable critique + impeccable audit + ui-ux-pro-max + web-design-guidelines + 21st-ui-review) on one page and returns ONE merged, de-duplicated report with a single fix list. Use when the user asks for a full/complete review ("مراجعة شاملة", "راجع التصميم والأبعاد والأخطاء", "ادمج المراجعات", "full review"), or wants design, UX, dimensions/responsive, accessibility and bugs checked in one pass.
---

# Full review (combined)

One pass, five lenses, one report. Never run the lenses as five separate reports for the user.

## Inputs
- Target: a local HTML file, a route, or an https URL. If none is given, ask once.
- Mode: Persuade (store, landing), Operate (app, dashboard), Read, Experience. Infer from the page.

## Lenses (run in parallel where possible)

| Lens | Skill / source | What it owns |
|---|---|---|
| A. Design critique | `impeccable` → `reference/critique.md` + `critique-rubric.md` | Nielsen scores, specificity verdict, emotional journey, personas |
| B. Technical audit | `impeccable` → `reference/audit.md` + `scripts/impeccable detect` | Contrast, type sizes, touch targets, overflow, performance, console errors |
| C. UX rules | `ui-ux-pro-max` (its UX guidelines data) | Forms, checkout, navigation, feedback, empty/error states |
| D. Web guidelines | `web-design-guidelines` | Semantics, a11y attributes, focus, inputs, i18n/RTL |
| E. Quick fixes scan | `21st-ui-review` | Obvious visual defects and inconsistencies |

Evidence rules:
- Render with Playwright at 390×844 (iPhone) and 1440×900. Look at the screenshots yourself.
- Measure, don't guess: computed font sizes, contrast ratios, element boxes, horizontal overflow (`scrollWidth > innerWidth`).
- Drive the primary flow end to end (e.g. add to cart → checkout → pay → done) and record each state.
- Detector hits are leads, not findings: confirm each one in the render; drop false positives and say so in Run notes.

## Merge
1. Collect every issue from all lenses.
2. De-duplicate: same element + same root cause = one finding. Keep the strongest evidence and list which lenses agreed.
3. Assign one ID series `F1…Fn`, severity P0–P3 (impeccable definitions), and a concrete fix (selector/line + value).
4. Score: impeccable heuristic total (n/a allowed on Persuade) plus a pass/fail line for Dimensions (390/768/1440), Accessibility (AA), Performance (LCP image, JS errors).

## Report (in the user's language; Arabic → short Saudi dialect)
1. Score table + one-line verdict.
2. What works (2–3).
3. Findings grouped P0 → P3, each: ID · where · problem · fix · (lenses).
4. Dimensions check per viewport.
5. Run notes (false positives dropped, steps skipped).
6. Ask with AskUserQuestion: fix all / P0–P1 only / pick items.

## Fixing (only after the user chooses)
- Read `impeccable/reference/craft-floor.md` before editing.
- Back up the file first. Apply all chosen fixes in one scripted pass, then re-render both viewports and re-run the primary flow.
- Never change prices, product data, or claims without explicit approval. Never recolour official third-party posters or logos.
- Persist the impeccable snapshot (`critique-storage write`) so the next run shows a trend.
