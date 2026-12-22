# Quality suite (performance and accessibility)

`npm run test:quality` empties and seeds its own database (`fs_quality`), starts the real server on port 4109, builds fixtures through the APIs, and stops everything at the end.
Environment: `DATABASE_ADMIN_URL`, `DATABASE_APP_URL`, `FS_DB_NAME`, `FS_PORT`, `FS_DATA_DIR`, `FS_QUALITY_WORKERS`, `FS_QUALITY_REPORT` (default `test-results/quality`).
Every number measured ends up in `<report>/measured.json`; the results in `<report>/report.json`.

| File | Question |
|---|---|
| `pages.spec.js` | Every route, state and admin screen: axe WCAG 2.2 AA, contrast on pixels, touch targets, reflow at 320px, zoom 200%, structure |
| `contrast.spec.js` | Contrast on hover and focus; unreadable merchant palette |
| `focus.spec.js` | Visible focus, order, traps, skip link, sticky bars, dialogs |
| `motion.spec.js` | `prefers-reduced-motion`, slider autoplay and pause |
| `images.spec.js` | Dimensions, alt, lazy loading, formats, layout shift, skeletons |
| `budgets.spec.js` | Transfer budgets (`budgets.json`) and lab timings |
| `semantics.spec.js` | Form errors, live regions, best practices |

## Fixtures

`global-setup.js` adds the stores `oasis-qa` (the oasis theme, published through the admin API), `poor-qa` (unreadable palette) and `bare-qa` (no products), plus one preview design per theme with every section type.

## Rules that need explaining

- **Contrast**: 4.5:1 for every text, also large text (stricter than WCAG). Two screenshots, with and without text, give the glyph pixels and what is behind them. Disabled controls are exempt. Sticky bars are put back into the flow for the picture.
- **Touch targets**: 44 x 44 at 390px, see the comment in `lib/checks.js`. Links inside a sentence are exempt; a native radio, checkbox or file input is measured with its label.
- **axe `target-size`**: axe reports a link that is under a sticky bar at the current scroll position. Such a finding is cleared only if the target has a free 24 x 24 square after scrolling (`lib/axe.js`); the number cleared is recorded per page. No rule is turned off.
- **Two dialogs** are opened with a button added by the test, because no page offers their trigger: the address dialog and the subscription cancellation. The real handlers run.
- **Lab timings** are reported, not judged: they depend on the machine.

No rule may be excluded and no budget raised to make a run pass.
