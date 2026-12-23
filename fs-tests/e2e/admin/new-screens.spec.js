// Newsletter, contact messages, blog and ready pages: from the visitor to the admin and back.
import { test, expect, SHOPS, adminText as a } from '../support/test.js';
import { ADMIN, STAFF, adminLogin, btn, dialog, field, loaded, openStore, toast } from '../support/admin.js';
import { sql, staff } from '../support/api.js';
import { origin } from '../support/env.js';
import * as s from '../support/shop.js';

const shop = SHOPS.ar;
const row = (page, text) => page.getByRole('row').filter({ hasText: text });
/** A store nobody else uses, opened by the platform owner like any other. */
async function newStore(name) {
  const slug = `${name}-${Date.now().toString(36)}`;
  const owner = await staff(STAFF.owner);
  const made = await owner.post('/api/admin/v1/stores', { name: `Store ${name}`, slug, baseCurrency: 'SAR', defaultLocale: 'ar', country: 'SA' });
  expect(made.status, made.text).toBe(201);
  return { owner, id: made.json.id, host: slug, origin: origin(slug), prefix: '', locale: 'ar', t: SHOPS.ar.t };
}

test('newsletter: a new store opens in Pulse, takes an address, and the reader leaves with the link', async ({ page, context, another, watch }) => {
  const store = await newStore('news');
  const email = 'Reader@Example.com';
  const kept = async () => (await sql('SELECT email, consent_version, unsubscribed_at IS NULL AS on_list FROM newsletter_subscribers WHERE store_id = $1', [store.id]));
  const visitor = await another();
  await s.visit(visitor, store, '/');
  await expect(visitor.locator('#fs-app')).toHaveAttribute('data-fs-theme', 'pulse');

  const form = visitor.locator('form[data-fs-piece="newsletter"]');
  await expect(form).toContainText(store.t('custom.news.consent'));
  watch.allow('POST', /^\/api\/v1\/newsletter$/, 400);
  await form.locator('[name="email"]').fill('reader@example'); // the browser accepts it, the server does not
  await form.locator('[type="submit"]').click();
  await expect(form.getByRole('status')).toHaveText(store.t('custom.form.error_email'));
  await expect(form.locator('[name="email"]')).toHaveAttribute('aria-invalid', 'true');
  expect(await kept()).toEqual([]);
  for (let i = 0; i < 2; i++) { // twice: the answer is the same and there is one row
    await form.locator('[name="email"]').fill(email);
    await form.locator('[type="submit"]').click();
    await expect(form.getByRole('status')).toHaveText(store.t('custom.news.done'));
    await expect(form.locator('[name="email"]')).toHaveValue('');
  }
  expect(await kept()).toEqual([{ email: 'reader@example.com', consent_version: expect.any(String), on_list: true }]);

  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ADMIN });
  await adminLogin(page, STAFF.owner);
  const list = async () => { await page.goto(`${ADMIN}/s/${store.id}/subscribers`); await loaded(page); };
  await list();
  await expect(row(page, 'reader@example.com')).toContainText(a('status.subscribed'));
  await row(page, 'reader@example.com').getByRole('button', { name: a('action.moreFor', { name: 'reader@example.com' }) }).click();
  await btn(page, 'subscribers.copyLink').click();
  await toast(page, 'state.copied');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain(`${store.host}.localhost`);
  expect(link).not.toContain('reader');

  await visitor.goto(link);
  await s.ready(visitor);
  expect((await kept())[0].on_list, 'opening the link changes nothing: mail scanners open links too').toBe(true);
  await visitor.locator('form.fs-register [type="submit"]').click();
  await visitor.waitForURL(/done=1/);
  await expect(visitor.locator('form.fs-register')).toHaveCount(0);
  expect((await kept())[0].on_list).toBe(false);
  await list();
  await expect(row(page, 'reader@example.com')).toContainText(a('status.unsubscribed'));
});

