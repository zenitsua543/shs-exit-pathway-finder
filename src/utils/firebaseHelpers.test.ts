import test from 'node:test';
import assert from 'node:assert/strict';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  buildFirestoreRestCheckUrl,
  hasValidFirebaseConfig,
  isOfflineFirestoreError,
  isReachableFirestoreRestStatus,
} from './firebaseHelpers';

test('hasValidFirebaseConfig validates real applet config and rejects placeholders', () => {
  assert.equal(hasValidFirebaseConfig(firebaseConfig), true);
  assert.equal(
    hasValidFirebaseConfig({
      projectId: 'remixed-project-id',
      appId: '1:123:web:abc',
      apiKey: 'AIzaTestKey',
      firestoreDatabaseId: 'db-id',
    }),
    false,
  );
  assert.equal(
    hasValidFirebaseConfig({
      projectId: 'sustained-tube-qf900',
      appId: '1:123:web:abc',
      apiKey: 'AIzaTestKey',
      firestoreDatabaseId: '',
    }),
    false,
  );
  assert.equal(hasValidFirebaseConfig(null), false);
});

test('buildFirestoreRestCheckUrl targets named firestoreDatabaseId cleanly', () => {
  const url = buildFirestoreRestCheckUrl(firebaseConfig);
  assert.match(
    url,
    /^https:\/\/firestore\.googleapis\.com\/v1\/projects\/sustained-tube-qf900\/databases\/ai-studio-shsexitpathwayfi-[^/]+\/documents\/test\/connection\?key=AIza/,
  );
});

test('isOfflineFirestoreError identifies Firestore offline and 10s backend timeout errors', () => {
  assert.equal(
    isOfflineFirestoreError(
      new Error('Failed to get document because the client is offline.'),
    ),
    true,
  );
  assert.equal(
    isOfflineFirestoreError(
      new Error('Could not reach Cloud Firestore backend. Backend didn\'t respond within 10 seconds.'),
    ),
    true,
  );
  assert.equal(
    isOfflineFirestoreError(new Error('Missing or insufficient permissions.')),
    false,
  );
  assert.equal(isOfflineFirestoreError('not an error'), false);
});

test('isReachableFirestoreRestStatus treats 200 and 404 as healthy database connectivity', () => {
  assert.equal(isReachableFirestoreRestStatus(200), true);
  assert.equal(isReachableFirestoreRestStatus(404), true);
  assert.equal(isReachableFirestoreRestStatus(403), false);
  assert.equal(isReachableFirestoreRestStatus(400), false);
});
