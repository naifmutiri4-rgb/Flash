// Theme packages: hostile ones refused, a good one through every step with a second person, and the owner's own one with a confirmation.
import { makeZip, theme } from '../../../fs-guards/tests/helpers.js';
import { test, expect, adminText as a } from '../support/test.js';
import { ADMIN, STAFF, adminLogin, btn, field, dialog, openStore, toast } from '../support/admin.js';
import { staff } from '../support/api.js';

const run = `${Date.now().toString(36).slice(-5)}`;
const pack = (id, over = {}, extra = []) => makeZip([...[...theme(over, { id, name: { ar: id, en: id } })].map(([name, data]) => ({ name, data: Buffer.from(String(data).replaceAll('"nova"', `"${id}"`)) })), ...extra]);
const file = (id, buffer) => ({ name: `${id}.zip`, mimeType: 'application/zip', buffer });
const packages = async (page) => { const sid = await openStore(page, /demo|ديمو/i); await page.goto(`${ADMIN}/s/${sid}/themes?tab=packages`); return sid; };
const upload = (page, f) => page.getByLabel(a('package.choose')).setInputFiles(f);
const item = (page, id) => page.locator('.fs-admin-theme-review__item').filter({ has: page.getByRole('heading', { name: id }) });
const step = async (page, id, to, note) => {
  await btn(item(page, id), `review.do.${to}`).click();
  if (note) await field(dialog(page), 'review.note').fill(note);
  await btn(dialog(page), `review.do.${to}`).click();
  await toast(page, 'review.moved');
};

const HOSTILE = {
  'script file': { 'assets/run.js': 'alert(1)' },
  'page file': { 'assets/x.html': '<script>alert(1)</script>' },
  'script in an image': { 'assets/preview.svg': '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script></svg>' },
  'remote address in the styles': { 'styles.css': '[data-fs-theme="nova"] .fs-hero { background: url(https://evil.example/x.png) }' },
  'import in the styles': { 'styles.css': '@import "https://evil.example/x.css";' },
  'styles for the protected checkout': { 'styles.css': '[data-fs-theme="nova"] .fs-checkout { display: none }' },
};
test('hostile packages are refused with their reasons and never listed', async ({ page, watch }) => {
  watch.allow('POST', /\/themes\/packages$/, 400, 413, 422);
  await adminLogin(page, STAFF.designer);
  await packages(page);
  const failed = page.locator('.fs-admin-app__alert--danger');
  for (const [name, over] of Object.entries(HOSTILE)) {
    await test.step(name, async () => {
      await upload(page, file(name.replace(/ /g, '-'), pack(`bad-${run}`, over)));
      await expect(failed).toContainText(a('package.failed'));
      await expect(page.locator('.fs-admin-guard-log__entry--error').first()).toBeVisible();
      await page.reload(); // the next result cannot be the old one
    });
  }
  // Damaged at the archive level: path traversal and something that is not a zip at all.
  for (const [name, buffer] of [['traversal', pack(`bad-${run}`, {}, [{ name: '../../evil.css', data: 'x' }])], ['garbage', Buffer.from('not a zip')]]) {
    await test.step(name, async () => {
      await upload(page, file(name, buffer));
      await expect(page.locator('.fs-admin-app__alert--danger, .fs-admin-uploader__status--error').first()).toBeVisible();
      await page.reload();
    });
  }
  await expect(item(page, `bad-${run}`)).toHaveCount(0);
});

