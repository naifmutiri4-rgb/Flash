// JSON line logger with key-based redaction. Never logs bodies, tokens, codes or phone numbers.
const SENSITIVE = /pass(word)?|secret|token|authorization|cookie|otp|^code$|devcode|csrf|signature|phone|email|api.?key|card/i;
const LEVELS = { silent: 99, error: 40, warn: 30, info: 20, debug: 10 };
export function redact(v, depth = 0) {
  if (v === null || typeof v !== 'object') return v;
  if (depth > 6) return '[deep]';
  if (Array.isArray(v)) return v.slice(0, 50).map((x) => redact(x, depth + 1));
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, SENSITIVE.test(k) && x != null ? '[redacted]' : redact(x, depth + 1)]));
}
export function createLogger(level = 'info', write = (l) => process.stdout.write(`${l}\n`)) {
  const min = LEVELS[level] ?? 20;
  const at = (name) => (msg, data = {}) => { if (LEVELS[name] >= min) write(JSON.stringify({ t: new Date().toISOString(), level: name, msg, ...redact(data) })); };
  return { error: at('error'), warn: at('warn'), info: at('info'), debug: at('debug') };
}
