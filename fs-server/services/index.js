import dnsPromises from 'node:dns/promises';
import { loadConfig } from '../config.js';
import { createDb } from '../db/pool.js';
import { createVault } from '../lib/crypto.js';
import { createLogger } from '../lib/log.js';
import { createSms } from '../providers/sms/index.js';
import { createRateLimiter } from './ratelimit.js';
import { audit, listAudit } from './audit.js';
import { createStoreService } from './store.js';
import { createCatalogService } from './catalog.js';
import { createCartService } from './cart.js';
import { createOrdersService } from './orders.js';
import { createPaymentsService } from './payments.js';
import { createSubscriptionsService } from './subscriptions.js';
import { createAuthService } from './auth.js';
import { createEngagementService } from './engagement.js';
import { createThemesService } from './themes.js';
import { createAdminCatalog } from './admin-catalog.js';
import { createAutomationService } from './automation.js';
import { createNewsletterService } from './newsletter.js';
import { createMessagesService } from './messages.js';
import { createBlogService } from './blog.js';
import { createStoreCodeService } from './store-code.js';
import { createWebhookClient } from '../lib/egress.js';

/** @returns contract section 14 services plus the admin-only ones. Everything external is injectable for tests. */
export function createServices(pool, { config = loadConfig(), log = createLogger(config.logLevel), dns = dnsPromises, sms, clock = () => new Date(), random = Math.random, egress } = {}) {
  const db = createDb(pool), vault = createVault(config.secret);
  const deps = { db, config, log, vault, audit, dns, sms: sms || createSms(config, { log }) };
  Object.assign(deps, { clock, random, egress: egress || createWebhookClient(config, { dns }) });
  deps.limit = createRateLimiter(deps);
  deps.payments = createPaymentsService(deps);
  deps.orders = createOrdersService(deps);
  const themes = createThemesService(deps);
  const services = {
    db, config, log, vault, limit: deps.limit,
    store: createStoreService(deps), catalog: createCatalogService(deps), cart: createCartService(deps), orders: deps.orders, payments: deps.payments,
    subscriptions: createSubscriptionsService(deps), auth: createAuthService(deps), engagement: createEngagementService(deps), themes,
    admin: createAdminCatalog(deps), automation: createAutomationService(deps), newsletter: createNewsletterService(deps), messages: createMessagesService(deps), blog: createBlogService(deps), code: createStoreCodeService(deps), audit: { list: (storeId, query) => listAudit(db, storeId, query) },
  };
  // Fixture-only services for previews; no tenant data can be reached through them.
  let preview;
  services.preview = async () => (preview ??= (await import('../../fs-storefront/preview/fixtures.js')).createPreviewServices(themes));
  return services;
}
