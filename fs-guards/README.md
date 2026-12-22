# FS guards

Automatic checks that keep `FS Core` locked while themes stay free. Anything not registered is treated as core.

| Command | Checks |
|---|---|
| `node fs-guards/check-theme.js <dir\|zip>` | one theme package; exit 0 or 1 |
| `node fs-guards/check-core.js [--quiet]` | registry, source of every `fs-*` area, dependencies, contract, code owners |
| `node fs-guards/check-core.js --diff <base>` | protected paths changed since `<base>`; fails unless `CORE_APPROVED=true` |
| `npm run guard`, `npm run test:guards` | all of the above, and the tests |

Modules: `checkTheme(files, {expectedId})` is synchronous and never throws. `readThemeZip(buffer)` is async, `readThemeDir(dir)` is synchronous; both throw `GuardError` with `code`. `hashFiles`, `checkSvg`, `sniffMime` and `checkUpload` are as in CONTRACT.md section 8. Limits are in `budgets.json`.

## What a theme stylesheet may do

- Every selector starts with exactly `[data-fs-theme="<id>"]`, optionally refined by `[dir]`, `[lang]`, `:dir()` or `:lang()`. Every following part needs a `custom` or `custom-extension` class.
- No tags, ids, `*`, nesting, `!important`, `@layer`, `@import`. At-rules: `@media @supports @container @keyframes @font-face`.
- The root holds variables only: `--fs-custom-*` and `--<id>-*`. `--fs-core-*` can be read, never set.
- Files only through `url("assets/...")` listed in the manifest. No data: URLs.
- Keyframes and font families start with `<id>-`. A font of the theme cannot be used in `--fs-custom-font-*`, because a font can redraw digits.
- Logical properties are an **error**, not a warning, because every theme has to work in rtl and ltr.
- `position` is static, relative or absolute; `z-index` is -1 to 10. Offsets, negative margins, transforms, shadows and sizes have limits, followed through `var()` and `calc()`.
- Prices, loading/empty/error states and focus rings cannot be hidden; text does not belong in `content`.

## Elements that cannot be hidden (`PURCHASE_HIDDEN`)

`purchase.js` holds the list. Protected: every element of `product-card product-layout product-options plan-card plan-comparison button-style wishlist search`, and of the containers around them, `section landing carousel custom-section card` and the wrappers `shadow border hover animation transition background gradient`.

May be hidden: `product-card__{media,badges,type}`, `product-layout__{media,type,rating}`, `product-options__swatch`, `landing__{media,text,note,points}`, `custom-section__media`, `card__text`, `carousel__{controls,button}`, `search__icon`, `section__{facts,fact-link}`, any `::before`/`::after`, `:empty` elements with `display: none`, and every other block (`product-image`, `category-card`, `badge`, `icon`, `hero`, ...).

On a protected element these fail, also through `var()`, `calc()`, `:is()` and keyframes:

- `display: none`, `visibility`, `content-visibility: hidden`, `clip`, `mask`, `content`, `pointer-events: none`, negative `z-index`, transparent text;
- opacity or scale under 0.4, blur over 1px, font under 8px, line-height under 0.75, any width or height (also `max-`) under 16px;
- negative offsets over 64px or 25%, positive over 240px or 60%, negative margins over 96px or 25%, translate over 64px or 60%, text-indent over 32px, rotateX/rotateY over 60deg;
- `clip-path` other than `inset()` up to 64px or a `polygon()` that keeps two thirds of the box;
- an animation that hides in any step but the first, or hides in the first step and is over 2s, paused, reversed, repeated or bound to scrolling.

## Codes

**Package** — `PACKAGE_NOT_FOUND` `PACKAGE_EMPTY` `PACKAGE_TOO_LARGE` `PACKAGE_TOO_MANY_FILES` `FILE_TOO_LARGE` `ZIP_INVALID` (not readable) `ZIP_SLIP` (absolute path or `..`) `ZIP_BAD_NAME` (NUL, backslash, control character, ambiguous name) `ZIP_DUPLICATE_NAME` (same name, also by case or Unicode form) `ZIP_SYMLINK` `ZIP_SPECIAL_FILE` `ZIP_ENCRYPTED` `ZIP_METHOD` `ZIP_BOMB` `ZIP_SIZE_MISMATCH` `ZIP_CORRUPT` `ZIP_NESTED_ARCHIVE`

