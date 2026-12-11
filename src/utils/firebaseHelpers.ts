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

export function extractFirebaseErrorCode(error: unknown): string | null {
  if (!error) return null;

  if (typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string' && code.trim().length > 0) {
      return code.trim();
    }
  }

  const rawMessage = error instanceof Error ? error.message : String(error);

  if (rawMessage.startsWith('{') && rawMessage.includes('"error"')) {
    try {
      const parsed = JSON.parse(rawMessage) as { error?: unknown };
      if (typeof parsed.error === 'string') {
        const nestedCode = extractFirebaseErrorCode(new Error(parsed.error));
        if (nestedCode) return nestedCode;
        const lower = parsed.error.toLowerCase();
        if (lower.includes('permission') || lower.includes('permission_denied')) {
          return 'permission-denied';
        }
      }
    } catch {
      // Ignore JSON parse fallback
    }
  }

  const authOrFirestoreMatch = rawMessage.match(
    /\b((?:auth|firestore|functions|storage)\/[a-z0-9-]+)\b/i,
  );
  if (authOrFirestoreMatch?.[1]) {
    return authOrFirestoreMatch[1].toLowerCase();
  }

  const lower = rawMessage.toLowerCase();
  if (
    lower.includes('permission-denied') ||
    lower.includes('permission_denied') ||
    lower.includes('missing or insufficient permissions')
  ) {
    return 'permission-denied';
  }
  if (
    lower === 'auth_required' ||
    lower === 'email_not_verified' ||
    lower === 'moderation_rejected' ||
    lower === 'feedback_not_found'
  ) {
    return rawMessage.trim();
  }
  if (isOfflineFirestoreError(error) || lower.includes('network-request-failed')) {
    return 'unavailable';
  }

  return null;
}

export function classifyFirebaseAuthError(
  error: unknown,
  hostname = '',
  fil = false,
): string {
  const code = extractFirebaseErrorCode(error);
  const cleanHost = hostname.trim() || 'this domain';

  switch (code) {
    case 'auth/unauthorized-domain':
      return fil
        ? `Hindi naka-allowlist ang "${cleanHost}" sa Firebase Authentication Authorized Domains, kaya naka-block ang Google Sign-In dito.`
        : `Google Sign-In is blocked on "${cleanHost}" because this domain is not listed in Firebase Authentication Authorized Domains.`;
    case 'auth/popup-blocked':
      return fil
        ? 'Hinarang ng browser ang Google Sign-In popup. I-allow ang popups para sa site na ito at i-click muli ang Sign in.'
        : 'Your browser blocked the Google Sign-In popup. Please allow popups for this site and click Sign in again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return fil
        ? 'Isinara ang Google Sign-In window bago matapos. I-click muli ang Sign in with Google.'
        : 'The Google Sign-In popup was closed before completing. Click Sign in with Google to try again.';
    case 'auth/operation-not-allowed':
      return fil
        ? 'Hindi pa naka-enable ang Google Sign-In provider sa Firebase Authentication ng proyektong ito.'
        : 'Google Sign-In is not enabled in Firebase Authentication for this project.';
    case 'auth/network-request-failed':
      return fil
        ? 'May problema sa koneksyon papunta sa Google Sign-In. Pakisuri ang iyong internet o firewall at subukan muli.'
        : 'Network error contacting Google Sign-In. Check your internet connection or firewall and try again.';
    case 'auth/user-disabled':
      return fil
        ? 'Naka-disable ang Google account na ito sa Firebase Authentication.'
        : 'This Google account has been disabled in Firebase Authentication.';
    default:
      return fil
        ? `Hindi nakumpleto ang Google Sign-In${code ? ` (${code})` : ''}. Pakisubukan muli.`
        : `Google Sign-In failed${code ? ` (${code})` : ''}. Please try again.`;
  }
}

export function classifyFeedbackActionError(
  error: unknown,
  action: 'submit' | 'edit' | 'delete' | 'vote' | 'sync',
  fil = false,
): string {
  const code = extractFirebaseErrorCode(error);

  if (code === 'AUTH_REQUIRED') {
    return fil
      ? 'Mag-sign in muna gamit ang iyong Google account.'
      : 'Please sign in with your Google account first.';
  }
  if (code === 'EMAIL_NOT_VERIFIED') {
    return fil
      ? 'Kailangan munang ma-verify ang iyong Google email bago magpatuloy.'
      : 'Your Google account email must be verified before continuing.';
  }
  if (code === 'MODERATION_REJECTED') {
    return fil
      ? 'May nakitang hindi angkop na salita o lumampas sa limit ang mensahe.'
      : 'Your message contains blocked wording or exceeds the character limit.';
  }
  if (code === 'FEEDBACK_NOT_FOUND') {
    return fil
      ? 'Wala na ang review na ito sa database.'
      : 'This review no longer exists in the database.';
  }
  if (code === 'permission-denied') {
    if (action === 'sync') {
      return fil
        ? 'Hinarang ng Firestore security rules ang pagbasa ng mga review.'
        : 'Firestore security rules blocked reading public reviews.';
    }
    if (action === 'submit') {
      return fil
        ? 'Tinanggihan ng Firestore rules ang pag-post. Tiyaking verified ang Google account at walang bawal na salita.'
        : 'Firestore security rules rejected this post. Ensure your Google account is verified and wording is respectful.';
    }
    return fil
      ? 'Hinarang ng Firestore security rules ang pagbabagong ito.'
      : 'This action was blocked by Firestore security rules.';
  }
  if (code === 'unavailable' || isOfflineFirestoreError(error)) {
    return fil
      ? 'Hindi maabot ang Firestore database (maaaring offline o naka-block ng firewall). Pakisubukan muli.'
      : 'Could not reach the Firestore database (offline or blocked by a network firewall). Please try again.';
  }

  switch (action) {
    case 'sync':
      return fil
        ? 'Hindi ma-load ang mga live review ngayon. Pakisubukan muli.'
        : 'Could not load live reviews right now. Please try again.';
    case 'edit':
      return fil
        ? 'Hindi ma-update ang review. Pakisubukan muli.'
        : 'Could not update your review. Please try again.';
    case 'delete':
      return fil
        ? 'Hindi mabura ang review. Pakisubukan muli.'
        : 'Could not delete this review. Please try again.';
    case 'vote':
      return fil
        ? 'Hindi na-save ang boto. Pakisubukan muli.'
        : 'Could not save your vote. Please try again.';
    default:
      return fil
        ? 'Hindi naipadala ang iyong feedback. Pakisubukan muli.'
        : 'Could not publish your feedback. Please try again.';
  }
}

