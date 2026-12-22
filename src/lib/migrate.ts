// Bringt gespeicherte Daten älterer App-Versionen auf den aktuellen Stand.
// Fehlende neue Felder bekommen Standardwerte, damit nichts kaputtgeht. Unbrauchbares → null.

import { WEIGHTCUT_AVAILABLE } from '@/config/release';
import { validMeals } from '@/config/safety-config';
import type { StoredTrainingPlan } from '@/lib/storage';
import type { DisplayPlan, DisplaySession } from '@/lib/training/plan-schema';
import { emptyDraft, type Availability, type FighterProfile, type ProfileDraft, type Weekday } from '@/types/profile';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Profil: neue Felder ergänzen. Alte Profile gelten als „Fortgeschritten“ (= bisheriges Verhalten). */
export function migrateProfile(raw: unknown): FighterProfile | null {
  if (!isObject(raw) || typeof raw.sport !== 'string' || typeof raw.currentWeightKg !== 'number') return null;
  const p = raw as unknown as FighterProfile;
  const nutrition = isObject(raw.nutrition) ? (raw.nutrition as unknown as FighterProfile['nutrition']) : null;
  return {
    ...p,
    fightDate: typeof p.fightDate === 'string' ? p.fightDate : null,
    fightTime: typeof p.fightDate === 'string' && typeof p.fightTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.fightTime) ? p.fightTime : null,
    targetWeightKg: typeof p.targetWeightKg === 'number' ? p.targetWeightKg : null,
    weighInHoursBeforeFight: typeof p.weighInHoursBeforeFight === 'number' ? p.weighInHoursBeforeFight : null,
    bodyFatPercent: p.bodyFatPercent ?? null,
    trainingSessions: Array.isArray(p.trainingSessions) ? p.trainingSessions : [],
    equipment: Array.isArray(p.equipment) ? p.equipment : [],
    injuries: p.injuries ?? '',
    nutrition: {
      wanted: nutrition?.wanted ?? false,
      diet: nutrition?.diet ?? null,
      dietCustom: nutrition?.dietCustom ?? '',
      intolerances: nutrition?.intolerances ?? [],
      dislikes: nutrition?.dislikes ?? '',
      shoppingList: nutrition?.wanted ? (nutrition.shoppingList ?? false) : false,
      mealsPerDay: validMeals(nutrition?.mealsPerDay),
    },
    weightCutWanted: WEIGHTCUT_AVAILABLE && p.fightDate ? !!p.weightCutWanted : false,
    experience: p.experience ?? 'fortgeschritten',
    comeback: p.comeback ?? null,
    cutSupervised: p.cutSupervised ?? false,
    wishes: p.wishes ?? '',
    fightFormat:
      isObject(p.fightFormat) && typeof p.fightFormat.rounds === 'number' && typeof p.fightFormat.roundMin === 'number'
        ? { rounds: p.fightFormat.rounds, roundMin: p.fightFormat.roundMin }
        : null,
    availability: migrateAvailability(p.availability),
  };
}

const DAYS: Weekday[] = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];

/** Zeitfenster absichern: alles Unlesbare → keine Angabe (null). */
function migrateAvailability(raw: unknown): Availability | null {
  if (!isObject(raw)) return null;
  const out = {} as Availability;
  for (const d of DAYS) {
    out[d] = arr(raw[d])
      .filter(isObject)
      .filter((w) => typeof w.start === 'string' && typeof w.end === 'string')
      .map((w) => ({ start: w.start as string, end: w.end as string }));
  }
  return out;
}

/** Formular-Entwurf: fehlende Felder aus dem leeren Entwurf übernehmen. */
export function migrateDraft(raw: unknown): ProfileDraft | null {
  if (!isObject(raw)) return null;
  const draft = { ...emptyDraft(), ...(raw as Partial<ProfileDraft>) };
  // Alte Entwürfe ohne Erfahrungsstand: nicht vorbelegen – der Nutzer soll ihn bewusst wählen.
  return draft;
}

const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/**
 * Einheit absichern: Fehlende Felder bekommen harmlose Werte, damit die Anzeige nie abstürzt.
 * Übungen im alten Format ({ name, dose }) bleiben erhalten – die Anzeige erkennt sie und zeigt „Alter Plan – neu erstellen“.
 */
function migrateSession(raw: unknown): DisplaySession | null {
  if (!isObject(raw)) return null;
  const exercises = arr(raw.exercises)
    .filter(isObject)
    .map((e) =>
      typeof e.exercise_id === 'string'
        ? (e as unknown as DisplaySession['exercises'][number])
        : { name: str(e.name, 'Übung'), dose: str(e.dose) },
    );
  return {
    ...(raw as unknown as DisplaySession),
    title: str(raw.title, 'Zusatzeinheit'),
    // Alte Pläne (vor 21.12.2026) haben keine Uhrzeit → leer, die Anzeige lässt sie dann weg.
    startTime: str(raw.startTime),
    durationMin: num(raw.durationMin),
    intensity: num(raw.intensity),
    equipment: arr(raw.equipment).filter((x): x is string => typeof x === 'string'),
    note: str(raw.note),
    exercises,
  };
}

/** Gespeicherter Trainingsplan: neue Felder ergänzen, alte Formate lesbar halten. */
export function migrateStoredPlan(raw: unknown): StoredTrainingPlan | null {
  if (!isObject(raw) || !isObject(raw.plan) || !Array.isArray(raw.phases) || !isObject(raw.profile)) return null;
  const profile = migrateProfile(raw.profile);
  if (!profile) return null;
  const s = raw as unknown as StoredTrainingPlan;
  const plan = raw.plan as Record<string, unknown>;
  const phases = arr(plan.phases)
    .filter(isObject)
    .map((p) => ({
      ...(p as unknown as DisplayPlan['phases'][number]),
      focus: str(p.focus),
      explanation: str(p.explanation),
      sessions: arr(p.sessions).map(migrateSession).filter((x): x is DisplaySession => x !== null),
    }));
  return {
    ...s,
    profile,
    version: typeof s.version === 'number' ? s.version : 1,
    plan: {
      ...(plan as unknown as DisplayPlan),
      phases,
      injuryNote: str(plan.injuryNote),
      generalTips: arr(plan.generalTips).filter((x): x is string => typeof x === 'string'),
      wuensche_umgesetzt: arr(plan.wuensche_umgesetzt).filter((x): x is string => typeof x === 'string'),
      wuensche_nicht_umgesetzt: arr(plan.wuensche_nicht_umgesetzt).filter((x): x is string => typeof x === 'string'),
    },
  };
}
