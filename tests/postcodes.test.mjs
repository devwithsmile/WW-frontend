/* eslint-env node */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { lookupPostcode } from '../src/utils/postcodes.mjs';

test('postcode lookup validates input, shares requests, preserves matches and retries failures', async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url) => {
    requests.push(url);
    return { ok: true, json: async () => JSON.parse(await readFile(new URL(`../public${url}`, import.meta.url), 'utf8')) };
  };
  try {
    assert.equal(await lookupPostcode('123'), null);
    assert.equal(await lookupPostcode('../../'), null);
    assert.equal(await lookupPostcode('000000'), null);
    assert.equal(requests.length, 0);
    const results = await Promise.all([lookupPostcode('110001'), lookupPostcode(110001)]);
    assert.deepEqual(results[0], { name: 'Bengali Market', state: 'Delhi' });
    assert.deepEqual(results[0], results[1]);
    assert.equal(requests.length, 1);
    assert.equal(await lookupPostcode('119999'), null);
    assert.equal(requests.length, 1);
    globalThis.fetch = async () => ({ ok: false });
    await assert.rejects(lookupPostcode('400001'), /unavailable/);
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ '400001': ['Mumbai', 'Maharashtra'] }) });
    assert.deepEqual(await lookupPostcode('400001'), { name: 'Mumbai', state: 'Maharashtra' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
