// Rückmeldung für „Ernährungsplan anpassen“ – feste Auswahl + kurzer Freitext.
// Geht nur als Datenblock an die KI und kann nie Ziele oder Grenzen ändern.
// Allergien, Vorlieben, Ernährungsform und Mahlzeitenzahl werden unter „Meine Daten bearbeiten“ geändert (dauerhaft).
// „Keine Resultate“ ist bewusst KEINE Option: Die Kalorienziele passt nur der Code an (Entscheidung Ole, 21.12.2026).

import { z } from 'zod';

import { INPUT_LIMITS } from '@/config/input-limits';
import { sanitizeFreeText } from '@/lib/free-text';
import { msg } from '@/i18n';

export const NUTRITION_FEEDBACK = [
  { key: 'andere_gerichte', label: msg('Andere Gerichte'), prompt: 'Andere Gerichte wählen (gleiche Ziele, andere Auswahl).' },
  { key: 'weniger_kochen', label: msg('Weniger Kochaufwand'), prompt: 'Weniger Kochaufwand: einfachere, schnellere Gerichte, mehr Vorkochen und Reste.' },
  { key: 'budget', label: msg('Günstiger'), prompt: 'Günstiger: preiswerte Grundnahrungsmittel bevorzugen (z. B. Haferflocken, Hülsenfrüchte, Eier, Saisongemüse, Tiefkühlware).' },
  { key: 'abwechslung', label: msg('Mehr Abwechslung'), prompt: 'Mehr Abwechslung: weniger Wiederholungen über die Woche.' },
  { key: 'weniger_zutaten', label: msg('Weniger Zutaten'), prompt: 'Weniger verschiedene Zutaten pro Woche, damit der Einkauf einfacher wird (Abwechslungs-Untergrenze trotzdem einhalten).' },
] as const;

export type NutritionFeedbackKey = (typeof NUTRITION_FEEDBACK)[number]['key'];
const KEYS = NUTRITION_FEEDBACK.map((f) => f.key) as [NutritionFeedbackKey, ...NutritionFeedbackKey[]];

export const NutritionFeedbackSchema = z.object({
  options: z.array(z.enum(KEYS)).max(KEYS.length),
  text: z.preprocess((v) => sanitizeFreeText(v, INPUT_LIMITS.note), z.string().max(INPUT_LIMITS.note)),
});

export type NutritionFeedback = z.infer<typeof NutritionFeedbackSchema>;

export const nutritionFeedbackIsEmpty = (f: NutritionFeedback | null | undefined) => !f || (f.options.length === 0 && !f.text.trim());
