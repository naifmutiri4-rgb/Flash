import crypto from 'node:crypto';
import { safeEqual } from '../../lib/crypto.js';
export const TOLERANCE_S = 300;

export function signWebhook(rawBody, secret, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${crypto.createHmac('sha256', secret).update(`${t}.`).update(rawBody).digest('hex')}`;
}
export function verifySignature(rawBody, header, secret, now = Date.now()) {
  const m = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/.exec(String(header || ''));
  if (!m) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${m[1]}.`).update(rawBody).digest('hex');
  return safeEqual(m[2], expected) && Math.abs(now / 1000 - Number(m[1])) <= TOLERANCE_S;
}
/** Test gateway. Its hosted page is /sandbox-pay/:paymentId, whose server side sends this server a really signed webhook over HTTP. */
export const sandboxProvider = {
  id: 'sandbox', label: { ar: 'دفع تجريبي', en: 'Test payment' }, secretFields: [], publicFields: [],
  // Never in production, whatever the store's own test switch says: anyone could "pay" here and be handed real codes.
  available: ({ config }) => !config.production,
  async createPayment({ paymentId }) { return { providerRef: `sbx_${paymentId}`, redirectUrl: `/sandbox-pay/${paymentId}` }; },
  parseRef(rawBody) { try { const r = JSON.parse(rawBody)?.data?.providerRef; return typeof r === 'string' && r.length < 100 ? r : null; } catch { return null; } },
  verifyWebhook({ rawBody, headers, secrets, now }) {
    if (!verifySignature(rawBody, headers['x-fs-signature'], secrets.webhookSecret, now)) throw new Error('bad signature');
    const e = JSON.parse(rawBody);
    return { eventId: e.id, type: e.type, providerRef: e.data.providerRef, amount: e.data.amount, currency: e.data.currency, orderNumber: e.data.orderNumber };
  },
  async refund({ refundId }) { return { providerRef: `sbx_refund_${refundId}` }; },
};
