// Speichert Eingaben lokal (im Browser: localStorage). Kein Server, kein Login.
// Alles, was geladen wird, läuft durch migrate.ts – so bleiben ältere gespeicherte Daten nutzbar.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { OWN_CONSENT_AGE, PRIVACY_VERSION } from '@/config/privacy';
import { isLang, type Lang } from '@/i18n';
import { migrateDraft, migrateProfile, migrateStoredPlan } from '@/lib/migrate';
import type { NutritionWeek } from '@/lib/nutrition/day-targets';
import { NutritionPlanSchema, type NutritionPlan } from '@/lib/nutrition/plan-schema';
import { emptySession, parseSession, type HeatSession } from '@/lib/nutrition/heat';
import type { WeighInInput } from '@/lib/nutrition/refuel';
import { checksFor, type ShoppingChecks } from '@/lib/nutrition/shopping-list';
import type { TrainingPhase } from '@/lib/training/phases';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import { parseDiary, progressOf, validKg, withStart, type WeightDiary } from '@/lib/weight/diary';
import { isValidTime } from '@/lib/profile-validation';
import { normalizeCode } from '@/lib/tester-code';
import type { FighterProfile, ProfileDraft } from '@/types/profile';

const LANGUAGE_KEY = 'fighterprep:language:v1';
const DRAFT_KEY = 'fighterprep:draft:v1';
const PROFILE_KEY = 'fighterprep:profile:v1';
const TRAINING_KEY = 'fighterprep:training:v1';
/** Vorschlag aus „Plan anpassen“ – wird erst nach „Neuen Plan übernehmen“ zum aktuellen Plan. */
const CANDIDATE_KEY = 'fighterprep:training-candidate:v1';
const USAGE_KEY = 'fighterprep:usage:v1';
const DEVICE_KEY = 'fighterprep:device:v1';
const CONSENT_KEY = 'fighterprep:consent:v1';
const TESTER_CODE_KEY = 'fighterprep:tester-code:v1';
/** Haken im Einkaufszettel (kommt mit Schritt 5) – wird beim Löschen des Plans mit entfernt. */
export const SHOPPING_CHECKS_KEY = 'fighterprep:shopping-checks:v1';
const NUTRITION_KEY = 'fighterprep:nutrition:v1';
/** Gewichts-Tagebuch – bleibt erhalten, wenn Pläne gelöscht werden. */
const WEIGHT_KEY = 'fighterprep:weight:v1';
/** Antwort auf die Gesundheitsfragen vor dem Cut – gilt nur für diesen Kampf. */
const CUT_HEALTH_KEY = 'fighterprep:cut-health:v1';
const WEIGH_IN_KEY = 'fighterprep:weigh-in:v1';
const HEAT_KEY = 'fighterprep:heat:v1';
const CUT_STOPPED_KEY = 'fighterprep:cut-stopped:v1';

export interface StoredTrainingPlan {
  /** Neues Format (Paket 4) oder alter Plan mit Text-Übungen – siehe isLegacyPlan. */
  plan: DisplayPlan;
  phases: TrainingPhase[];
  createdAt: string; // ISO-Zeitpunkt
  /** Das Profil, mit dem der Plan erstellt wurde – um Änderungen zu erkennen. */
  profile: FighterProfile;
  /** Fortlaufende Nummer (1 = erster Plan). Fehlt in alten Plänen → 1. */
  version?: number;
  /** Sprache, in der die KI den Plan geschrieben hat. Fehlt in alten Plänen → Deutsch. */
  lang?: Lang;
}

async function load(key: string): Promise<unknown> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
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

async function remove(...keys: string[]): Promise<void> {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch {
    // ignorieren
  }
}

/** Gewählte Sprache (null = noch keine gewählt → Sprache des Geräts). */
export const loadLanguage = async (): Promise<Lang | null> => {
  const saved = await load(LANGUAGE_KEY);
  return isLang(saved) ? saved : null;
};
export const saveLanguage = (language: Lang) => save(LANGUAGE_KEY, language);

