export type ThemeMode = 'light' | 'dark' | 'system';

export type Species = 'dog' | 'cat';

export type UserRoleMode = 'owner' | 'helper';

export interface GeoPoint {
  lat: number;
  lng: number;
  recordedAt: string;
}

export interface UserProfile {
  id: string;
  phone: string;
  email?: string;
  displayName: string;
  city: string;
  neighborhood: string;
  activeMode: UserRoleMode;
  acceptedTermsAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface HelperProfile {
  userId: string;
  bio: string;
  serviceAreas: string[];
  hasExperienceWithLargeDogs: boolean;
  availableDays: number[];
  isActive: boolean;
  completedWalksCount: number;
  averageRating: number | null;
  updatedAt: string;
}

export interface VaccinationRecord {
  id: string;
  title: string;
  administeredDate: string;
  nextDueDate?: string;
  notes?: string;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: Species;
  breed: string;
  ageMonths: number;
  weightKg: number;
  photoDataUrl?: string;
  behaviorNotes: string;
  vaccinations: VaccinationRecord[];
  createdAt: string;
  updatedAt: string;
}

export type WalkDurationMinutes = 30 | 45 | 60;

export type WalkStatus =
  | 'pending'
  | 'offered'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface WalkOffer {
  id: string;
  walkRequestId: string;
  helperId: string;
  helperName: string;
  proposedPriceToman: number;
  message: string;
  createdAt: string;
}

export interface WalkReport {
  summary: string;
  distanceMeters: number;
  durationMinutes: number;
  routePoints: GeoPoint[];
  completedAt: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  reviewNote?: string;
}

export interface WalkRequest {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  petId: string;
  petName: string;
  petBreed: string;
  dateJalali: string;
  dateIso: string;
  timeSlot: string;
  durationMinutes: WalkDurationMinutes;
  neighborhood: string;
  location: {
    lat: number;
    lng: number;
  };
  exactAddress: string;
  notes: string;
  suggestedPriceToman: number;
  status: WalkStatus;
  selectedHelperId?: string;
  selectedHelperName?: string;
  selectedHelperPhone?: string;
  offers: WalkOffer[];
  report?: WalkReport;
  createdAt: string;
  updatedAt: string;
}

export interface ManualWalkLog {
  id: string;
  petId: string;
  dateIso: string;
  durationMinutes: number;
  distanceMeters?: number;
  notes?: string;
  createdAt: string;
}

export type PetMood = 'calm' | 'playful' | 'tired' | 'anxious';

export interface HealthEntry {
  id: string;
  petId: string;
  recordedAt: string;
  weightKg?: number;
  sleepHours?: number;
  mood?: PetMood;
  notes?: string;
}

export type CareReminderKind = 'vet' | 'appointment' | 'medication' | 'vaccine';

export interface CareReminder {
  id: string;
  petId: string;
  kind: CareReminderKind;
  title: string;
  clinicOrDoctor?: string;
  dueDateIso: string;
  dueTime?: string;
  notes?: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface HopGoDatabaseV1 {
  schemaVersion: 1;
  exportedAt: string;
  users: UserProfile[];
  helpers: HelperProfile[];
  pets: Pet[];
  walkRequests: WalkRequest[];
  manualWalks: ManualWalkLog[];
  healthEntries: HealthEntry[];
  careReminders: CareReminder[];
}

export interface AsyncResult<T> {
  ok: true;
  data: T;
}

export interface AsyncError {
  ok: false;
  code: 'NOT_FOUND' | 'VALIDATION_ERROR' | 'STORAGE_FULL' | 'STORAGE_ERROR' | 'UNAUTHORIZED' | 'UNKNOWN';
  message: string;
}

export type ServiceResponse<T> = AsyncResult<T> | AsyncError;

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  draftNotice: string;
  lastUpdatedJalali: string;
  sections: LegalSection[];
}
