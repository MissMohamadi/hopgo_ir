export const STORAGE_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  theme: 'hopgo:theme',
  database: 'hopgo:db:v1',
  sessionUserId: 'hopgo:session:userId',
} as const;

export function isQuotaExceededError(error: unknown): boolean {
  if (!(error instanceof DOMException)) return false;
  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    error.code === 22 ||
    error.code === 1014
  );
}