test('contact form: an error is explained, the message reaches the store as it was written, and it is read and deleted', async ({ page, another, watch }) => {
  const mark = `ref ${Date.now().toString(36)}`;
  const message = `Where is my order? <b>${mark}</b>\nThank you & bye`;
  const visitor = await another();
  await s.visit(visitor, shop, '/contact');
  const form = visitor.locator('form.fs-register');
  await form.locator('[name="name"]').fill(`Sara ${mark}`);
  await form.locator('[name="message"]').fill(message);
  watch.allow('POST', /^\/contact$/, 400);
  await form.locator('[type="submit"]').click(); // neither an email nor a mobile
  await expect(form.locator('[name="email"]')).toHaveAttribute('aria-invalid', 'true');
  await expect(form.locator('[name="message"]')).toHaveValue(message); // nothing typed is lost
  await form.locator('[name="email"]').fill('sara@example.com');
  await form.locator('[type="submit"]').click();
  await visitor.waitForURL(/\/contact\?done=1$/);

  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/messages`);
  await loaded(page);
  const mine = row(page, `Sara ${mark}`);
  await expect(mine).toContainText(a('status.unread'));
  await mine.getByRole('button', { name: `Sara ${mark}`, exact: true }).click();
  await expect(dialog(page)).toContainText(`<b>${mark}</b>`); // text, never markup
  await expect(dialog(page).getByRole('link', { name: a('messages.reply') })).toHaveAttribute('href', /^mailto:sara%40example\.com\?subject=/);
  await page.keyboard.press('Escape');
  await expect(mine).not.toContainText(a('status.unread'));
  await expect(mine).toContainText(a('status.read'));
  await mine.getByRole('button', { name: new RegExp(`^${a('action.delete')} `) }).click();
  await btn(dialog(page), 'action.delete').click();
  await toast(page, 'delete.done');
  await expect(mine).toHaveCount(0);
  expect(await sql('SELECT 1 FROM store_messages WHERE name = $1', [`Sara ${mark}`])).toEqual([]);
});

test('blog: visitors cannot see a draft; publishing it puts it in the list, the menu and at its address', async ({ page, another, watch }) => {
  const mark = Date.now().toString(36);
  const slug = `article-${mark}`;
  const visitor = await another();
  const status = async () => (await visitor.goto(`${shop.origin}/blog/${slug}`)).status();
  watch.allow('GET', new RegExp(`^/blog/${slug}$`), 404);
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/blog`);
  await loaded(page);
  await page.getByRole('link', { name: a('articles.add') }).first().click();
  const title = page.locator('.fs-admin-field').filter({ hasText: a('articles.title') }).first();
  for (const [lang, text] of [['ar', `مقال ${mark}`], ['en', `Article ${mark}`]]) await title.locator(`input[lang="${lang}"]`).fill(text);
  await field(page, 'field.slug').fill(slug);
  await field(page, 'articles.author').fill('Noura');
  await expect(field(page, 'field.status')).toHaveValue('draft'); // nothing goes live by accident
  await btn(page, 'action.save').click();
  await toast(page, 'state.saved');
  await expect(row(page, `Article ${mark}`)).toContainText(a('status.draft'));
  expect(await status()).toBe(404);
  await s.visit(visitor, shop, '/blog');
  await expect(visitor.locator('#fs-main')).not.toContainText(`مقال ${mark}`);

  await row(page, `Article ${mark}`).getByRole('link', { name: `Article ${mark}` }).click();
  await field(page, 'field.status').selectOption('published');
  await btn(page, 'action.save').click();
  await expect(row(page, `Article ${mark}`)).toContainText(a('status.published'));

  await s.visit(visitor, shop, '/');
  await visitor.locator('a[href$="/blog"]').locator('visible=true').first().click();
  await visitor.waitForURL(/\/blog$/);
  await s.ready(visitor);
  await visitor.locator('.fs-card--post').filter({ hasText: `مقال ${mark}` }).getByRole('link').first().click();
  await visitor.waitForURL(new RegExp(`/blog/${slug}$`));
  await expect(visitor.locator('h1')).toHaveText(`مقال ${mark}`);
  await expect(visitor.locator('.fs-section__article')).toContainText('Noura');
  await visitor.goto(`${shop.origin}/en/blog/${slug}`);
  await expect(visitor.locator('h1')).toHaveText(`Article ${mark}`);
});

test('ready page: put in place of the home sections, undone in one step, put again and published', async ({ page, another }) => {
  const store = await newStore('ready');
  const visitor = await another();
  await adminLogin(page, STAFF.owner);
  const base = `/api/admin/v1/stores/${store.id}/themes`;
  const pulse = (await store.owner.get(`${base}/market`)).json.items.find((t) => t.themeId === 'pulse');
  const copy = await store.owner.post(`${base}/copies`, { name: 'Landing', themeId: 'pulse', version: pulse.version });
  expect(copy.status, copy.text).toBe(201);
  await page.goto(`${ADMIN}/s/${store.id}/themes/${copy.json.id}`);
  const sections = () => page.locator('[data-section]').evaluateAll((l) => l.map((n) => n.dataset.section));
  await expect(page.locator('[data-section]').first()).toBeVisible();
  const start = await sections();
  const use = async () => {
    await btn(page, 'sections.pages').click();
    await dialog(page).locator('[data-page="saas-landing"]').click();
    await btn(dialog(page), 'sections.pageReplace').click();
    await expect(page.locator('.fs-admin-modal')).toHaveCount(0);
  };
  await use();
  const placed = await sections();
  expect(placed.length).toBeGreaterThan(3);
  expect(placed).not.toEqual(start); // that the old sections are gone is checked in the published store
  await page.getByRole('button', { name: a('action.undo'), exact: true }).first().click();
  expect(await sections()).toEqual(start);
  await use();
  await expect(page.locator('.fs-admin-theme-customizer__status')).toHaveAttribute('data-state', 'saved');
  await btn(page, 'publish.now').click();
  await btn(dialog(page), 'publish.now').click();
  await toast(page, 'publish.done');

  await s.visit(visitor, store, '/');
  await expect(visitor.locator('h1')).toHaveText('اكتب هنا ماذا تقدّم خدمتك');
  await expect(visitor.locator('#fs-main .fs-hero')).toHaveCount(1);
  await expect(visitor.locator('#fs-main form[data-fs-piece="newsletter"], #fs-main .fs-category-grid')).toHaveCount(0); // the sections it replaced
  await expect(visitor.locator('#fs-main .fs-section--moving')).toHaveCount(0); // names that nobody filled in stay hidden from customers
});
