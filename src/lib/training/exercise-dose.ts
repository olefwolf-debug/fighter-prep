// Anzeige einer Planübung (neues Format): Name und Technik aus der Bibliothek, Dosierung aus den Parametern.
// Läuft in der App (nicht nur auf dem Server) – daher nur Bibliothek und Methoden-Namen, keine Prüf-Regeln.

import { TRAINING_METHODS } from '@/config/training-methods';
import { exerciseById, type Exercise } from '@/data/exercises';

import type { PlanExercise } from './plan-schema';

const secText = (s: number) => {
  if (s < 60 || s % 30 !== 0) return `${s} s`;
  const min = s / 60;
  return `${String(min).replace('.', ',')} Min.`;
};

/** Kurze Dosierung, z. B. "3 × 5 Wdh. · 80 % 1RM · 2 Wdh. in Reserve · Pause 3 Min." */
export function formatDose(e: PlanExercise): string {
  const parts: string[] = [];
  const sets = e.saetze;
  if (e.belastung_s !== null) parts.push(sets !== null ? `${sets} × ${secText(e.belastung_s)}` : secText(e.belastung_s));
  else if (e.wdh !== null) parts.push(sets !== null ? `${sets} × ${e.wdh} Wdh.` : `${e.wdh} Wdh.`);
  else if (e.halten_s !== null) parts.push(sets !== null ? `${sets} × ${e.halten_s} s halten` : `${e.halten_s} s halten`);
  else if (sets !== null) parts.push(`${sets} Sätze`);
  if (e.dauer_min !== null) parts.push(`${e.dauer_min} Min.`);
  if (e.last_prozent_1rm !== null) parts.push(`${e.last_prozent_1rm} % vom Maximum`);
  if (e.rir !== null) parts.push(`${e.rir} Wdh. in Reserve`);
  if (e.pause_s !== null) parts.push(`Pause ${secText(e.pause_s)}`);
  parts.push(`Intensität ${e.intensitaet}`);
  return parts.join(' · ');
}

export interface ExerciseDisplay {
  name: string;
  method: string;
  dose: string;
  /** Aus der Bibliothek – undefined, wenn die ID unbekannt ist. */
  exercise?: Exercise;
}

export function exerciseDisplay(e: PlanExercise): ExerciseDisplay {
  const exercise = exerciseById(e.exercise_id);
  return {
    name: exercise?.name_de ?? 'Unbekannte Übung',
    method: TRAINING_METHODS[e.methode]?.label ?? e.methode,
    dose: formatDose(e),
    exercise,
  };
}
