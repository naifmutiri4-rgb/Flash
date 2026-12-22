/**
 * Payment provider interface. A provider never decides that an order is paid: only a verified webhook does.
 *   id, label:{ar,en}, secretFields:[..], publicFields:[..]
 *   available({config, store}) -> bool
 *   createPayment({ paymentId, orderNumber, amount:{amount,currency}, returnUrl, secrets, publicConfig }) -> { providerRef, redirectUrl }
 *        must pass paymentId as the gateway's idempotency key
 *   parseRef(rawBody) -> providerRef|null        UNTRUSTED, only used to find which store's secret verifies the signature
 *   verifyWebhook({ rawBody, headers, secrets, now }) -> { eventId, type:'payment.paid|payment.failed|payment.refunded', providerRef, amount, currency, orderNumber } or throws
 *   refund({ refundId, providerRef, amount:{amount,currency}, secrets }) -> { providerRef }   refundId is the idempotency key
 */
import { sandboxProvider } from './sandbox.js';
export const providers = new Map([[sandboxProvider.id, sandboxProvider]]);
export const getProvider = (id) => providers.get(id) || null;
