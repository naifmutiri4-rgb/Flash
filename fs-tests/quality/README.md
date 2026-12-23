# Quality suite (performance and accessibility)

`npm run test:quality` empties and seeds its own database (`fs_quality`), starts the real server on port 4109, builds fixtures through the APIs, and stops everything at the end.
Environment: `DATABASE_ADMIN_URL`, `DATABASE_APP_URL`, `FS_DB_NAME`, `FS_PORT`, `FS_DATA_DIR`, `FS_QUALITY_WORKERS`, `FS_QUALITY_REPORT` (default `test-results/quality`).

**Shards.** `--shard=n/m` gives shard n its own database (`fs_quality_s<n>`), port (4109 + n - 1), data and report folder, so shards run side by side or on different machines.
`node fs-tests/run-shards.js quality [shards] [playwright arguments]` runs all of them here (default: one shard for two processors) and adds up the results; `e2e` and `visual` work the same way. Every shard runs every check for its share of the pages.
The set-up takes about 20 seconds, so many small shards are affordable: `FS_SHARDS_AT_ONCE=1 node fs-tests/run-shards.js quality 24` runs them one after another with every processor, and `FS_SHARDS=3,7` in front of the same command runs only these two again and adds up the latest report of all 24.

Every number measured ends up in `<report>/measured.json`; the results in `<report>/report.json`.

| File | Question |
|---|---|
| `pages.spec.js` | Every route and state in 9 themes, the key pages in the other 5 (see "Themes"), every admin screen and the platform page in light and dark: images and layout shift, reduced motion, axe WCAG 2.2 AA, contrast on pixels, touch targets, reflow at 320px, zoom 200%, structure |
| `contrast.spec.js` | Contrast on hover and focus; unreadable merchant palette |
| `focus.spec.js` | Visible focus, order, traps, skip link, sticky bars, dialogs |
| `motion.spec.js` | Slider autoplay and pause |
| `images.spec.js` | Layout shift in hard cases, skeletons |
| `scheme.spec.js` | The reader's choice of light or dark wins over the device |
| `budgets.spec.js` | Transfer budgets per theme and page type (`budgets.json`, written by `derive-budgets.js`) and lab timings |
| `semantics.spec.js` | Form errors, live regions, best practices |

## Fixtures

`global-setup.js` adds a `<theme>-qa` store for each theme no seeded store uses (published through the admin API), `poor-qa` (unreadable palette) and `bare-qa` (no products), plus one preview design per theme with every section type.

It also gives the stores articles, two messages, one newsletter subscriber and the reader's unsubscribe link.

## Themes

`lib/themes.js` is the list, and the set-up stops when a theme is installed that it does not name. `FULL` themes (the first eight and `pulse`, the default of a new store) are checked on every page and state in both languages at both widths. `COMPACT` themes (`lapis`, `metal`, `ink`, `souq`, `cloud`) are colours, fonts and corners over the markup of `pulse`: they are checked on `KEY_PAGES`, in Arabic at 390 and in English at 1280. Budgets, theme CSS size, text spacing and the skip link run for all of them.

## Rules that need explaining

- **Contrast**: 4.5:1 for every text, also large text (stricter than WCAG). Two screenshots, with and without text, give the glyph pixels and what is behind them. Disabled controls are exempt. Sticky bars are put back into the flow for the picture.
- **Touch targets**: 44 x 44 at 390px, see the comment in `lib/checks.js`. Links inside a sentence are exempt; a native radio, checkbox or file input is measured with its label.
- **Card links**: a link laid over its card with `::after` passes when hit testing finds a real square (44 px; 24 px for axe) that gives taps to it.
- **axe `target-size`**: axe reports a link that is under a sticky bar at the current scroll position. Such a finding is cleared only if the target has a free 24 x 24 square after scrolling (`lib/axe.js`); the number cleared is recorded per page. No rule is turned off.
- **Focus**: the indicator needs 3:1 against what was there before or against a colour that touches it (WCAG 1.4.11), over at least 75% of width + height of the control. A radio or checkbox is judged with its label, a card link with its card. Focus is judged once scrolling has stopped.
- **Other hosts** are blocked, so an embedded map or video cannot stop a run.
- **Two dialogs** are opened with a button added by the test, because no page offers their trigger: the address dialog and the subscription cancellation. The real handlers run.
- **Budgets**: every storefront page type in every theme at 390, five admin screens at 1280, the platform page at both widths. The page is scrolled to its end, with normal motion, so files that load late count. A new page or theme fails until it has been measured, and `derive-budgets.js` takes it in with the next measurement.
  - Limit = measured + 10%, per kind of file. To measure, on a clean checkout: `npx playwright test -c fs-tests/quality/playwright.config.js budgets.spec.js --repeat-each=3 --grep-invert "lab "`, then `node fs-tests/quality/derive-budgets.js <commit> final <report folder>`. Failures of the measuring run are expected. While `status` is `provisional` one test fails on purpose.
  - Ceilings hold whatever was measured. On slow 4G (1.47 Mbit/s, 184,320 bytes a second) a store page may take 2.5 s for text and fonts and 2.5 s for images; an admin screen 3 s and 1.5 s; the platform page 1 s and 1.5 s before the first paint, then 1.5 s and 2 s. The request ceilings only freeze the state of 01d8ac0 (156 on a store page, 196 in the customizer) and are not a good value.
  - Platform page: `beforePaint` is what was requested before the first contentful paint on slow 4G, `afterPaint` the rest. `afterPaint` is an allowance for lazy animation or 3D (250 KB of script), because nothing was loaded there at 01d8ac0.
- **Lab timings** are reported, not judged: they depend on the machine.

No rule may be excluded and no budget raised to make a run pass.
