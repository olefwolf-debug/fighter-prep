// Vorauswahl der Übungen für einen Kämpfer – im Code, nicht in der KI.
// Die KI bekommt später (Paket 4) nur diese gefilterte, gekürzte Liste.

import type { BodyRegion } from '@/config/injury-regions';
import { methodFor, type MethodId } from '@/config/training-methods';
import { EXERCISES, type Ausruestung, type Exercise, type Relevanz, type Schwierigkeit } from '@/data/exercises';
import type { Comeback, Experience, FighterProfile, Sport } from '@/types/profile';

import { injuredRegions } from './rules';

/** Immer verfügbar: Körpergewicht und Laufen draußen (APP_STANDARD). */
const ALWAYS: readonly Ausruestung[] = ['keine', 'Laufen'];

/** Profil-Ausrüstung (Formular) → Ausrüstung der Bibliothek. */
const PROFILE_EQUIPMENT: Record<string, readonly Ausruestung[]> = {
  'Nur Körpergewicht': [],
  Kurzhanteln: ['Kurzhanteln'],
  Langhantel: ['Langhantel'],
  Kettlebell: ['Kettlebell'],
  Springseil: ['Springseil'],
  Sandsack: ['Sandsack'],
  Klimmzugstange: ['Klimmzugstange'],
  Medizinball: ['Medizinball'],
  Widerstandsband: ['Widerstandsband'],
  'Seil / Handtuch': ['Seil/Tuch'],
  Rudergerät: ['Rudergerät'],
  'Assault Bike': ['Assault Bike'],
  'Laufband / Ergometer': ['Fahrrad-Ergometer'],
  // Was in fast jedem Studio steht (APP_STANDARD) – kein Sandsack, kein Assault Bike, kein Springseil.
  'Komplettes Fitnessstudio': ['Kurzhanteln', 'Langhantel', 'Kettlebell', 'Klimmzugstange', 'Widerstandsband', 'Medizinball', 'Seil/Tuch', 'Fahrrad-Ergometer', 'Rudergerät'],
};

/** Welche Bibliotheks-Ausrüstung steht zur Verfügung? Unbekannte Freitexte zählen nicht. */
export function availableEquipment(profileEquipment: readonly string[]): Set<Ausruestung> {
  const set = new Set<Ausruestung>(ALWAYS);
  for (const e of profileEquipment) for (const a of PROFILE_EQUIPMENT[e] ?? []) set.add(a);
  return set;
}

export interface ExerciseFilterInput {
  sport: Sport;
  equipment: readonly string[];
  injuries: readonly BodyRegion[];
  experience: Experience;
  age: number;
  comeback?: Comeback | null;
  /** Mindest-Relevanz für die Sportart (Standard 1). */
  minRelevance?: Relevanz;
}

export const YOUTH_AGE = 18;

/** Höchste erlaubte Schwierigkeit: Anfänger 2, Wiedereinstieg nach Verletzung/Krankheit oder ≥ 1 Monat Pause 2, sonst 3 (APP_STANDARD). */
export function maxDifficulty(experience: Experience, comeback?: Comeback | null): Schwierigkeit {
  if (experience === 'anfaenger') return 2;
  if (comeback && (comeback.reason !== 'sonstiges' || !['unter2w', '2bis4w'].includes(comeback.pause))) return 2;
  return 3;
}

/** Methoden der Übung, die für Erfahrung und Alter erlaubt sind (Ersatzmethode nur, wenn die Übung sie auch kann). */
export function allowedMethods(e: Exercise, experience: Experience, age: number): MethodId[] {
  const out = new Set<MethodId>();
  for (const id of e.methoden) {
    const m = methodFor(id, experience, age);
    if (m && e.methoden.includes(m.id)) out.add(m.id);
  }
  return [...out];
}

export interface FilteredExercise {
  exercise: Exercise;
  methods: MethodId[];
}

/** Passende Übungen: Sportart, Ausrüstung, Beschwerden, Schwierigkeit, Wiedereinstieg, Jugend, Methoden. */
export function filterExercises(f: ExerciseFilterInput): FilteredExercise[] {
  const have = availableEquipment(f.equipment);
  const maxDiff = maxDifficulty(f.experience, f.comeback);
  const minRel = f.minRelevance ?? 1;
  const youth = f.age < YOUTH_AGE;
  const out: FilteredExercise[] = [];
  for (const e of EXERCISES) {
    if (e.sport_relevanz[f.sport] < minRel) continue;
    if (!e.ausruestung.every((a) => have.has(a))) continue;
    if (e.gegenanzeigen.some((r) => f.injuries.includes(r))) continue;
    if (e.schwierigkeit > maxDiff) continue;
    if (youth && !e.geeignet_jugendliche) continue;
    const methods = allowedMethods(e, f.experience, f.age);
    if (methods.length === 0) continue;
    out.push({ exercise: e, methods });
  }
  return out;
}

/** Filter direkt aus dem Profil. Unbekannte Sportart → leere Liste. */
export function filterForProfile(profile: FighterProfile, minRelevance: Relevanz = 1): FilteredExercise[] {
  const sport = profile.sport as Sport;
  if (!EXERCISES[0] || EXERCISES[0].sport_relevanz[sport] === undefined) return [];
  return filterExercises({
    sport,
    equipment: profile.equipment,
    injuries: injuredRegions(profile),
    experience: profile.experience ?? 'fortgeschritten',
    age: profile.age,
    comeback: profile.comeback ?? null,
    minRelevance,
  });
}

/** Gekürzte Liste für die KI: nur ID, Name, erlaubte Methoden, Relevanz. */
export function shortList(list: readonly FilteredExercise[], sport: Sport): { id: string; name: string; methoden: MethodId[]; relevanz: Relevanz }[] {
  return list.map(({ exercise, methods }) => ({ id: exercise.id, name: exercise.name_de, methoden: methods, relevanz: exercise.sport_relevanz[sport] }));
}

/**
 * Welcher Ausrüstungs-Eintrag des Profils deckt diese Bibliotheks-Ausrüstung ab? (Für das Feld „equipment“ im Plan.)
 * 'keine' und 'Laufen' → „Nur Körpergewicht“. Nicht vorhanden → null.
 */
export function profileEquipmentFor(a: Ausruestung, profileEquipment: readonly string[], bodyweight: string): string | null {
  if ((ALWAYS as readonly string[]).includes(a)) return bodyweight;
  const exact = profileEquipment.find((e) => e !== 'Komplettes Fitnessstudio' && (PROFILE_EQUIPMENT[e] ?? []).includes(a));
  if (exact) return exact;
  return profileEquipment.includes('Komplettes Fitnessstudio') && PROFILE_EQUIPMENT['Komplettes Fitnessstudio'].includes(a)
    ? 'Komplettes Fitnessstudio'
    : null;
}
