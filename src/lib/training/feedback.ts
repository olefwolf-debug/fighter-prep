// Rückmeldung für „Plan anpassen“ – feste Auswahl + kurzer Freitext.
// Die Rückmeldung geht nur als Datenblock an die KI und kann nie Grenzen lockern.

import { z } from 'zod';

import { INPUT_LIMITS } from '@/config/input-limits';
import { sanitizeFreeText } from '@/lib/free-text';
import { msg } from '@/i18n';

export const TRAINING_FEEDBACK = [
  { key: 'volumen_hoch', label: msg('Volumen zu hoch'), prompt: 'Der Umfang ist zu hoch: weniger oder kürzere Zusatzeinheiten.' },
  {
    key: 'volumen_niedrig',
    label: msg('Volumen zu niedrig'),
    prompt: 'Der Umfang ist zu niedrig: etwas mehr Umfang ist gewünscht – aber nur bis zu den Grenzen der Eckdaten, nie darüber.',
  },
  { key: 'intensitaet_hoch', label: msg('Intensität zu hoch'), prompt: 'Die Einheiten sind zu anstrengend: Intensität senken.' },
  {
    key: 'intensitaet_niedrig',
    label: msg('Intensität zu niedrig'),
    prompt: 'Die Einheiten sind zu leicht: etwas höhere Intensität – aber nur bis zu den Grenzen der Eckdaten, nie darüber.',
  },
  { key: 'andere_uebungen', label: msg('Andere Übungen'), prompt: 'Andere Übungen wählen (gleiches Ziel, andere Auswahl).' },
  { key: 'andere_tage', label: msg('Andere Trainingstage'), prompt: 'Die Zusatzeinheiten auf andere Wochentage legen.' },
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
