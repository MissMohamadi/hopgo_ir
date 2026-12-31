import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { normalizeIranMobile } from '@/src/utils/format';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const FIRESTORE_DOC_ROOT = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;
const FIRESTORE_REST_BASE = `https://firestore.googleapis.com/v1/${FIRESTORE_DOC_ROOT}`;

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

export function isOfflineFirestoreError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const name = error instanceof Error ? error.name : '';
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    code === 'unavailable' ||
    name === 'AbortError' ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('failed to get document because the client is offline') ||
    msg.includes('network-request-failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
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

type FirestorePrimitive = string | boolean | number;

type FirestoreRestValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null };

interface FirestoreRestDocument {
  name?: string;
  fields?: Record<string, FirestoreRestValue>;
}

function encodeFields(values: Record<string, FirestorePrimitive>): Record<string, FirestoreRestValue> {
  const encoded: Record<string, FirestoreRestValue> = {};
  for (const [key, val] of Object.entries(values)) {
    if (typeof val === 'string') {
      encoded[key] = { stringValue: val };
    } else if (typeof val === 'boolean') {
      encoded[key] = { booleanValue: val };
    } else if (Number.isInteger(val)) {
      encoded[key] = { integerValue: String(val) };
    } else {
      encoded[key] = { doubleValue: val };
    }
  }
  return encoded;
}

function decodeFields(fields?: Record<string, FirestoreRestValue>): Record<string, unknown> {
  if (!fields) return {};
  const decoded: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(fields)) {
    if ('stringValue' in val) decoded[key] = val.stringValue;
    else if ('booleanValue' in val) decoded[key] = val.booleanValue;
    else if ('integerValue' in val) decoded[key] = Number(val.integerValue);
    else if ('doubleValue' in val) decoded[key] = val.doubleValue;
    else if ('timestampValue' in val) decoded[key] = val.timestampValue;
    else if ('nullValue' in val) decoded[key] = null;
  }
  return decoded;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 10000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function parseFirestoreErrorMessage(res: Response): Promise<string> {
  try {
    const json = (await res.json()) as { error?: { message?: string; status?: string } };
    if (json.error?.message) return json.error.message;
  } catch {
    // Fallback to HTTP status text
  }
  return `HTTP ${res.status}`;
}

export async function fsGetDocument(
  path: string,
  idToken?: string
): Promise<{ exists: boolean; data: Record<string, unknown> | null }> {
  const headers: Record<string, string> = {};
  if (idToken) headers.Authorization = `Bearer ${idToken}`;
  const res = await fetchWithTimeout(
    `${FIRESTORE_REST_BASE}/${path}?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
    { method: 'GET', headers }
  );
  if (res.status === 404) {
    return { exists: false, data: null };
  }
  if (!res.ok) {
    throw new Error(await parseFirestoreErrorMessage(res));
  }
  const docJson = (await res.json()) as FirestoreRestDocument;
  return { exists: true, data: decodeFields(docJson.fields) };
}

export async function fsCreateDocument(
  path: string,
  values: Record<string, FirestorePrimitive>,
  serverTimestampFields: string[],
  idToken: string
): Promise<void> {
  const body = {
    writes: [
      {
        update: {
          name: `${FIRESTORE_DOC_ROOT}/${path}`,
          fields: encodeFields(values),
        },
        updateTransforms: serverTimestampFields.map((fieldPath) => ({
          fieldPath,
          setToServerValue: 'REQUEST_TIME',
        })),
        currentDocument: { exists: false },
      },
    ],
  };
  const res = await fetchWithTimeout(
    `${FIRESTORE_REST_BASE}:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    throw new Error(await parseFirestoreErrorMessage(res));
  }
}

export async function fsPatchDocument(
  path: string,
  values: Record<string, FirestorePrimitive>,
  serverTimestampFields: string[],
  idToken: string
): Promise<void> {
  const fieldPaths = Object.keys(values);
  const body = {
    writes: [
      {
        update: {
          name: `${FIRESTORE_DOC_ROOT}/${path}`,
          fields: encodeFields(values),
        },
        updateMask: { fieldPaths },
        updateTransforms: serverTimestampFields.map((fieldPath) => ({
          fieldPath,
          setToServerValue: 'REQUEST_TIME',
        })),
        currentDocument: { exists: true },
      },
    ],
  };
  const res = await fetchWithTimeout(
    `${FIRESTORE_REST_BASE}:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    throw new Error(await parseFirestoreErrorMessage(res));
  }
}

export async function hashPhoneForLookup(rawPhone: string): Promise<string> {
  const normalized = normalizeIranMobile(rawPhone);
  const data = new TextEncoder().encode(`hopgo-member-v1:${normalized}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function checkPhoneRegistered(rawPhone: string): Promise<boolean> {
  let path = 'registeredPhones/unknown';
  try {
    const phoneHash = await hashPhoneForLookup(rawPhone);
    path = `registeredPhones/${phoneHash}`;
    const snap = await fsGetDocument(path);
    return snap.exists;
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      return false;
    }
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch {
      return false;
    }
  }
}
