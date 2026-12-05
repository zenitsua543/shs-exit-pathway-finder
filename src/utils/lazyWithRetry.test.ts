import assert from 'node:assert/strict';
import test from 'node:test';
import { retryDynamicImport } from './lazyWithRetry';

test('retryDynamicImport resolves immediately when first attempt succeeds', async () => {
  let calls = 0;
  const result = await retryDynamicImport(async () => {
    calls += 1;
    return 'ok';
  });
  assert.equal(result, 'ok');
  assert.equal(calls, 1);
});

test('retryDynamicImport retries transient dynamic import errors and succeeds', async () => {
  let calls = 0;
  const delays: number[] = [];
  const result = await retryDynamicImport(
    async () => {
      calls += 1;
      if (calls < 3) {
        throw new TypeError('Failed to fetch dynamically imported module');
      }
      return 'recovered';
    },
    {
      retries: 2,
      baseDelayMs: 100,
      sleep: async (ms) => {
        delays.push(ms);
      },
    },
  );
  assert.equal(result, 'recovered');
  assert.equal(calls, 3);
  assert.deepEqual(delays, [100, 200]);
});

test('retryDynamicImport rethrows final error after exhausting retries', async () => {
  let calls = 0;
  await assert.rejects(
    () =>
      retryDynamicImport(
        async () => {
          calls += 1;
          throw new TypeError('Network unavailable');
        },
        {
          retries: 1,
          baseDelayMs: 50,
          sleep: async () => {},
        },
      ),
    /Network unavailable/,
  );
  assert.equal(calls, 2);
});
