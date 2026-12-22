/**
 * SMS provider interface: { name, enabled, send({ to: E.164, text, id? }) => Promise<void> } (throw on failure; `status` = the gateway's HTTP status, if any).
 * `id` stays the same when one notification is tried again, and goes out as Idempotency-Key for gateways that support it.
 * console: development only, writes nothing sensitive (the code is returned as devCode by the API).
 * http: any gateway that accepts POST JSON {to, text, sender} with a bearer token (FS_SMS_HTTP_URL / FS_SMS_HTTP_TOKEN).
 * none: disabled. Production without a configured provider therefore cannot log anyone in: it fails closed with 503.
 */
export function createSms(config, { fetchImpl = fetch, log } = {}) {
  if (config.smsProvider === 'console') {
    if (config.production) throw new Error('FS_SMS_PROVIDER=console is not allowed in production');
    return { name: 'console', enabled: true, async send() { log?.info('sms (development, not sent)'); } };
  }
  if (config.smsProvider === 'http') {
    if (!/^https:\/\//.test(config.smsHttpUrl) && config.production) throw new Error('FS_SMS_HTTP_URL must be https in production');
    if (!config.smsHttpUrl) throw new Error('FS_SMS_HTTP_URL is required for FS_SMS_PROVIDER=http');
    return { name: 'http', enabled: true, async send({ to, text, id }) {
      const r = await fetchImpl(config.smsHttpUrl, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
        headers: { 'content-type': 'application/json', authorization: `Bearer ${config.smsHttpToken}`, ...(id ? { 'idempotency-key': id } : {}) }, body: JSON.stringify({ to, text, sender: config.smsSender }) });
      if (!r.ok) throw Object.assign(new Error(`gateway answered ${r.status}`), { status: r.status });
    } };
  }
  if (config.smsProvider !== 'none') throw new Error(`unknown FS_SMS_PROVIDER "${config.smsProvider}"`);
  return { name: 'none', enabled: false, async send() { throw new Error('no SMS provider configured'); } };
}
