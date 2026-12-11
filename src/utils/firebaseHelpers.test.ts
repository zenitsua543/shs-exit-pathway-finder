import test from 'node:test';
import assert from 'node:assert/strict';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  buildFirestoreRestCheckUrl,
  classifyFeedbackActionError,
  classifyFirebaseAuthError,
  extractFirebaseErrorCode,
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
  const escapedProject = firebaseConfig.projectId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(
    url,
    new RegExp(
      `^https:\\/\\/firestore\\.googleapis\\.com\\/v1\\/projects\\/${escapedProject}\\/databases\\/ai-studio-shsexitpathwayfi-[^/]+\\/documents\\/test\\/connection\\?key=AIza`,
    ),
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

test('extractFirebaseErrorCode detects Firebase Auth codes and wrapped Firestore JSON errors', () => {
  assert.equal(
    extractFirebaseErrorCode({ code: 'auth/unauthorized-domain', message: 'Firebase: Error' }),
    'auth/unauthorized-domain',
  );
  assert.equal(
    extractFirebaseErrorCode(new Error('Firebase: Error (auth/popup-blocked).')),
    'auth/popup-blocked',
  );
  assert.equal(
    extractFirebaseErrorCode(
      new Error(
        JSON.stringify({
          error: '7 PERMISSION_DENIED: Missing or insufficient permissions.',
          operationType: 'create',
          path: 'feedback/fb_1',
        }),
      ),
    ),
    'permission-denied',
  );
});

test('classifyFirebaseAuthError returns clear domain and popup diagnostics', () => {
  const domainMsg = classifyFirebaseAuthError(
    { code: 'auth/unauthorized-domain' },
    'ais-dev-example.run.app',
  );
  assert.match(domainMsg, /ais-dev-example\.run\.app/);
  assert.match(domainMsg, /Authorized Domains/i);

  const popupMsg = classifyFirebaseAuthError({ code: 'auth/popup-blocked' }, 'localhost');
  assert.match(popupMsg, /popup/i);

  const filClosedMsg = classifyFirebaseAuthError(
    { code: 'auth/popup-closed-by-user' },
    'localhost',
    true,
  );
  assert.match(filClosedMsg, /Isinara/);
});

test('classifyFeedbackActionError classifies permission, offline, and moderation errors', () => {
  assert.match(
    classifyFeedbackActionError(
      new Error(JSON.stringify({ error: 'Missing or insufficient permissions.' })),
      'submit',
    ),
    /security rules/i,
  );
  assert.match(
    classifyFeedbackActionError(
      new Error('Failed to get document because the client is offline.'),
      'sync',
    ),
    /firewall|offline/i,
  );
  assert.match(
    classifyFeedbackActionError(new Error('MODERATION_REJECTED'), 'submit'),
    /blocked wording/i,
  );
});

