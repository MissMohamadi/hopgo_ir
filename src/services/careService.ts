import {
  createEmptyDatabase,
  createId,
  isValidDatabaseV1,
  readDatabase,
  withDelay,
  writeDatabase,
} from '@/src/services/database';
import type { ActivityService, BackupService, HealthService } from '@/src/services/interfaces';
import { STORAGE_KEYS } from '@/src/services/storage';
import type {
  CareReminder,
  HealthEntry,
  HopGoDatabaseV1,
  ManualWalkLog,
  ServiceResponse,
} from '@/src/types';

export const localActivityService: ActivityService = {
  async listManualWalks(petId?: string): Promise<ServiceResponse<ManualWalkLog[]>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const list = dbRes.data.manualWalks
      .filter((item) => (petId ? item.petId === petId : true))
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
    return withDelay({ ok: true, data: list });
  },

  async addManualWalk(
    input: Omit<ManualWalkLog, 'id' | 'createdAt'>
  ): Promise<ServiceResponse<ManualWalkLog>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const created: ManualWalkLog = {
      ...input,
      id: createId('mw'),
      createdAt: new Date().toISOString(),
    };
    const writeRes = writeDatabase({
      ...dbRes.data,
      manualWalks: [created, ...dbRes.data.manualWalks],
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: created });
  },

  async removeManualWalk(id: string): Promise<ServiceResponse<void>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const writeRes = writeDatabase({
      ...dbRes.data,
      manualWalks: dbRes.data.manualWalks.filter((item) => item.id !== id),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: undefined });
  },
};

export const localHealthService: HealthService = {
  async listEntries(petId: string): Promise<ServiceResponse<HealthEntry[]>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const list = dbRes.data.healthEntries
      .filter((item) => item.petId === petId)
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
    return withDelay({ ok: true, data: list });
  },

  async addEntry(input: Omit<HealthEntry, 'id'>): Promise<ServiceResponse<HealthEntry>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const created: HealthEntry = { ...input, id: createId('he') };
    const writeRes = writeDatabase({
      ...dbRes.data,
      healthEntries: [created, ...dbRes.data.healthEntries],
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: created });
  },

  async removeEntry(id: string): Promise<ServiceResponse<void>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const writeRes = writeDatabase({
      ...dbRes.data,
      healthEntries: dbRes.data.healthEntries.filter((item) => item.id !== id),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: undefined });
  },

  async listReminders(petId?: string): Promise<ServiceResponse<CareReminder[]>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const list = dbRes.data.careReminders
      .filter((item) => (petId ? item.petId === petId : true))
      .sort((a, b) => a.dueDateIso.localeCompare(b.dueDateIso));
    return withDelay({ ok: true, data: list });
  },

  async addReminder(
    input: Omit<CareReminder, 'id' | 'createdAt'>
  ): Promise<ServiceResponse<CareReminder>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const created: CareReminder = {
      ...input,
      id: createId('rem'),
      createdAt: new Date().toISOString(),
    };
    const writeRes = writeDatabase({
      ...dbRes.data,
      careReminders: [...dbRes.data.careReminders, created],
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: created });
  },

  async toggleReminder(id: string, isCompleted: boolean): Promise<ServiceResponse<CareReminder>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const target = dbRes.data.careReminders.find((item) => item.id === id);
    if (!target) {
      return { ok: false, code: 'NOT_FOUND', message: 'یادآور مورد نظر پیدا نشد.' };
    }
    const updated: CareReminder = { ...target, isCompleted };
    const writeRes = writeDatabase({
      ...dbRes.data,
      careReminders: dbRes.data.careReminders.map((item) => (item.id === id ? updated : item)),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },

  async removeReminder(id: string): Promise<ServiceResponse<void>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const writeRes = writeDatabase({
      ...dbRes.data,
      careReminders: dbRes.data.careReminders.filter((item) => item.id !== id),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: undefined });
  },
};

export const localBackupService: BackupService = {
  async exportDatabase(): Promise<ServiceResponse<HopGoDatabaseV1>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    return withDelay({
      ok: true,
      data: {
        ...dbRes.data,
        exportedAt: new Date().toISOString(),
      },
    });
  },

  async importDatabase(payload: HopGoDatabaseV1): Promise<ServiceResponse<void>> {
    if (!isValidDatabaseV1(payload)) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'فایل پشتیبان معتبر نیست یا نسخه‌ی آن پشتیبانی نمی‌شود.',
      };
    }
    const writeRes = writeDatabase(payload);
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: undefined });
  },

  async wipeAllData(): Promise<ServiceResponse<void>> {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.sessionUserId);
      const writeRes = writeDatabase(createEmptyDatabase());
      if (!writeRes.ok) return writeRes;
      return withDelay({ ok: true, data: undefined });
    } catch {
      return {
        ok: false,
        code: 'STORAGE_ERROR',
        message: 'حذف داده‌ها انجام نشد.',
      };
    }
  },
};
