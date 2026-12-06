import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveListenPort } from '../../server';

test('resolveListenPort uses PORT on direct Cloud Run containers', () => {
  assert.equal(resolveListenPort({ PORT: '8080' }), 8080);
  assert.equal(resolveListenPort({ PORT: '9090' }), 9090);
});

test('resolveListenPort avoids nginx collision when NGINX_PORT and DEFAULT_APP_PORT are present', () => {
  assert.equal(
    resolveListenPort({
      PORT: '8080',
      NGINX_PORT: '8080',
      DEFAULT_APP_PORT: '3000',
    }),
    3000,
  );
});

test('resolveListenPort falls back safely to 3000 on invalid or empty env', () => {
  assert.equal(resolveListenPort({}), 3000);
  assert.equal(resolveListenPort({ PORT: 'invalid' }), 3000);
});
