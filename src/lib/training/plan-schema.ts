// Form der KI-Antwort für den Trainingsplan. Die KI MUSS genau dieses JSON liefern.
// Seit Paket 4: Jede Übung ist nur eine ID aus der Übungsbibliothek + Methode + Parameter.
// Namen, Beschreibung und Technik-Hinweise zeigt die App aus der Bibliothek (src/data/exercises), nie aus dem KI-Text.

import { z } from 'zod';

import { PHASE_KEYS } from '@/config/training-config';
import { METHOD_IDS } from '@/config/training-methods';

import { SESSION_KINDS } from './session-kinds';

export { SESSION_KINDS };

const param = (what: string) => z.number().int().nullable().describe(`${what}; null, wenn die Methode diesen Parameter nicht hat`);

export const PlanExerciseSchema = z.object({
  exercise_id: z.string().describe('ID aus <uebungen>, wörtlich'),
  methode: z.enum(METHOD_IDS).describe('Eine Methode, die bei der Übung in <uebungen> steht und in dieser Phase erlaubt ist'),
  saetze: param('Sätze bzw. Durchgänge'),
  wdh: param('Wiederholungen pro Satz (bei Seitenwechsel pro Seite)'),
  halten_s: param('Halten in Sekunden'),
  belastung_s: param('Belastung pro Durchgang in Sekunden (Intervalle)'),
  pause_s: param('Pause zwischen Sätzen bzw. Durchgängen in Sekunden'),
  dauer_min: param('Gesamtdauer in Minuten (Ausdauer, Mobilität)'),
  last_prozent_1rm: param('Last in % des Maximums (nur Lasten-Übungen, sonst null)'),
  rir: param('Wiederholungen in Reserve'),
  intensitaet: z.number().int().describe('1 (sehr leicht) bis 10 (maximal), im Bereich der Methode'),
});

export const TrainingPlanSchema = z.object({
  phases: z.array(
    z.object({
      phase: z.enum(PHASE_KEYS),
      focus: z.string().describe('Schwerpunkt der Phase in einem kurzen Satz'),
      explanation: z.string().describe('Warum diese Einheiten – 2 bis 4 Sätze, einfach erklärt'),
      sessions: z.array(
        z.object({
          day: z.enum(['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so']),
          startTime: z.string().describe('Startzeit HH:MM, komplett in einem freien Zeitfenster'),
          title: z.string(),
          kind: z.enum(SESSION_KINDS),
          durationMin: z.number().int(),
          intensity: z.number().int().describe('1 (sehr leicht) bis 10 (maximal)'),
          equipment: z.array(z.string()).describe('Nur Einträge aus der erlaubten Ausrüstungsliste, wörtlich'),
          exercises: z.array(PlanExerciseSchema),
          note: z.string().describe('Kurzer Hinweis, z. B. Reihenfolge oder Alternative; sonst leer'),
        }),
      ),
    }),
  ),
  injuryNote: z.string().describe('Wie Verletzungen/Beschwerden berücksichtigt wurden; leer wenn keine angegeben'),
  generalTips: z.array(z.string()),
  wuensche_umgesetzt: z
    .array(z.string())
    .describe('Welche Wünsche aus <nutzer_wuensche> bzw. <rueckmeldung> umgesetzt wurden – kurze, neutrale Stichpunkte; leer, wenn keine'),
  wuensche_nicht_umgesetzt: z
    .array(z.string())
    .describe('Welche Wünsche NICHT umgesetzt wurden, jeweils mit kurzem Grund – neutral formuliert, ohne verbotene Mittel oder Methoden beim Namen zu nennen; leer, wenn keine'),
});

export type TrainingPlan = z.infer<typeof TrainingPlanSchema>;
export type PlanSession = TrainingPlan['phases'][number]['sessions'][number];
export type PlanExercise = z.infer<typeof PlanExerciseSchema>;

// ---------------------------------------------------------------------------------------------
// Alte gespeicherte Pläne (vor Paket 4): Übungen als freier Text { name, dose }.
// Sie werden weiter angezeigt (als „Alter Plan – neu erstellen“), aber nie mehr erzeugt oder geprüft.
// ---------------------------------------------------------------------------------------------

export interface LegacyExercise {
  name: string;
  dose: string;
}
export type AnyExercise = PlanExercise | LegacyExercise;
export type DisplaySession = Omit<PlanSession, 'exercises'> & { exercises: AnyExercise[] };
export type DisplayPlan = Omit<TrainingPlan, 'phases'> & {
  phases: (Omit<TrainingPlan['phases'][number], 'sessions'> & { sessions: DisplaySession[] })[];
};

export const isLegacyExercise = (e: AnyExercise): e is LegacyExercise => typeof (e as PlanExercise).exercise_id !== 'string';

/** Alter Plan = mindestens eine Übung im alten Textformat. */
export function isLegacyPlan(plan: DisplayPlan): boolean {
  return plan.phases.some((p) => p.sessions.some((s) => s.exercises.some(isLegacyExercise)));
}
