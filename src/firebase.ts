'use client';

import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  buildFirestoreRestCheckUrl,
  hasValidFirebaseConfig,
  isOfflineFirestoreError,
  isReachableFirestoreRestStatus,
} from './utils/firebaseHelpers';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreClient(): Firestore {
  if (typeof window === 'undefined') {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
  try {
    // Force XHR long-polling so proxy/iframe/mobile networks do not stall 10s on streaming probes
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId,
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreClient();
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function verifyFirestoreConfigViaRest(): Promise<'valid' | 'invalid' | 'network'> {
  if (typeof fetch !== 'function') return 'network';
  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 5000) : null;
    try {
      const response = await fetch(buildFirestoreRestCheckUrl(firebaseConfig), {
        method: 'GET',
        cache: 'no-store',
        signal: controller?.signal,
      });
      if (isReachableFirestoreRestStatus(response.status)) {
        return 'valid';
      }
      if (response.status >= 400 && response.status < 500) {
        return 'invalid';
      }
      return 'network';
    } finally {
      if (timer !== null) {
        window.clearTimeout(timer);
      }
    }
  } catch {
    return 'network';
  }
}

let connectionCheckStarted = false;

async function testConnection() {
  if (!hasValidFirebaseConfig(firebaseConfig)) {
    console.error('Please check your Firebase configuration.');
    return;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  const delays = [0, 1500];
  for (let i = 0; i < delays.length; i += 1) {
    if (delays[i] > 0) {
      await new Promise((resolve) => setTimeout(resolve, delays[i]));
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return;
    } catch (error) {
      if (!isOfflineFirestoreError(error)) {
        return;
      }
      if (i === delays.length - 1) {
        const restState = await verifyFirestoreConfigViaRest();
        if (restState === 'invalid') {
          console.error('Please check your Firebase configuration.');
        }
      }
    }
  }
}

if (typeof window !== 'undefined' && !connectionCheckStarted) {
  connectionCheckStarted = true;
  void testConnection();
}
