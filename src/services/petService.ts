import { createId, readDatabase, withDelay, writeDatabase } from '@/src/services/database';
import type { PetService } from '@/src/services/interfaces';
import type { Pet, ServiceResponse } from '@/src/types';

export const localPetService: PetService = {
  async listByOwner(ownerId: string): Promise<ServiceResponse<Pet[]>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const pets = dbRes.data.pets
      .filter((pet) => pet.ownerId === ownerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return withDelay({ ok: true, data: pets });
  },

  async getById(petId: string): Promise<ServiceResponse<Pet>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;
    const found = dbRes.data.pets.find((pet) => pet.id === petId);
    if (!found) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'حیوان خانگی مورد نظر پیدا نشد.',
      };
    }
    return withDelay({ ok: true, data: found });
  },

  async create(input: Omit<Pet, 'id' | 'createdAt' | 'updatedAt'>): Promise<ServiceResponse<Pet>> {
    const trimmedName = input.name.trim();
    if (!trimmedName) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'نام حیوان خانگی را وارد کنید.',
      };
    }

    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;

    const now = new Date().toISOString();
    const newPet: Pet = {
      ...input,
      id: createId('pet'),
      name: trimmedName,
      breed: input.breed.trim(),
      behaviorNotes: input.behaviorNotes.trim(),
      createdAt: now,
      updatedAt: now,
    };

    const writeRes = writeDatabase({
      ...dbRes.data,
      pets: [newPet, ...dbRes.data.pets],
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: newPet });
  },

  async update(
    petId: string,
    patch: Partial<Omit<Pet, 'id' | 'ownerId' | 'createdAt'>>
  ): Promise<ServiceResponse<Pet>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;

    const existing = dbRes.data.pets.find((pet) => pet.id === petId);
    if (!existing) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'حیوان خانگی مورد نظر برای ویرایش پیدا نشد.',
      };
    }

    const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
    if (!nextName) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'نام حیوان خانگی نمی‌تواند خالی باشد.',
      };
    }

    const updated: Pet = {
      ...existing,
      ...patch,
      name: nextName,
      breed: patch.breed !== undefined ? patch.breed.trim() : existing.breed,
      behaviorNotes:
        patch.behaviorNotes !== undefined ? patch.behaviorNotes.trim() : existing.behaviorNotes,
      updatedAt: new Date().toISOString(),
    };

    const nextPets = dbRes.data.pets.map((pet) => (pet.id === petId ? updated : pet));
    const writeRes = writeDatabase({ ...dbRes.data, pets: nextPets });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: updated });
  },

  async remove(petId: string): Promise<ServiceResponse<void>> {
    const dbRes = readDatabase();
    if (!dbRes.ok) return dbRes;

    const nextPets = dbRes.data.pets.filter((pet) => pet.id !== petId);
    const nextReminders = dbRes.data.careReminders.filter((item) => item.petId !== petId);
    const nextHealth = dbRes.data.healthEntries.filter((item) => item.petId !== petId);
    const nextManual = dbRes.data.manualWalks.filter((item) => item.petId !== petId);

    const writeRes = writeDatabase({
      ...dbRes.data,
      pets: nextPets,
      careReminders: nextReminders,
      healthEntries: nextHealth,
      manualWalks: nextManual,
    });
    if (!writeRes.ok) return writeRes;
    return withDelay({ ok: true, data: undefined });
  },
};
