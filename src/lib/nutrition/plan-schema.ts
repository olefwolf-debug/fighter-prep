// Antwortformat der KI für den Ernährungsplan. Die KI nennt nur Lebensmittel-IDs und Gramm –
// Namen und Nährwerte kommen aus der Lebensmittel-Liste, gerechnet wird im Code.

import { z } from 'zod';

export const WEEKDAYS = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'] as const;

export const NutritionItemSchema = z.object({
  food_id: z.string().describe('ID aus <lebensmittel>, wörtlich'),
  gramm: z.number().int().describe('Menge in Gramm, so wie in <lebensmittel> angegeben gewogen (roh, trocken, abgetropft oder fertig)'),
});

export const NutritionMealSchema = z.object({
  name: z.string().describe('z. B. Frühstück, Mittagessen, Snack, Abendessen'),
  zeitpunkt: z.string().describe('Uhrzeit oder Bezug zum Training, z. B. "07:30" oder "nach dem Training (ca. 20:15)"'),
  gericht: z.string().describe('Kurzer Name des Gerichts'),
  zubereitung: z.string().describe('1–3 kurze Sätze, einfach'),
  zutaten: z.array(NutritionItemSchema),
});

export const NutritionPlanSchema = z.object({
  tage: z.array(
    z.object({
      tag: z.enum(WEEKDAYS),
      mahlzeiten: z.array(NutritionMealSchema),
    }),
  ),
  tipps: z.array(z.string()).describe('2–5 kurze, praktische Tipps (z. B. Vorkochen, Trinken)'),
  wuensche_umgesetzt: z.array(z.string()),
  wuensche_nicht_umgesetzt: z.array(z.string()),
});

export type NutritionPlan = z.infer<typeof NutritionPlanSchema>;
export type NutritionMeal = NutritionPlan['tage'][number]['mahlzeiten'][number];
