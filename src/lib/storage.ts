// Speichert Eingaben lokal (im Browser: localStorage). Kein Server, kein Login.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { TrainingPhase } from '@/lib/training/phases';
import type { TrainingPlan } from '@/lib/training/plan-schema';
import type { FighterProfile, ProfileDraft } from '@/types/profile';

const DRAFT_KEY = 'fighterprep:draft:v1';
const PROFILE_KEY = 'fighterprep:profile:v1';
const TRAINING_KEY = 'fighterprep:training:v1';

export interface StoredTrainingPlan {
  plan: TrainingPlan;
  phases: TrainingPhase[];
  createdAt: string; // ISO-Zeitpunkt
  /** Das Profil, mit dem der Plan erstellt wurde – um Änderungen zu erkennen. */
  profile: FighterProfile;
}

async function load<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function save(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Speichern ist "nice to have" – Fehler (z. B. privater Modus) ignorieren.
  }
}

export const loadDraft = () => load<ProfileDraft>(DRAFT_KEY);
export const saveDraft = (draft: ProfileDraft) => save(DRAFT_KEY, draft);
export const loadProfile = () => load<FighterProfile>(PROFILE_KEY);
export const saveProfile = (profile: FighterProfile) => save(PROFILE_KEY, profile);
export const loadTrainingPlan = () => load<StoredTrainingPlan>(TRAINING_KEY);
export const saveTrainingPlan = (stored: StoredTrainingPlan) => save(TRAINING_KEY, stored);
