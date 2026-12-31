import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
} from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  OperationType,
  auth,
  fsCreateDocument,
  fsGetDocument,
  fsPatchDocument,
  googleProvider,
  handleFirestoreError,
  hashPhoneForLookup,
  isOfflineFirestoreError,
} from '@/src/lib/firebase';
import { authService } from '@/src/services';
import { readDatabase, writeDatabase } from '@/src/services/database';
import { STORAGE_KEYS } from '@/src/services/storage';
import type { ServiceResponse, UserProfile } from '@/src/types';
import { isValidIranMobile, normalizeIranMobile } from '@/src/utils/format';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  signIn: (
    phone: string,
    acceptedTerms: boolean,
    initialMode?: 'owner' | 'helper'
  ) => Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>>;
  signInWithGoogle: (
    rawPhone: string,
    initialMode?: 'owner' | 'helper'
  ) => Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>>;
  signOut: () => Promise<ServiceResponse<void>>;
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'displayName' | 'city' | 'neighborhood' | 'activeMode'>>
  ) => Promise<ServiceResponse<UserProfile>>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function syncLocalUserRecord(profile: UserProfile): void {
  const dbRes = readDatabase();
  if (dbRes.ok) {
    const exists = dbRes.data.users.some((item) => item.id === profile.id);
    const nextUsers = exists
      ? dbRes.data.users.map((item) => (item.id === profile.id ? profile : item))
      : [...dbRes.data.users, profile];
    writeDatabase({ ...dbRes.data, users: nextUsers });
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.sessionUserId, profile.id);
  } catch {
    // Ignore storage quota errors during local mirror sync
  }
}

async function ensureRegisteredPhoneMarker(
  uid: string,
  rawPhone: string,
  idToken: string
): Promise<void> {
  const phone = normalizeIranMobile(rawPhone);
  if (!isValidIranMobile(phone)) return;
  const phoneHash = await hashPhoneForLookup(phone);
  const markerPath = `registeredPhones/${phoneHash}`;
  try {
    const markerSnap = await fsGetDocument(markerPath, idToken);
    if (markerSnap.exists) return;
    await fsCreateDocument(
      markerPath,
      {
        ownerId: uid,
        registered: true,
      },
      ['createdAt'],
      idToken
    );
  } catch (err) {
    if (isOfflineFirestoreError(err)) return;
    try {
      handleFirestoreError(err, OperationType.WRITE, markerPath);
    } catch {
      // Structured error already logged for diagnostics
    }
  }
}

function mapGoogleAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'پنجره ورود گوگل بسته شد. لطفاً دوباره تلاش کنید.';
    case 'auth/popup-blocked':
      return 'مرورگر پنجره ورود گوگل را مسدود کرد. لطفاً اجازه باز شدن پنجره (Popup) را فعال کنید.';
    case 'auth/network-request-failed':
      return 'ارتباط با سرورهای گوگل برقرار نشد. لطفاً فیلترشکن خود را روشن کرده و دوباره تلاش کنید.';
    case 'auth/unauthorized-domain':
      return 'این دامنه در تنظیمات احراز هویت گوگل مجاز نشده است.';
    case 'auth/account-exists-with-different-credential':
      return 'این ایمیل با روش دیگری ثبت شده است.';
    default:
      return 'ورود با حساب گوگل انجام نشد. لطفاً از روشن بودن فیلترشکن مطمئن شوید و دوباره تلاش کنید.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await authService.getCurrentUser();
    if (res.ok) {
      setUser(res.data);
    } else {
      setError(res.message);
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void refreshUser();

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active || !fbUser) return;
      const docPath = `users/${fbUser.uid}`;
      try {
        const idToken = await fbUser.getIdToken();
        const snap = await fsGetDocument(docPath, idToken);
        if (!active || !snap.exists || !snap.data) return;
        const data = snap.data;
        const now = new Date().toISOString();
        const profile: UserProfile = {
          id: fbUser.uid,
          email: typeof data.email === 'string' ? data.email : fbUser.email ?? undefined,
          phone: typeof data.phone === 'string' ? data.phone : '',
          displayName:
            typeof data.displayName === 'string' ? data.displayName : fbUser.displayName ?? '',
          city: typeof data.city === 'string' ? data.city : 'تهران',
          neighborhood: typeof data.neighborhood === 'string' ? data.neighborhood : '',
          activeMode: data.activeMode === 'helper' ? 'helper' : 'owner',
          acceptedTermsAt: now,
          createdAt: now,
          updatedAt: now,
        };
        if (profile.phone) {
          void ensureRegisteredPhoneMarker(fbUser.uid, profile.phone, idToken);
        }
        syncLocalUserRecord(profile);
        setUser(profile);
        setLoading(false);
      } catch (err) {
        if (isOfflineFirestoreError(err)) return;
        try {
          handleFirestoreError(err, OperationType.GET, docPath);
        } catch {
          // Structured error already logged for diagnostics
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshUser]);

  const signIn = useCallback(
    async (
      phone: string,
      acceptedTerms: boolean,
      initialMode?: 'owner' | 'helper'
    ): Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>> => {
      const res = await authService.signInWithPhone(phone, acceptedTerms);
      if (!res.ok) {
        return res;
      }

      let nextUser = res.data.user;
      if (initialMode && nextUser.activeMode !== initialMode && res.data.isNewUser) {
        const modeRes = await authService.updateProfile({ activeMode: initialMode });
        if (modeRes.ok) {
          nextUser = modeRes.data;
        }
      }

      setUser(nextUser);
      setError(null);
      return { ok: true, data: { user: nextUser, isNewUser: res.data.isNewUser } };
    },
    []
  );

  const signInWithGoogle = useCallback(
    async (
      rawPhone: string,
      initialMode: 'owner' | 'helper' = 'helper'
    ): Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>> => {
      const phone = normalizeIranMobile(rawPhone);
      if (!isValidIranMobile(phone)) {
        return {
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'لطفاً یک شماره‌ی موبایل معتبر ۱۱ رقمی با شروع ۰۹ وارد کنید.',
        };
      }

      let fbUser;
      try {
        const credential = await signInWithPopup(auth, googleProvider);
        fbUser = credential.user;
      } catch (authError) {
        return {
          ok: false,
          code: 'UNAUTHORIZED',
          message: mapGoogleAuthError(authError),
        };
      }

      const email = (fbUser.email ?? '').trim().slice(0, 254);
      const displayName = (fbUser.displayName ?? '').trim().slice(0, 100);
      const nowIso = new Date().toISOString();
      const docPath = `users/${fbUser.uid}`;

      let isNewUser = true;
      let profile: UserProfile = {
        id: fbUser.uid,
        email,
        phone,
        displayName,
        city: 'تهران',
        neighborhood: '',
        activeMode: initialMode,
        acceptedTermsAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      let idToken = '';
      try {
        idToken = await fbUser.getIdToken();
        const snap = await fsGetDocument(docPath, idToken);
        if (snap.exists && snap.data) {
          isNewUser = false;
          const existing = snap.data;
          const nextCity =
            typeof existing.city === 'string' && existing.city.length <= 60 ? existing.city : 'تهران';
          const nextNeighborhood =
            typeof existing.neighborhood === 'string' && existing.neighborhood.length <= 100
              ? existing.neighborhood
              : '';
          const nextName =
            typeof existing.displayName === 'string' && existing.displayName.length > 0
              ? existing.displayName.slice(0, 100)
              : displayName;
          const nextMode = existing.activeMode === 'helper' ? 'helper' : initialMode;

          try {
            await fsPatchDocument(
              docPath,
              {
                phone,
                displayName: nextName,
                activeMode: nextMode,
              },
              ['updatedAt'],
              idToken
            );
          } catch (updateErr) {
            if (isOfflineFirestoreError(updateErr)) throw updateErr;
            handleFirestoreError(updateErr, OperationType.UPDATE, docPath);
          }

          profile = {
            ...profile,
            displayName: nextName,
            city: nextCity,
            neighborhood: nextNeighborhood,
            activeMode: nextMode,
          };
        } else {
          try {
            await fsCreateDocument(
              docPath,
              {
                ownerId: fbUser.uid,
                email,
                phone,
                displayName,
                city: 'تهران',
                neighborhood: '',
                activeMode: initialMode,
              },
              ['createdAt', 'updatedAt'],
              idToken
            );
          } catch (createErr) {
            if (isOfflineFirestoreError(createErr)) throw createErr;
            handleFirestoreError(createErr, OperationType.CREATE, docPath);
          }
        }
      } catch (fsErr) {
        if (isOfflineFirestoreError(fsErr)) {
          // Allow authenticated user into the app using local sync when Firestore is temporarily unreachable
          syncLocalUserRecord(profile);
          setUser(profile);
          setError(null);
          return { ok: true, data: { user: profile, isNewUser: false } };
        }
        if (fsErr instanceof Error && fsErr.message.startsWith('{"error":')) {
          return {
            ok: false,
            code: 'UNKNOWN',
            message: 'احراز هویت گوگل انجام شد اما ذخیره‌سازی اطلاعات پروفایل با خطا مواجه شد.',
          };
        }
        try {
          handleFirestoreError(fsErr, OperationType.GET, docPath);
        } catch {
          return {
            ok: false,
            code: 'UNKNOWN',
            message: 'احراز هویت گوگل انجام شد اما ذخیره‌سازی اطلاعات پروفایل با خطا مواجه شد.',
          };
        }
      }

      if (idToken) {
        await ensureRegisteredPhoneMarker(fbUser.uid, phone, idToken);
      }
      syncLocalUserRecord(profile);
      setUser(profile);
      setError(null);
      return { ok: true, data: { user: profile, isNewUser } };
    },
    []
  );

  const signOut = useCallback(async (): Promise<ServiceResponse<void>> => {
    try {
      if (auth.currentUser) {
        await fbSignOut(auth);
      }
    } catch {
      // Proceed to clear local session regardless
    }
    const res = await authService.signOut();
    if (res.ok) {
      setUser(null);
    }
    return res;
  }, []);

  const updateProfile = useCallback(
    async (
      patch: Partial<Pick<UserProfile, 'displayName' | 'city' | 'neighborhood' | 'activeMode'>>
    ): Promise<ServiceResponse<UserProfile>> => {
      const res = await authService.updateProfile(patch);
      if (res.ok) {
        setUser(res.data);
        const currentFbUser = auth.currentUser;
        if (currentFbUser && res.data.id === currentFbUser.uid) {
          const docPath = `users/${currentFbUser.uid}`;
          const safePatch: Record<string, string> = {};
          if (patch.displayName !== undefined) {
            safePatch.displayName = patch.displayName.trim().slice(0, 100);
          }
          if (patch.city !== undefined) {
            safePatch.city = patch.city.trim().slice(0, 60);
          }
          if (patch.neighborhood !== undefined) {
            safePatch.neighborhood = patch.neighborhood.trim().slice(0, 100);
          }
          if (patch.activeMode !== undefined) {
            safePatch.activeMode = patch.activeMode === 'helper' ? 'helper' : 'owner';
          }
          try {
            const idToken = await currentFbUser.getIdToken();
            await fsPatchDocument(docPath, safePatch, ['updatedAt'], idToken);
          } catch (fsErr) {
            if (isOfflineFirestoreError(fsErr)) return res;
            try {
              handleFirestoreError(fsErr, OperationType.UPDATE, docPath);
            } catch {
              // Structured error already logged for diagnostics
            }
          }
        }
      }
      return res;
    },
    []
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      signIn,
      signInWithGoogle,
      signOut,
      updateProfile,
      refreshUser,
    }),
    [user, loading, error, signIn, signInWithGoogle, signOut, updateProfile, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth باید داخل AuthProvider استفاده شود.');
  }
  return ctx;
}
