// Rückmeldung für „Plan anpassen“ – feste Auswahl + kurzer Freitext.
// Die Rückmeldung geht nur als Datenblock an die KI und kann nie Grenzen lockern.

import { z } from 'zod';

import { INPUT_LIMITS } from '@/config/input-limits';
import { sanitizeFreeText } from '@/lib/free-text';

export const TRAINING_FEEDBACK = [
  { key: 'volumen_hoch', label: 'Volumen zu hoch', prompt: 'Der Umfang ist zu hoch: weniger oder kürzere Zusatzeinheiten.' },
  {
    key: 'volumen_niedrig',
    label: 'Volumen zu niedrig',
    prompt: 'Der Umfang ist zu niedrig: etwas mehr Umfang ist gewünscht – aber nur bis zu den Grenzen der Eckdaten, nie darüber.',
  },
  { key: 'intensitaet_hoch', label: 'Intensität zu hoch', prompt: 'Die Einheiten sind zu anstrengend: Intensität senken.' },
  {
    key: 'intensitaet_niedrig',
    label: 'Intensität zu niedrig',
    prompt: 'Die Einheiten sind zu leicht: etwas höhere Intensität – aber nur bis zu den Grenzen der Eckdaten, nie darüber.',
  },
  { key: 'andere_uebungen', label: 'Andere Übungen', prompt: 'Andere Übungen wählen (gleiches Ziel, andere Auswahl).' },
  { key: 'andere_tage', label: 'Andere Trainingstage', prompt: 'Die Zusatzeinheiten auf andere Wochentage legen.' },
] as const;

/** Ernährungs-Rückmeldung – wird erst mit dem Ernährungsplan (Schritt 5) aktiv. */
export const NUTRITION_FEEDBACK = [
  { key: 'andere_gerichte', label: 'Andere Gerichte' },
  { key: 'weniger_kochen', label: 'Weniger Kochaufwand' },
  { key: 'budget', label: 'Günstiger (Budget)' },
  { key: 'praeferenzen', label: 'Vorlieben oder Allergien geändert' },
  { key: 'mahlzeiten', label: 'Andere Anzahl Mahlzeiten' },
] as const;

export type TrainingFeedbackKey = (typeof TRAINING_FEEDBACK)[number]['key'];
const FEEDBACK_KEYS = TRAINING_FEEDBACK.map((f) => f.key) as [TrainingFeedbackKey, ...TrainingFeedbackKey[]];

/** Bereinigt auch auf dem Server: Text wird gekürzt und von unsichtbaren Zeichen befreit. */
export const PlanFeedbackSchema = z.object({
  options: z.array(z.enum(FEEDBACK_KEYS)).max(FEEDBACK_KEYS.length),
  text: z.preprocess((v) => sanitizeFreeText(v, INPUT_LIMITS.note), z.string().max(INPUT_LIMITS.note)),
});

export type PlanFeedback = z.infer<typeof PlanFeedbackSchema>;

export const feedbackIsEmpty = (f: PlanFeedback | null | undefined) => !f || (f.options.length === 0 && !f.text.trim());