test('a designer\'s package needs somebody else at every platform step, then only its own store gets it', async ({ page, another }) => {
  const id = `team-${run}`;
  await adminLogin(page, STAFF.designer);
  const sid = await packages(page);
  await upload(page, file(id, pack(id)));
  await expect(page.locator('.fs-admin-app__alert--success')).toContainText(id);
  await btn(item(page, id), 'review.toPreview').click();
  await toast(page, 'review.moved');
  // The uploader cannot approve, whatever the page shows.
  const d = await staff(STAFF.designer);
  const mine = (await d.get(`/api/admin/v1/stores/${sid}/themes/packages`)).json.items.find((p) => p.themeId === id);
  expect((await d.post(`/api/admin/v1/theme-reviews/${mine.id}/transition`, { to: 'approved', note: 'me', confirmSelfApproval: true })).status).toBe(403);
  await page.goto(`${ADMIN}/s/${sid}/themes?tab=market`);
  await expect(page.locator('.fs-admin-theme-customizer__theme').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: id })).toHaveCount(0);

  const owner = await another();
  await adminLogin(owner, STAFF.owner);
  await owner.goto(`${ADMIN}/platform/reviews`);
  await step(owner, id, 'approved', 'Looks right');
  await step(owner, id, 'published');
  await page.reload();
  await expect(page.getByRole('heading', { name: id })).toBeVisible();
  // Not global: the other store does not see it.
  const other = await staff(STAFF.atlas);
  const market = (await other.get(`/api/admin/v1/stores/${other.session.stores[0].id}/themes/market`)).json.items;
  expect(market.some((x) => x.themeId === id)).toBe(false);
  // Withdrawing asks for a reason and takes it off the market.
  await btn(item(owner, id), 'review.do.rolled-back').click();
  await btn(dialog(owner), 'review.do.rolled-back').click();
  await expect(dialog(owner)).toBeVisible();
  await field(dialog(owner), 'review.note').fill('Test over');
  await btn(dialog(owner), 'review.do.rolled-back').click();
  await toast(owner, 'review.moved');
  await page.reload();
  await expect(page.locator('.fs-admin-theme-customizer__theme').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: id })).toHaveCount(0);
});

test('the owner of a private platform approves and publishes their own package, after confirming in writing', async ({ page }) => {
  const id = `own-${run}`;
  await adminLogin(page, STAFF.owner);
  await page.goto(`${ADMIN}/stores/new`);
  const slug = `own-${run}`;
  await field(page, 'stores.name').fill('Owner themes');
  await field(page, 'stores.slug').fill(slug);
  await btn(page, 'stores.createSubmit').click();
  await page.waitForURL(/\/s\/[0-9a-f-]+\/products\/new/);
  const sid = new URL(page.url()).pathname.split('/')[2];
  await page.goto(`${ADMIN}/s/${sid}/themes?tab=packages`);
  await upload(page, file(id, pack(id)));
  await expect(page.locator('.fs-admin-app__alert--success')).toContainText(id);
  await btn(item(page, id), 'review.toPreview').click();
  await toast(page, 'review.moved');

  await page.goto(`${ADMIN}/platform/reviews`);
  for (const to of ['approved', 'published']) {
    await btn(item(page, id), `review.do.${to}`).click();
    const box = dialog(page);
    await btn(box, `review.do.${to}`).click(); // neither ticked nor explained
    await expect(box).toBeVisible();
    await box.getByLabel(a('review.selfCheck')).check();
    await btn(box, `review.do.${to}`).click(); // still not explained
    await expect(box).toBeVisible();
    await field(box, 'review.note').fill(`Checked by the owner: ${to}`);
    await btn(box, `review.do.${to}`).click();
    await expect(page.locator('.fs-admin-modal')).toHaveCount(0);
  }
  await item(page, id).locator('summary').click();
  await expect(item(page, id)).toContainText(a('review.selfApproved'));
  // Without the confirmation the server refuses, so the dialog is not the only guard.
  const o = await staff(STAFF.owner);
  const up = await o.call('POST', `/api/admin/v1/stores/${sid}/themes/packages`, pack(`${id}-b`), { 'content-type': 'application/zip' });
  expect(up.status, up.text).toBe(201);
  await o.post(`/api/admin/v1/theme-reviews/${up.json.id}/transition`, { to: 'preview', note: '' });
  expect((await o.post(`/api/admin/v1/theme-reviews/${up.json.id}/transition`, { to: 'approved', note: 'x' })).status).toBe(403);
  await page.goto(`${ADMIN}/s/${sid}/themes?tab=market`);
  await expect(page.getByRole('heading', { name: id, exact: true })).toBeVisible();
});
