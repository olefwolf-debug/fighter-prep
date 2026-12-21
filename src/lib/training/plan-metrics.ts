// Kennzahlen eines Trainingsplans (Paket 5): Wie stark ist er auf Grappling bzw. Schlag/Tritt ausgerichtet,
// und wie ähnlich sind zwei Pläne? Genutzt von den Tests (Unterscheidbarkeit) und von `npm run eval:plans`.
// Die Zuordnung der Methoden und Belegs-Gruppen zu „Grappling“ und „Schlag/Tritt“ ist App-Standard.

import type { MethodId } from '@/config/training-methods';
import { exerciseById, type EvidenceId } from '@/data/exercises';

import type { PlanExercise, TrainingPlan } from './plan-schema';

/** Typisch für Grappling: Griff, Halten, Zug, Tragen, Kampf-Bewegungen am Boden. */
const GRAPPLING_METHODS: readonly MethodId[] = ['griff_training', 'isometrie_halten'];
const GRAPPLING_EVIDENCE: readonly EvidenceId[] = ['griff', 'kraft_oberkoerper_zug', 'tragen', 'isometrie'];
/** Typisch für Schlag/Tritt: Rotation, Medizinball-Würfe, explosiver Oberkörper-Druck. */
const STRIKING_METHODS: readonly MethodId[] = ['rotation_explosiv', 'ballistik_medizinball'];
const STRIKING_EVIDENCE: readonly EvidenceId[] = ['rotation_medizinball', 'plyometrie_oberkoerper', 'kraft_oberkoerper_druck'];

export function planExerciseList(plan: TrainingPlan): PlanExercise[] {
  return plan.phases.flatMap((p) => p.sessions.flatMap((s) => s.exercises));
}

const isGrappling = (e: PlanExercise) => {
  const ev = exerciseById(e.exercise_id)?.evidenz;
  return GRAPPLING_METHODS.includes(e.methode) || (ev !== undefined && GRAPPLING_EVIDENCE.includes(ev));
};
const isStriking = (e: PlanExercise) => {
  const ev = exerciseById(e.exercise_id)?.evidenz;
  return STRIKING_METHODS.includes(e.methode) || (ev !== undefined && STRIKING_EVIDENCE.includes(ev));
};

export interface PlanMetrics {
  /** Anzahl Übungseinträge im ganzen Plan. */
  exercises: number;
  /** Anteil der Einträge mit Grappling-Bezug (0–1). */
  grapplingShare: number;
  /** Anteil der Einträge mit Schlag-/Tritt-Bezug (0–1). */
  strikingShare: number;
  /** Häufigkeit je Methode. */
  methods: Partial<Record<MethodId, number>>;
}

export function planMetrics(plan: TrainingPlan): PlanMetrics {
  const list = planExerciseList(plan);
  const n = list.length || 1;
  const methods: Partial<Record<MethodId, number>> = {};
  for (const e of list) methods[e.methode] = (methods[e.methode] ?? 0) + 1;
  return {
    exercises: list.length,
    grapplingShare: list.filter(isGrappling).length / n,
    strikingShare: list.filter(isStriking).length / n,
    methods,
  };
}

/** Ähnlichkeit zweier Pläne nach verwendeten Übungen (Jaccard, 0 = nichts gemeinsam, 1 = gleich). */
export function exerciseSimilarity(a: TrainingPlan, b: TrainingPlan): number {
  const A = new Set(planExerciseList(a).map((e) => e.exercise_id));
  const B = new Set(planExerciseList(b).map((e) => e.exercise_id));
  const union = new Set([...A, ...B]);
  if (union.size === 0) return 1;
  return [...A].filter((x) => B.has(x)).length / union.size;
}

/** Grenzwert der Tests: Pläne eines Schlag- und eines Grappling-Sportlers dürfen höchstens so ähnlich sein (App-Standard). */
export const MAX_CROSS_STYLE_SIMILARITY = 0.5;
