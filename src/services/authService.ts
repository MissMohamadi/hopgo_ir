import { createId, readDatabase, withDelay, writeDatabase } from '@/src/services/database';
import type { AuthService } from '@/src/services/interfaces';
import { STORAGE_KEYS } from '@/src/services/storage';
import type { ServiceResponse, UserProfile } from '@/src/types';
import { isValidIranMobile, normalizeIranMobile } from '@/src/utils/format';

/**
 * پیاده‌سازی ورود فقط با شماره‌ی موبایل (بدون رمز و کد تایید).
 * منطق احراز هویت در این فایل ایزوله شده تا در آینده مرحله‌ی ارسال و بررسی OTP
 * بدون تغییر رابط کاربری اضافه شود.
 */
export const localAuthService: AuthService = {
  async getCurrentUser(): Promise<ServiceResponse<UserProfile | null>> {
    try {
      const userId = window.localStorage.getItem(STORAGE_KEYS.sessionUserId);
      if (!userId) return withDelay({ ok: true, data: null });

      const dbRes = readDatabase();
      if (!dbRes.ok) return dbRes;

      const user = dbRes.data.users.find((item) => item.id === userId) ?? null;
      if (!user) {
        window.localStorage.removeItem(STORAGE_KEYS.sessionUserId);
        return withDelay({ ok: true, data: null });
      }
      return withDelay({ ok: true, data: user });
    } catch {
      return {
        ok: false,
        code: 'STORAGE_ERROR',
        message: 'خطا در بررسی نشست کاربری.',
      };
    }
  },

  async signInWithPhone(
    rawPhone: string,
    acceptedTerms: boolean
  ): Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>> {
    const phone = normalizeIranMobile(rawPhone);
    if (!isValidIranMobile(phone)) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'لطفاً یک شماره‌ی موبایل معتبر ۱۱ رقمی با شروع ۰۹ وارد کنید.',
      };
    }

    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;

    const existing = dbRes.data.users.find((item) => item.phone === phone);
    if (existing) {
      try {
        window.localStorage.setItem(STORAGE_KEYS.sessionUserId, existing.id);
      } catch {
        return {
          ok: false,
          code: 'STORAGE_ERROR',
          message: 'امکان ذخیره نشست کاربری در مرورگر وجود ندارد.',
        };
      }
      return withDelay({ ok: true, data: { user: existing, isNewUser: false } });
    }

    if (!acceptedTerms) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'برای ثبت‌نام جدید، پذیرش قوانین و حریم خصوصی ضروری است.',
      };
    }

    const now = new Date().toISOString();
    const newUser: UserProfile = {
      id: createId('usr'),
      phone,
      displayName: '',
      city: 'تهران',
      neighborhood: '',
      activeMode: 'owner',
      acceptedTermsAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const writeRes = writeDatabase({
      ...dbRes.data,
      users: [...dbRes.data.users, newUser],
    });
    if (!writeRes.ok) return writeRes;

    try {
      window.localStorage.setItem(STORAGE_KEYS.sessionUserId, newUser.id);
    } catch {
      return {
        ok: false,
        code: 'STORAGE_ERROR',
        message: 'امکان ذخیره نشست کاربری در مرورگر وجود ندارد.',
      };
    }

    return withDelay({ ok: true, data: { user: newUser, isNewUser: true } });
  },

  async signOut(): Promise<ServiceResponse<void>> {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.sessionUserId);
      return withDelay({ ok: true, data: undefined });
    } catch {
      return {
        ok: false,
        code: 'STORAGE_ERROR',
        message: 'خروج از حساب انجام نشد.',
      };
    }
  },

  async updateProfile(
    patch: Partial<Pick<UserProfile, 'displayName' | 'city' | 'neighborhood' | 'activeMode'>>
  ): Promise<ServiceResponse<UserProfile>> {
    const current = await this.getCurrentUser();
    if (!current.ok) return current;
    if (!current.data) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'ابتدا وارد حساب کاربری شوید.',
      };
    }

    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;

    const updated: UserProfile = {
      ...current.data,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    const nextUsers = dbRes.data.users.map((item) => (item.id === updated.id ? updated : item));
    const writeRes = writeDatabase({ ...dbRes.data, users: nextUsers });
    if (!writeRes.ok) return writeRes;

    return withDelay({ ok: true, data: updated });
  },
};
