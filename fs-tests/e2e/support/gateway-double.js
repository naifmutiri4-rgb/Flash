// Test only, loaded into the server with --import by serve.js: the sandbox gateway, but its refunds fail for the payments a test names.
// The product's own refund path runs unchanged: it calls the provider, the provider throws, and everything after that is the product's doing.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DATA_DIR, ROOT } from './env.js';

const DIR = path.join(DATA_DIR, 'gateway');
const { sandboxProvider } = await import(pathToFileURL(path.join(ROOT, 'fs-server/providers/payments/sandbox.js')));
const real = sandboxProvider.refund;
sandboxProvider.refund = async (request) => {
  const file = path.join(DIR, request.providerRef);
  if (!fs.existsSync(file)) return real.call(sandboxProvider, request);
  const down = fs.readFileSync(file, 'utf8').startsWith('down');
  fs.appendFileSync(`${file}.log`, `${JSON.stringify({ refundId: request.refundId, amount: request.amount, ok: !down })}\n`);
  if (down) throw new Error('gateway answered 503');
  return real.call(sandboxProvider, request);
};
