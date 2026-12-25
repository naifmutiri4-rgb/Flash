// Invitations: one link, one person, one role. Nobody is a member before accepting.
import { test, expect, adminText as a } from '../support/test.js';
import { ADMIN, STAFF, adminLogin, confirmPassword, btn, dialog, field, openStore, toast } from '../support/admin.js';
import { sql } from '../support/api.js';

const PASSWORD = 'a-long-enough-password';
const newEmail = (name) => `${name}-${Date.now().toString(36)}@new.test`;
const card = (page) => page.locator('.fs-admin-app__login-box');
const members = async (email, slug) => (await sql('SELECT m.role FROM store_members m JOIN users u ON u.id = m.user_id JOIN stores s ON s.id = m.store_id WHERE u.email = $1 AND s.slug = $2', [email, slug])).map((r) => r.role);

/** The merchant creates the invitation and copies its link, which is shown once. */
async function invite(page, sid, { email, name = 'New Person', role }) {
  await page.goto(`${ADMIN}/s/${sid}/members`);
  await btn(page, 'members.add').click();
  await field(dialog(page), 'auth.email').fill(email);
  await field(dialog(page), 'field.name').fill(name);
  await field(dialog(page), 'members.role').selectOption(role);
  await confirmPassword(page, () => btn(dialog(page), 'members.send').click());
  const code = page.locator('.fs-admin-modal .fs-admin-main__code');
  await expect(code).toContainText('/invite#');
  const link = /https?:\/\/\S+\/invite\S*#[\w%.~-]+/.exec(await code.innerText())[0];
  await btn(page.locator('.fs-admin-modal').last(), 'action.close').click();
  await expect(page.getByRole('row').filter({ hasText: email })).toBeVisible(); // listed as not accepted yet
  return link;
}
async function english(page) {
  const b = page.getByRole('button', { name: 'English', exact: true });
  await expect(card(page)).toBeVisible();
  if (await b.count()) await b.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
}
async function open(page, link) {
  await page.goto(link);
  await english(page);
}
/** Signs in on the login page the invitation or the admin led to. */
async function signIn(page, email, password) {
  await page.waitForURL(/\/login/);
  await page.getByLabel(a('auth.email')).fill(email);
  await page.getByLabel(a('auth.password')).fill(password);
  await btn(page, 'auth.login').click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}
/** First password through the link; ends inside the store. */
async function acceptAsNew(page, link, email, store) {
  await open(page, link);
  await expect(card(page)).toContainText(store);
  await expect(page.getByLabel(a('auth.email'))).toHaveValue(email);
  await field(page, 'invite.password').fill('short');
  await btn(page, 'invite.submit').click();
  await expect(card(page)).toContainText(a('invite.short'));
  await field(page, 'invite.password').fill(PASSWORD);
  await btn(page, 'invite.submit').click();
  await page.waitForURL((u) => !u.pathname.startsWith('/invite'));
  if (/\/login/.test(page.url())) await signIn(page, email, PASSWORD);
  await page.waitForURL(/\/s\//);
}
const quiet = (watch) => watch.allow('GET', /^\/api\/admin\/v1\/session$/, 401); // asked before anyone has signed in

test('a new person sets a password, joins with the given role, and the link works once', async ({ page, another, watch }) => {
  quiet(watch);
  watch.allow('POST', /\/auth\/invite$/, 400, 404, 409, 410);
  const email = newEmail('designer');
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  const link = await invite(page, sid, { email, role: 'designer' });
  expect(await members(email, 'demo')).toEqual([]);

  const guest = await another();
  await acceptAsNew(guest, link, email, 'ديمو');
  expect(await members(email, 'demo')).toEqual(['designer']);
  await expect(guest.locator(`a[href="/s/${sid}/themes"]`).first()).toBeVisible();
  await expect(guest.locator(`a[href="/s/${sid}/orders"]`)).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole('row').filter({ hasText: email })).toHaveCount(1); // a member now, no longer pending
  const late = await another();
  await open(late, link);
  await expect(card(late)).toContainText(a('error.INVITE_INVALID'));
});

test('an existing account signs in, then accepts; another account is told so and can switch', async ({ page, another, watch }) => {
  quiet(watch);
  const email = newEmail('support');
  await adminLogin(page, STAFF.merchant);
  const demo = await openStore(page, /./);
  const person = await another();
  await acceptAsNew(person, await invite(page, demo, { email, role: 'support' }), email, 'ديمو');
  await person.goto('about:blank'); // nothing may still be loading when the session goes
  await person.context().clearCookies();

  const owner = await another();
  await adminLogin(owner, STAFF.atlas);
  const atlas = await openStore(owner, /./);
  const link = await invite(owner, atlas, { email, role: 'designer' });

  // Somebody else is signed in on this device.
  const other = await another();
  await adminLogin(other, STAFF.designer);
  await open(other, link);
  await expect(card(other)).toContainText(a('invite.wrongAccount', { email: STAFF.designer }));
  await expect(btn(other, 'invite.accept')).toHaveCount(0);
  await btn(other, 'invite.switch').click();
  await expect(card(other)).toContainText(a('invite.signIn'));
  expect(await members(STAFF.designer, 'atlas')).toEqual([]);

  // The invited person, signed out: no password can be set through the link, only signing in.
  await open(person, link);
  await expect(card(person)).toContainText(a('invite.signIn'));
  await expect(person.locator('input[type="password"]')).toHaveCount(0);
  await btn(person, 'auth.login').click();
  await signIn(person, email, PASSWORD);
  await expect(card(person)).toContainText('Atlas');
  expect(await members(email, 'atlas')).toEqual([]);
  await btn(person, 'invite.accept').click();
  await person.waitForURL(new RegExp(`/s/${atlas}`));
  expect(await members(email, 'atlas')).toEqual(['designer']);
  expect(await members(email, 'demo')).toEqual(['support']); // the first store is untouched
});

test('a withdrawn invitation stops working', async ({ page, another, watch }) => {
  quiet(watch);
  watch.allow('POST', /\/auth\/invite$/, 400, 404, 409, 410);
  const email = newEmail('gone');
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  const link = await invite(page, sid, { email, role: 'support' });
  await page.getByRole('button', { name: `${a('members.cancel')} — ${email}` }).click();
  await btn(dialog(page), 'action.delete').click();
  await toast(page, 'delete.done');
  await expect(page.getByRole('row').filter({ hasText: email })).toHaveCount(0);
  const guest = await another();
  await open(guest, link);
  await expect(card(guest)).toContainText(a('error.INVITE_INVALID'));
  expect(await members(email, 'demo')).toEqual([]);
});
