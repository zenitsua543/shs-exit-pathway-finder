export interface FirebaseWebConfigLike {
  projectId?: string;
  appId?: string;
  apiKey?: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
}

const PLACEHOLDER_VALUES = new Set([
  '',
  'remixed-project-id',
  'your-project-id',
  'placeholder',
]);

export function hasValidFirebaseConfig(
  config: FirebaseWebConfigLike | null | undefined,
): boolean {
  if (!config) return false;
  const fields = [
    config.projectId,
    config.appId,
    config.apiKey,
    config.firestoreDatabaseId,
  ];
  return fields.every((value) => {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    return trimmed.length > 0 && !PLACEHOLDER_VALUES.has(trimmed.toLowerCase());
  });
}

export function buildFirestoreRestCheckUrl(
  config: Pick<FirebaseWebConfigLike, 'projectId' | 'firestoreDatabaseId' | 'apiKey'>,
): string {
  const projectId = encodeURIComponent((config.projectId ?? '').trim());
  const databaseId = encodeURIComponent(
    (config.firestoreDatabaseId ?? '(default)').trim(),
  );
  const apiKey = encodeURIComponent((config.apiKey ?? '').trim());
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents/test/connection?key=${apiKey}`;
}

export function isOfflineFirestoreError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes('the client is offline') ||
    msg.includes('could not reach cloud firestore backend')
  );
}

export function isReachableFirestoreRestStatus(status: number): boolean {
  // 200 (doc exists) or 404 (doc missing, DB & security rule reachable) confirm valid config
  return status === 200 || status === 404;
}
