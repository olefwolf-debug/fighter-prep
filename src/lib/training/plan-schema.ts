// Form der KI-Antwort für den Trainingsplan. Die KI MUSS genau dieses JSON liefern.

import { z } from 'zod';

export const SESSION_KINDS = ['kraft', 'ausdauer', 'intervalle', 'technik', 'mobilitaet', 'regeneration'] as const;

export const SESSION_KIND_LABEL: Record<(typeof SESSION_KINDS)[number], string> = {
  kraft: 'Kraft',
  ausdauer: 'Ausdauer',
  intervalle: 'Intervalle',
  technik: 'Technik',
  mobilitaet: 'Mobilität',
  regeneration: 'Regeneration',
};

export const TrainingPlanSchema = z.object({
  phases: z.array(
    z.object({
      phase: z.enum(['aufbau', 'spezifik', 'peak', 'taper']),
      focus: z.string().describe('Schwerpunkt der Phase in einem kurzen Satz'),
      explanation: z.string().describe('Warum diese Einheiten – 2 bis 4 Sätze, einfach erklärt'),
      sessions: z.array(
        z.object({
          day: z.enum(['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so']),
          title: z.string(),
          kind: z.enum(SESSION_KINDS),
          durationMin: z.number().int(),
          intensity: z.number().int().describe('1 (sehr leicht) bis 10 (maximal)'),
          equipment: z.array(z.string()).describe('Nur Einträge aus der erlaubten Ausrüstungsliste, wörtlich'),
          exercises: z.array(
            z.object({
              name: z.string(),
              dose: z.string().describe('z. B. "3 × 8 Wdh., 90 s Pause" oder "6 × 3 min, 1 min Pause"'),
            }),
          ),
          note: z.string().describe('Kurzer Hinweis, z. B. Technik-Tipp oder Alternative; sonst leer'),
        }),
      ),
    }),
  ),
  injuryNote: z.string().describe('Wie Verletzungen/Beschwerden berücksichtigt wurden; leer wenn keine angegeben'),
  generalTips: z.array(z.string()),
});

export type TrainingPlan = z.infer<typeof TrainingPlanSchema>;
export type PlanSession = TrainingPlan['phases'][number]['sessions'][number];
