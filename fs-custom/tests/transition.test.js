import test from 'node:test';
import assert from 'node:assert/strict';
import { initPageTransition } from '../client/transition.js';

/** A transition the browser gave up on: all three promises are rejected, as in a double submit. */
const aborted = () => ({ ready: Promise.reject(undefined), finished: Promise.reject(undefined), updateCallbackDone: Promise.reject(undefined) });

test('page transition: one the browser drops never becomes a page error, with or without a travelling photo', async (t) => {
  const unhandled = [];
  const note = (reason) => unhandled.push(reason);
  const others = process.listeners('unhandledRejection');
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', note);
  const target = new EventTarget();
  const originals = [globalThis.addEventListener, globalThis.document];
  t.after(() => {
    [globalThis.addEventListener, globalThis.document] = originals;
    process.off('unhandledRejection', note);
    others.forEach((listener) => process.on('unhandledRejection', listener));
  });
  globalThis.addEventListener = target.addEventListener.bind(target);
  globalThis.document = { activeViewTransition: aborted() };
  const stop = initPageTransition(new EventTarget());
  for (const type of ['pageswap', 'pagereveal']) target.dispatchEvent(Object.assign(new Event(type), { viewTransition: aborted() }));
  for (const type of ['pageswap', 'pagereveal']) target.dispatchEvent(new Event(type)); // no transition at all
  await new Promise((done) => { setTimeout(done, 20); });
  stop();
  assert.equal(unhandled.length, 0);
});
