// Bringt gespeicherte Daten älterer App-Versionen auf den aktuellen Stand.
// Fehlende neue Felder bekommen Standardwerte, damit nichts kaputtgeht. Unbrauchbares → null.

import type { StoredTrainingPlan } from '@/lib/storage';
import { emptyDraft, type FighterProfile, type ProfileDraft } from '@/types/profile';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Profil: neue Felder ergänzen. Alte Profile gelten als „Fortgeschritten“ (= bisheriges Verhalten). */
export function migrateProfile(raw: unknown): FighterProfile | null {
  if (!isObject(raw) || typeof raw.sport !== 'string' || typeof raw.currentWeightKg !== 'number') return null;
  const p = raw as unknown as FighterProfile;
  const nutrition = isObject(raw.nutrition) ? (raw.nutrition as unknown as FighterProfile['nutrition']) : null;
  return {
    ...p,
    fightDate: typeof p.fightDate === 'string' ? p.fightDate : null,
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
    },
    weightCutWanted: p.fightDate ? !!p.weightCutWanted : false,
    experience: p.experience ?? 'fortgeschritten',
    comeback: p.comeback ?? null,
    cutSupervised: p.cutSupervised ?? false,
    wishes: p.wishes ?? '',
    fightFormat:
      isObject(p.fightFormat) && typeof p.fightFormat.rounds === 'number' && typeof p.fightFormat.roundMin === 'number'
        ? { rounds: p.fightFormat.rounds, roundMin: p.fightFormat.roundMin }
        : null,
  };
}

/** Formular-Entwurf: fehlende Felder aus dem leeren Entwurf übernehmen. */
export function migrateDraft(raw: unknown): ProfileDraft | null {
  if (!isObject(raw)) return null;
  const draft = { ...emptyDraft(), ...(raw as Partial<ProfileDraft>) };
  // Alte Entwürfe ohne Erfahrungsstand: nicht vorbelegen – der Nutzer soll ihn bewusst wählen.
  return draft;
}

/** Gespeicherter Trainingsplan: neue Felder ergänzen. */
export function migrateStoredPlan(raw: unknown): StoredTrainingPlan | null {
  if (!isObject(raw) || !isObject(raw.plan) || !Array.isArray(raw.phases) || !isObject(raw.profile)) return null;
  const profile = migrateProfile(raw.profile);
  if (!profile) return null;
  const s = raw as unknown as StoredTrainingPlan;
  return {
    ...s,
    profile,
    version: typeof s.version === 'number' ? s.version : 1,
    plan: {
      ...s.plan,
      wuensche_umgesetzt: s.plan.wuensche_umgesetzt ?? [],
      wuensche_nicht_umgesetzt: s.plan.wuensche_nicht_umgesetzt ?? [],
    },
  };
}