export const loadDraft = async () => migrateDraft(await load(DRAFT_KEY));
export const saveDraft = (draft: ProfileDraft) => save(DRAFT_KEY, draft);
export const loadProfile = async () => migrateProfile(await load(PROFILE_KEY));
export const saveProfile = (profile: FighterProfile) => save(PROFILE_KEY, profile);
export const loadTrainingPlan = async () => migrateStoredPlan(await load(TRAINING_KEY));
export const saveTrainingPlan = (stored: StoredTrainingPlan) => save(TRAINING_KEY, stored);
export const loadCandidatePlan = async () => migrateStoredPlan(await load(CANDIDATE_KEY));
export const saveCandidatePlan = (stored: StoredTrainingPlan) => save(CANDIDATE_KEY, stored);
export const deleteCandidatePlan = () => remove(CANDIDATE_KEY);
/** Alten Plan vollständig entfernen: Plan, Vorschlag, Einkaufszettel-Haken. */
export const deleteAllPlans = () => remove(TRAINING_KEY, CANDIDATE_KEY, SHOPPING_CHECKS_KEY, NUTRITION_KEY);

/** Gespeicherter Ernährungsplan mit den Zielen, für die er erstellt wurde. */
export interface StoredNutritionPlan {
  plan: NutritionPlan;
  week: NutritionWeek;
  createdAt: string;
  /** Das Profil, mit dem der Plan erstellt wurde – um Änderungen zu erkennen. */
  profile: FighterProfile;
  version: number;
  /** Sprache, in der die KI den Plan geschrieben hat. Fehlt in alten Plänen → Deutsch. */
  lang?: Lang;
}

export async function loadNutritionPlan(): Promise<StoredNutritionPlan | null> {
  const raw = (await load(NUTRITION_KEY)) as Partial<StoredNutritionPlan> | null;
  if (!raw || !NutritionPlanSchema.safeParse(raw.plan).success || !raw.week || !raw.createdAt) return null;
  const profile = migrateProfile(raw.profile);
  return profile ? { ...(raw as StoredNutritionPlan), profile, version: raw.version ?? 1 } : null;
}
export const saveNutritionPlan = (stored: StoredNutritionPlan) => save(NUTRITION_KEY, stored);

export const loadWeightDiary = async () => parseDiary(await load(WEIGHT_KEY));
export const saveWeightDiary = (diary: WeightDiary) => save(WEIGHT_KEY, diary);
/** Werte aus dem Tagebuch für die Berechnung (null = kein Tagebuch). */
export const loadWeightProgress = async (profile: FighterProfile | null, todayIso: string) => {
  if (!profile) return null;
  const diary = await loadWeightDiary();
  // Neues Ziel im Formular: Startpunkt gleich merken, sonst würde die Kurve jeden Tag neu beginnen.
  const next = withStart(diary, profile, todayIso);
  if (next !== diary) await saveWeightDiary(next);
  const progress = progressOf(next, profile, todayIso);
  if (!progress?.fightWeek) return progress;
  if (await loadCutStopped(profile)) return { ...progress, cutHealthOk: false, cutStopped: true };
  return { ...progress, cutHealthOk: await loadCutHealth(profile) };
};

/** v2 = erweiterte Fragen (21.12.2026); ältere Antworten zählen nicht mehr. */
export async function loadCutHealth(profile: FighterProfile): Promise<boolean | null> {
  const raw = (await load(CUT_HEALTH_KEY)) as { fightDate?: unknown; ok?: unknown; v?: unknown } | null;
  return raw && raw.fightDate === profile.fightDate && raw.v === 2 && typeof raw.ok === 'boolean' ? raw.ok : null;
}
/** ok = null löscht die Antwort (Fragen erscheinen wieder). */
export const saveCutHealth = (profile: FighterProfile, ok: boolean | null) =>
  ok === null ? remove(CUT_HEALTH_KEY) : save(CUT_HEALTH_KEY, { fightDate: profile.fightDate, ok, v: 2 });

const weighInKey = (p: FighterProfile) => JSON.stringify([p.fightDate, p.weighInHoursBeforeFight, p.weighInDaysBeforeFight ?? null]);
/** Uhrzeit und Gewicht beim Wiegen (freiwillig) – gelten nur für diesen Kampf und dieses Wiegen. */
export async function loadWeighIn(profile: FighterProfile): Promise<WeighInInput> {
  const raw = (await load(WEIGH_IN_KEY)) as { key?: unknown; time?: unknown; kg?: unknown } | null;
  if (!raw || raw.key !== weighInKey(profile)) return { time: null, kg: null };
  return { time: typeof raw.time === 'string' && isValidTime(raw.time) ? raw.time : null, kg: validKg(raw.kg) ? raw.kg : null };
}
export const saveWeighIn = (profile: FighterProfile, input: WeighInInput) =>
  input.time === null && input.kg === null ? remove(WEIGH_IN_KEY) : save(WEIGH_IN_KEY, { key: weighInKey(profile), ...input });