**Files and manifest** — `FILE_NOT_ALLOWED` `FILE_NOT_LISTED` `MIME_MISMATCH` `FONT_CORRUPT` `TEXT_ENCODING` `BUDGET` `JSON_PARSE` `JSON_COMPLEX` `JSON_VALUE` (markup, script or external address, prototype key) `MANIFEST_MISSING` `MANIFEST` `MANIFEST_UNKNOWN_KEY` `MANIFEST_FILE_MISSING` `ID_MISMATCH` `CONTRACT_RANGE` `COMPONENT` `SCHEMA` `SCHEMA_CSS_VAR`

**Selectors** — `ROOT_SCOPE` `ROOT_ESCAPE` (sibling of the root) `ROOT_DECLARATION` `CORE_CLASS` `ADMIN_CLASS` `UNKNOWN_CLASS` `UNSCOPED_SELECTOR` `TAG_SELECTOR` `EXTERNAL_TAG` `ID_SELECTOR` `UNIVERSAL_SELECTOR` `ATTRIBUTE_SELECTOR` `PSEUDO_FORBIDDEN` `NESTING_FORBIDDEN` `SELECTOR_PARSE`

**CSS** — `CSS_PARSE` `COMMENT_IN_TOKEN` `ESCAPE_FORBIDDEN` `SOURCE_MAP` `AT_RULE` `IMPORTANT` `CORE_TOKEN` `TOKEN_NAME` `TOKEN_VALUE` `VAR_FORBIDDEN` `CONTRAST` `CONTRAST_UNKNOWN` (warning) `POSITION_FORBIDDEN` `Z_INDEX` `OVERLAY` `PROPERTY_FORBIDDEN` `PHYSICAL_PROPERTY` `FUNCTION_FORBIDDEN` `URL_FORBIDDEN` `URL_MISSING` `FONT_FACE` `FONT_NAME` `KEYFRAMES_NAME` `CONTENT_TEXT` `PRICE_TAMPER` `PURCHASE_HIDDEN` `STATE_HIDDEN` `FOCUS_OUTLINE`

**Images** — `IMAGE_EMPTY` `IMAGE_TOO_LARGE` `IMAGE_TYPE` `IMAGE_NAME` `IMAGE_EXT_MISMATCH` `IMAGE_CORRUPT` `IMAGE_TRAILING_DATA` `IMAGE_POLYGLOT` `IMAGE_DIMENSIONS`

**SVG** — `SVG_TOO_LARGE` `SVG_ENCODING` `SVG_PARSE` `SVG_DOCTYPE` `SVG_PI` `SVG_CDATA` `SVG_ELEMENT` `SVG_ATTRIBUTE` `SVG_EVENT_HANDLER` `SVG_EXTERNAL_REF` `SVG_STYLE` `SVG_VALUE` `SVG_TOO_COMPLEX` `SVG_DIMENSIONS`

**Repository** — `REGISTRY` `AREA_MISSING` `CLASS_NOT_IMPLEMENTED` `CLASS_WITHOUT_CSS` (warning) `CUSTOM_USES_CORE` (warning) `CORE_USES_CUSTOM` `CUSTOM_TARGETS_CORE` `ADMIN_ISOLATION` `IMPORT_BOUNDARY` `INLINE_CODE` `EXTERNAL_URL` `THEME_ID` `SECTION_SYNC` `DEPENDENCY` `CONTRACT` `CODEOWNERS` `PROTECTED_PATH`

`INTERNAL` means the checker itself failed; the theme is rejected.

## Protected paths and the `core-approved` label

`protected-paths.json` lists the locked files. In a pull request the job `Protected paths` runs the guard **of the base branch**, so a pull request cannot loosen the check by editing it.

The label alone is a switch, not a review. The owner has to turn these on once, in GitHub → Settings → Branches (or Rules) for `main`:

1. Require a pull request, with at least one approval, **Require review from Code Owners**, and dismissal of stale approvals.
2. Require status checks: `Protected paths`, `Guards and themes`, `Unit tests`, `Server tests (PostgreSQL 16)`, and the three `Browser tests`.
3. No bypass for administrators, no force pushes. Create the label `core-approved`.

GitHub does not let people approve their own pull requests, so an owner who works alone needs a second code owner or has to accept a documented bypass.

## Known limits

- The workflow file is read from the pull request, so a pull request can change the workflow itself. Code owner review of `/.github/` is what prevents that. Without the branch protection above, nothing here blocks a merge.
- CSS checks are static. Combinations inside the limits (offset plus transform plus margin) can still move a block some hundred pixels. The limits are numeric, not a proof about pixels; the visual tests cover the rest.
- Contrast is computed for hex colours only. A price with the same colour as its background, or covered by a neighbouring element inside the limits, is not detected.
- JavaScript of the platform is scanned for class names and imports by pattern, because the dependency list has no JS parser.
- Image checks read the container structure; they do not decode pixels.
