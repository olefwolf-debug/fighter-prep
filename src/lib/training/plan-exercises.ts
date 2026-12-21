// Paket 4: Was die KI pro Anfrage auswählen darf – Übungen, Methoden je Phase, Pflicht-Schwerpunkte der Sportart.
// Dieselben Funktionen nutzt die Prüfung (validate-plan.ts). So bekommt die KI nie etwas angeboten, das der Code ablehnt.

import { SPORT_FIT, type PhaseKey } from '@/config/training-config';
import { METHOD_IDS, TRAINING_METHODS, methodFor, type MethodId, type TrainingMethod } from '@/config/training-methods';
import { QUALITY_LABELS, SPORT_PROFILES, type Quality } from '@/config/sport-profiles';
import { findTerms } from '@/lib/safety';
import { isKnownSport, type FighterProfile } from '@/types/profile';

import { filterForProfile, preferBetterEvidence, type FilteredExercise } from './exercise-filter';
import type { TrainingPhase } from './phases';
import { avoidedExercises } from './rules';

/**
 * Gefilterte Übungen für diesen Kämpfer (Sportart, Ausrüstung, Beschwerden, Erfahrung, Alter) – ohne Namen mit gesperrten Begriffen.
 * Schwach belegte Übungen nur ohne besser belegte Alternative – erst NACH der Namenssperre geprüft, damit die Alternative wirklich verfügbar ist.
 */
export function planExercises(profile: FighterProfile): FilteredExercise[] {
  const avoidTerms = avoidedExercises(profile).flatMap((a) => a.terms);
  const allowed = filterForProfile(profile, 1, false).filter((f) => findTerms(f.exercise.name_de, avoidTerms).length === 0);
  return isKnownSport(profile.sport) ? preferBetterEvidence(allowed, profile.sport) : allowed;
}

const experienceOf = (p: FighterProfile) => p.experience ?? 'fortgeschritten';

/** Ist die Methode selbst (ohne Ersatz) für Erfahrung und Alter erlaubt? */
export function methodAllowedFor(id: MethodId, profile: FighterProfile): boolean {
  return methodFor(id, experienceOf(profile), profile.age)?.id === id;
}

/** Methoden, die in dieser Phase erlaubt sind: Erfahrung/Alter, Phase der Methode, Mindest-Intensität ≤ Phasen-Grenze. */
export function methodsForPlanPhase(profile: FighterProfile, phase: Pick<TrainingPhase, 'key' | 'limits'>): TrainingMethod[] {
  return METHOD_IDS.map((id) => TRAINING_METHODS[id]).filter(
    (m) => methodAllowedFor(m.id, profile) && m.phases.includes(phase.key) && m.params.intensity[0] <= phase.limits.maxIntensity,
  );
}

export interface RequiredQuality {
  quality: Quality;
  label: string;
  /** Jede dieser Methoden zählt als „abgedeckt“. */
  methods: MethodId[];
}

/**
 * Pflicht-Schwerpunkte der Sportart: Qualitäten mit höchster Gewichtung, für die mindestens eine Methode
 * (nach Erfahrung/Alter, ggf. Ersatzmethode) in einer Belastungsphase des Plans (SPORT_FIT.qualityPhases) möglich ist UND eine passende Übung existiert.
 */
export function requiredQualities(profile: FighterProfile, phases: Pick<TrainingPhase, 'key' | 'limits'>[], list: readonly FilteredExercise[]): RequiredQuality[] {
  if (!isKnownSport(profile.sport)) return [];
  const sp = SPORT_PROFILES[profile.sport];
  const qualityPhases = SPORT_FIT.qualityPhases.value as readonly PhaseKey[];
  const loadPhases = phases.filter((ph) => qualityPhases.includes(ph.key));
  const out: RequiredQuality[] = [];
  for (const [q, w] of Object.entries(sp.qualities) as [Quality, { weight: number }][]) {
    if (w.weight < SPORT_FIT.topQualityWeight.value) continue;
    const mapped = new Set<MethodId>();
    for (const id of sp.methods.byQuality[q] ?? []) {
      const m = methodFor(id, experienceOf(profile), profile.age);
      if (m) mapped.add(m.id);
    }
    const possible = [...mapped].filter(
      (id) =>
        loadPhases.some((ph) => methodsForPlanPhase(profile, ph).some((m) => m.id === id)) && list.some((f) => f.methods.includes(id)),
    );
    if (possible.length > 0) out.push({ quality: q, label: QUALITY_LABELS[q], methods: possible });
  }
  return out;
}

/** Phasen, in denen eine Methode erlaubt ist (für Prompt und Fehlermeldungen). */
export function phasesForMethod(profile: FighterProfile, id: MethodId, phases: Pick<TrainingPhase, 'key' | 'limits'>[]): PhaseKey[] {
  return phases.filter((ph) => methodsForPlanPhase(profile, ph).some((m) => m.id === id)).map((ph) => ph.key);
}
