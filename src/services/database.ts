import { isQuotaExceededError, STORAGE_KEYS, STORAGE_SCHEMA_VERSION } from '@/src/services/storage';
import type { HopGoDatabaseV1, ServiceResponse } from '@/src/types';

export function createEmptyDatabase(): HopGoDatabaseV1 {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    users: [],
    helpers: [],
    pets: [],
    walkRequests: [],
    manualWalks: [],
    healthEntries: [],
    careReminders: [],
  };
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isValidDatabaseV1(value: unknown): value is HopGoDatabaseV1 {
  if (!isRecord(value)) return false;
  return (
    value.schemaVersion === 1 &&
    Array.isArray(value.users) &&
    Array.isArray(value.helpers) &&
    Array.isArray(value.pets) &&
    Array.isArray(value.walkRequests) &&
    Array.isArray(value.manualWalks) &&
    Array.isArray(value.healthEntries) &&
    Array.isArray(value.careReminders)
  );
}

export function readDatabase(): ServiceResponse<HopGoDatabaseV1> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.database);
    if (!raw) {
      return { ok: true, data: createEmptyDatabase() };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDatabaseV1(parsed)) {
      return {
        ok: false,
        code: 'STORAGE_ERROR',
        message: 'ساختار داده‌های ذخیره‌شده معتبر نیست. می‌توانید از تنظیمات فایل پشتیبان را بازیابی کنید.',
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      code: 'STORAGE_ERROR',
      message: 'خطا در خواندن اطلاعات از حافظه‌ی مرورگر.',
    };
  }
}

export function writeDatabase(db: HopGoDatabaseV1): ServiceResponse<HopGoDatabaseV1> {
  try {
    const nextDb: HopGoDatabaseV1 = {
      ...db,
      schemaVersion: STORAGE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEYS.database, JSON.stringify(nextDb));
    return { ok: true, data: nextDb };
  } catch (error) {
    if (isQuotaExceededError(error)) {
      return {
        ok: false,
        code: 'STORAGE_FULL',
        message:
          'حافظه‌ی مرورگر پر شده است. می‌توانید عکس حیوانات را حذف یا کوچک‌تر کنید یا از داده‌ها پشتیبان بگیرید.',
      };
    }
    return {
      ok: false,
      code: 'STORAGE_ERROR',
      message: 'ذخیره‌سازی اطلاعات در حافظه‌ی مرورگر انجام نشد.',
    };
  }
}

export async function withDelay<T>(value: T): Promise<T> {
  return Promise.resolve(value);
}
