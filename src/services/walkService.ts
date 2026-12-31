import { createId, readDatabase, withDelay, writeDatabase } from '@/src/services/database';
import type { HelperService, WalkService } from '@/src/services/interfaces';
import type { HelperProfile, ServiceResponse, WalkOffer, WalkReport, WalkRequest, WalkStatus } from '@/src/types';

export const localHelperService: HelperService = {
  async getProfile(userId: string): Promise<ServiceResponse<HelperProfile | null>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const found = dbRes.data.helpers.find((item) => item.userId === userId) ?? null;
    return withDelay({ ok: true, data: found });
  },

  async upsertProfile(profile: Omit<HelperProfile, 'updatedAt'>): Promise<ServiceResponse<HelperProfile>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const updated: HelperProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    const exists = dbRes.data.helpers.some((item) => item.userId === profile.userId);
    const nextHelpers = exists
      ? dbRes.data.helpers.map((item) => (item.userId === profile.userId ? updated : item))
      : [...dbRes.data.helpers, updated];
    const writeRes = writeDatabase({ ...dbRes.data, helpers: nextHelpers });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },
};

export const localWalkService: WalkService = {
  async listForOwner(ownerId: string): Promise<ServiceResponse<WalkRequest[]>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const list = dbRes.data.walkRequests
      .filter((item) => item.ownerId === ownerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return withDelay({ ok: true, data: list });
  },

  async listForHelper(helperId: string): Promise<ServiceResponse<WalkRequest[]>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const list = dbRes.data.walkRequests
      .filter(
        (item) =>
          item.selectedHelperId === helperId ||
          item.offers.some((offer) => offer.helperId === helperId)
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return withDelay({ ok: true, data: list });
  },

  async listOpenRequests(filter?: {
    neighborhood?: string;
    maxDuration?: number;
  }): Promise<ServiceResponse<WalkRequest[]>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const list = dbRes.data.walkRequests
      .filter((item) => item.status === 'pending' || item.status === 'offered')
      .filter((item) =>
        filter?.neighborhood ? item.neighborhood.includes(filter.neighborhood.trim()) : true
      )
      .filter((item) =>
        filter?.maxDuration ? item.durationMinutes <= filter.maxDuration : true
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return withDelay({ ok: true, data: list });
  },

  async createRequest(
    input: Omit<WalkRequest, 'id' | 'status' | 'offers' | 'createdAt' | 'updatedAt'>
  ): Promise<ServiceResponse<WalkRequest>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const now = new Date().toISOString();
    const created: WalkRequest = {
      ...input,
      id: createId('walk'),
      status: 'pending',
      offers: [],
      createdAt: now,
      updatedAt: now,
    };
    const writeRes = writeDatabase({
      ...dbRes.data,
      walkRequests: [created, ...dbRes.data.walkRequests],
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: created });
  },

  async submitOffer(
    walkId: string,
    offer: Omit<WalkOffer, 'id' | 'walkRequestId' | 'createdAt'>
  ): Promise<ServiceResponse<WalkRequest>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const target = dbRes.data.walkRequests.find((item) => item.id === walkId);
    if (!target) {
      return { ok: false, code: 'NOT_FOUND', message: 'درخواست هاپ‌گردی پیدا نشد.' };
    }
    const existingIndex = target.offers.findIndex((item) => item.helperId === offer.helperId);
    const newOffer: WalkOffer = {
      ...offer,
      id: existingIndex >= 0 ? target.offers[existingIndex]!.id : createId('off'),
      walkRequestId: walkId,
      createdAt: new Date().toISOString(),
    };
    const nextOffers =
      existingIndex >= 0
        ? target.offers.map((item, idx) => (idx === existingIndex ? newOffer : item))
        : [...target.offers, newOffer];
    const updated: WalkRequest = {
      ...target,
      offers: nextOffers,
      status: target.status === 'pending' ? 'offered' : target.status,
      updatedAt: new Date().toISOString(),
    };
    const writeRes = writeDatabase({
      ...dbRes.data,
      walkRequests: dbRes.data.walkRequests.map((item) => (item.id === walkId ? updated : item)),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },

  async selectHelper(walkId: string, offerId: string): Promise<ServiceResponse<WalkRequest>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const target = dbRes.data.walkRequests.find((item) => item.id === walkId);
    if (!target) {
      return { ok: false, code: 'NOT_FOUND', message: 'درخواست هاپ‌گردی پیدا نشد.' };
    }
    const chosen = target.offers.find((item) => item.id === offerId);
    if (!chosen) {
      return { ok: false, code: 'NOT_FOUND', message: 'پیشنهاد انتخاب‌شده پیدا نشد.' };
    }
    const helperUser = dbRes.data.users.find((u) => u.id === chosen.helperId);
    const updated: WalkRequest = {
      ...target,
      status: 'confirmed',
      selectedHelperId: chosen.helperId,
      selectedHelperName: chosen.helperName,
      selectedHelperPhone: helperUser?.phone,
      suggestedPriceToman: chosen.proposedPriceToman,
      updatedAt: new Date().toISOString(),
    };
    const writeRes = writeDatabase({
      ...dbRes.data,
      walkRequests: dbRes.data.walkRequests.map((item) => (item.id === walkId ? updated : item)),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },

  async updateStatus(walkId: string, status: WalkStatus): Promise<ServiceResponse<WalkRequest>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const target = dbRes.data.walkRequests.find((item) => item.id === walkId);
    if (!target) {
      return { ok: false, code: 'NOT_FOUND', message: 'درخواست هاپ‌گردی پیدا نشد.' };
    }
    const updated: WalkRequest = { ...target, status, updatedAt: new Date().toISOString() };
    const writeRes = writeDatabase({
      ...dbRes.data,
      walkRequests: dbRes.data.walkRequests.map((item) => (item.id === walkId ? updated : item)),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },

  async completeWalk(walkId: string, report: WalkReport): Promise<ServiceResponse<WalkRequest>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const target = dbRes.data.walkRequests.find((item) => item.id === walkId);
    if (!target) {
      return { ok: false, code: 'NOT_FOUND', message: 'درخواست هاپ‌گردی پیدا نشد.' };
    }
    const updated: WalkRequest = {
      ...target,
      status: 'completed',
      report,
      updatedAt: new Date().toISOString(),
    };
    const writeRes = writeDatabase({
      ...dbRes.data,
      walkRequests: dbRes.data.walkRequests.map((item) => (item.id === walkId ? updated : item)),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },

  async rateWalk(
    walkId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    reviewNote?: string
  ): Promise<ServiceResponse<WalkRequest>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const target = dbRes.data.walkRequests.find((item) => item.id === walkId);
    if (!target || !target.report) {
      return { ok: false, code: 'NOT_FOUND', message: 'گزارش پایان گردش برای امتیازدهی پیدا نشد.' };
    }
    const updated: WalkRequest = {
      ...target,
      report: {
        ...target.report,
        rating,
        reviewNote: reviewNote?.trim() || undefined,
      },
      updatedAt: new Date().toISOString(),
    };
    const writeRes = writeDatabase({
      ...dbRes.data,
      walkRequests: dbRes.data.walkRequests.map((item) => (item.id === walkId ? updated : item)),
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },
};