/** Runden-Zettel für Sauna oder Bad – gilt nur für diesen Kampf und diesen Tag. */
export async function loadHeatSession(profile: FighterProfile, todayIso: string): Promise<HeatSession> {
  const raw = (await load(HEAT_KEY)) as { key?: unknown; date?: unknown; session?: unknown } | null;
  return raw && raw.key === weighInKey(profile) && raw.date === todayIso ? parseSession(raw.session) : emptySession();
}
export const saveHeatSession = (profile: FighterProfile, todayIso: string, session: HeatSession) =>
  save(HEAT_KEY, { key: weighInKey(profile), date: todayIso, session });

/** „Mir geht es nicht gut“: Der Weightcut ist für diesen Kampf vorbei. */
export async function loadCutStopped(profile: FighterProfile): Promise<boolean> {
  const raw = (await load(CUT_STOPPED_KEY)) as { fightDate?: unknown } | null;
  return !!raw && !!profile.fightDate && raw.fightDate === profile.fightDate;
}
export const saveCutStopped = (profile: FighterProfile) => save(CUT_STOPPED_KEY, { fightDate: profile.fightDate });

/** Einkaufszettel: abgehakte Lebensmittel, nur gültig für denselben Zettel (listKey). */
export const loadShoppingChecks = async (listKey: string) => checksFor(await load(SHOPPING_CHECKS_KEY), listKey);
export const saveShoppingChecks = (listKey: string, checked: string[]) => save(SHOPPING_CHECKS_KEY, { listKey, checked } satisfies ShoppingChecks);

// ---------- Tageszähler für neue Pläne (Kosten-Schutz) ----------

export interface Usage {
  date: string; // lokales Datum JJJJ-MM-TT
  count: number;
}

export async function loadUsage(todayIso: string): Promise<Usage> {
  const raw = await load(USAGE_KEY);
  const u = raw as Partial<Usage> | null;
  return u && u.date === todayIso && typeof u.count === 'number' ? { date: todayIso, count: u.count } : { date: todayIso, count: 0 };
}
export const saveUsage = (usage: Usage) => save(USAGE_KEY, usage);

/** Einladungscode der Testphase (leer = keiner eingetragen). */
export async function loadTesterCode(): Promise<string> {
  const raw = await load(TESTER_CODE_KEY);
  return typeof raw === 'string' ? normalizeCode(raw) : '';
}
export const saveTesterCode = (code: string) => save(TESTER_CODE_KEY, normalizeCode(code));

/** Zustimmung zum Datenschutz. Gilt nur für die aktuelle Fassung der Hinweise; unter 16 nur mit den Eltern. */
export async function hasConsent(age: number | null): Promise<boolean> {
  const raw = (await load(CONSENT_KEY)) as { version?: unknown; parents?: unknown } | null;
  if (!raw || raw.version !== PRIVACY_VERSION) return false;
  return age === null || age >= OWN_CONSENT_AGE || raw.parents === true;
}
export const saveConsent = (parents: boolean) => save(CONSENT_KEY, { version: PRIVACY_VERSION, parents, at: new Date().toISOString() });
export const revokeConsent = () => remove(CONSENT_KEY);

/** Löscht alles, was die App auf diesem Gerät gespeichert hat. Wirft einen Fehler, wenn es nicht klappt. */
export async function deleteAllData(): Promise<void> {
  const own = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith('fighterprep:'));
  await AsyncStorage.multiRemove(own);
}

/** Zufällige Gerätekennung (kein Name, keine Daten) – nur für das Tageslimit auf dem Server. */
export async function deviceId(): Promise<string> {
  const existing = await load(DEVICE_KEY);
  if (typeof existing === 'string' && /^[a-z0-9]{8,40}$/.test(existing)) return existing;
  const id = Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 10)).join('');
  await save(DEVICE_KEY, id);
  return id;
}
