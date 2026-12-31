import type {
  CareReminder,
  HealthEntry,
  HelperProfile,
  HopGoDatabaseV1,
  ManualWalkLog,
  Pet,
  ServiceResponse,
  UserProfile,
  WalkOffer,
  WalkReport,
  WalkRequest,
  WalkStatus,
} from '@/src/types';

export interface AuthService {
  getCurrentUser(): Promise<ServiceResponse<UserProfile | null>>;
  signInWithPhone(phone: string, acceptedTerms: boolean): Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>>;
  signOut(): Promise<ServiceResponse<void>>;
  updateProfile(patch: Partial<Pick<UserProfile, 'displayName' | 'city' | 'neighborhood' | 'activeMode'>>): Promise<ServiceResponse<UserProfile>>;
}

export interface PetService {
  listByOwner(ownerId: string): Promise<ServiceResponse<Pet[]>>;
  getById(petId: string): Promise<ServiceResponse<Pet>>;
  create(input: Omit<Pet, 'id' | 'createdAt' | 'updatedAt'>): Promise<ServiceResponse<Pet>>;
  update(petId: string, patch: Partial<Omit<Pet, 'id' | 'ownerId' | 'createdAt'>>): Promise<ServiceResponse<Pet>>;
  remove(petId: string): Promise<ServiceResponse<void>>;
}

export interface HelperService {
  getProfile(userId: string): Promise<ServiceResponse<HelperProfile | null>>;
  upsertProfile(profile: Omit<HelperProfile, 'updatedAt'>): Promise<ServiceResponse<HelperProfile>>;
}

export interface WalkService {
  listForOwner(ownerId: string): Promise<ServiceResponse<WalkRequest[]>>;
  listForHelper(helperId: string): Promise<ServiceResponse<WalkRequest[]>>;
  listOpenRequests(filter?: { neighborhood?: string; maxDuration?: number }): Promise<ServiceResponse<WalkRequest[]>>;
  createRequest(input: Omit<WalkRequest, 'id' | 'status' | 'offers' | 'createdAt' | 'updatedAt'>): Promise<ServiceResponse<WalkRequest>>;
  submitOffer(walkId: string, offer: Omit<WalkOffer, 'id' | 'walkRequestId' | 'createdAt'>): Promise<ServiceResponse<WalkRequest>>;
  selectHelper(walkId: string, offerId: string): Promise<ServiceResponse<WalkRequest>>;
  updateStatus(walkId: string, status: WalkStatus): Promise<ServiceResponse<WalkRequest>>;
  completeWalk(walkId: string, report: WalkReport): Promise<ServiceResponse<WalkRequest>>;
  rateWalk(walkId: string, rating: 1 | 2 | 3 | 4 | 5, reviewNote?: string): Promise<ServiceResponse<WalkRequest>>;
}

export interface ActivityService {
  listManualWalks(petId?: string): Promise<ServiceResponse<ManualWalkLog[]>>;
  addManualWalk(input: Omit<ManualWalkLog, 'id' | 'createdAt'>): Promise<ServiceResponse<ManualWalkLog>>;
  removeManualWalk(id: string): Promise<ServiceResponse<void>>;
}

export interface HealthService {
  listEntries(petId: string): Promise<ServiceResponse<HealthEntry[]>>;
  addEntry(input: Omit<HealthEntry, 'id'>): Promise<ServiceResponse<HealthEntry>>;
  removeEntry(id: string): Promise<ServiceResponse<void>>;
  listReminders(petId?: string): Promise<ServiceResponse<CareReminder[]>>;
  addReminder(input: Omit<CareReminder, 'id' | 'createdAt'>): Promise<ServiceResponse<CareReminder>>;
  toggleReminder(id: string, isCompleted: boolean): Promise<ServiceResponse<CareReminder>>;
  removeReminder(id: string): Promise<ServiceResponse<void>>;
}

export interface BackupService {
  exportDatabase(): Promise<ServiceResponse<HopGoDatabaseV1>>;
  importDatabase(payload: HopGoDatabaseV1): Promise<ServiceResponse<void>>;
  wipeAllData(): Promise<ServiceResponse<void>>;
}
