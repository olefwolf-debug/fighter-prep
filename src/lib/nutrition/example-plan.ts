// Beispiel-Ernährungsplan ohne KI: für die Vorschau-Seite (kein Server) und für Tests.
// Je Tag ein Eiweiß-, Kohlenhydrat- und Fett-Lebensmittel plus Gemüse; die Mengen löst der Code so,
// dass Eiweiß, Kohlenhydrate und Fett des Tagesziels genau getroffen werden.

import { FOOD_BY_ID, foodsForProfile, type Food } from '@/data/foods';
import type { FighterProfile } from '@/types/profile';

import type { NutritionWeek } from './day-targets';
import type { NutritionPlan } from './plan-schema';

const PROTEINS = ['haehnchenbrust', 'putenbrust', 'thunfisch_dose', 'kabeljau', 'rindersteak', 'seelachs', 'garnelen', 'eiklar', 'griech_joghurt_mager', 'huettenkaese', 'tofu', 'tempeh', 'edamame', 'rote_linsen', 'linsen', 'kichererbsen', 'schwarze_bohnen'];
const CARBS = ['reis', 'nudeln', 'haferflocken', 'quinoa', 'couscous', 'bulgur', 'vollkornreis', 'hirse', 'kartoffeln'];
const VEG = ['brokkoli', 'paprika_rot', 'zucchini', 'spinat', 'karotten', 'blumenkohl', 'gruene_bohnen', 'tomaten'];
const FATS = ['olivenoel', 'rapsoel', 'kokosoel'];
const VEG_G = 100;

const MEAL_NAMES: Record<number, string[]> = {
  4: ['Frühstück', 'Mittagessen', 'Snack', 'Abendessen'],
  5: ['Frühstück', 'Snack am Vormittag', 'Mittagessen', 'Snack', 'Abendessen'],
  6: ['Frühstück', 'Snack am Vormittag', 'Mittagessen', 'Snack', 'Abendessen', 'Spätmahlzeit'],
};

function solve3(m: number[][], r: number[]): number[] {
  const det = (a: number[][]) =>
    a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const d = det(m);
  return [0, 1, 2].map((c) => det(m.map((row, i) => row.map((v, j) => (j === c ? r[i] : v)))) / d);
}

/** Erstes passendes erlaubtes Lebensmittel; sonst irgendein erlaubtes der Gruppe – nie ein verbotenes. */
const pick = (ids: string[], allowed: Food[], group: Food['gruppe'], i: number): Food => {
  const ok = ids.filter((id) => allowed.some((f) => f.id === id));
  if (ok.length) return FOOD_BY_ID.get(ok[i % ok.length])!;
  const same = allowed.filter((f) => f.gruppe === group).sort((a, b) => b.pro100g.protein - a.pro100g.protein);
  return same[i % same.length] ?? allowed[i % allowed.length];
};

export function examplePlan(profile: FighterProfile, week: NutritionWeek): NutritionPlan {
  const allowed = foodsForProfile(profile.nutrition).foods;
  const n = week.mealsPerDay;
  return {
    tage: week.days.map((d, i) => {
      const foods = [pick(PROTEINS, allowed, 'protein', i), pick(CARBS, allowed, 'kohlenhydrate', i), pick(FATS, allowed, 'fett', i)];
      const veg = pick(VEG, allowed, 'gemuese', i);
      const v = veg.pro100g;
      const rest = [
        d.targets.proteinG - (v.protein * VEG_G * n) / 100,
        d.targets.carbsG - (v.kh * VEG_G * n) / 100,
        d.targets.fatG - (v.fett * VEG_G * n) / 100,
      ];
      const per = foods.map((f) => f.pro100g);
      const grams = solve3([per.map((p) => p.protein / 100), per.map((p) => p.kh / 100), per.map((p) => p.fett / 100)], rest).map((g) => Math.max(0, g));
      const names = MEAL_NAMES[n] ?? MEAL_NAMES[4];
      return {
        tag: d.day,
        mahlzeiten: names.slice(0, n).map((name) => ({
          name,
          zeitpunkt: '–',
          gericht: `${foods[0].name} mit ${foods[1].name} und ${veg.name}`,
          zubereitung: 'Beispielplan der Vorschau: Alles garen, mit etwas Öl und Gewürzen abschmecken.',
          zutaten: [
            ...foods.map((f, j) => ({ food_id: f.id, gramm: Math.round(grams[j] / n) })).filter((z) => z.gramm > 0),
            { food_id: veg.id, gramm: VEG_G },
          ],
        })),
      };
    }),
    tipps: ['Dies ist ein Beispielplan der Vorschau. Der echte Plan wird von der KI erstellt und vom Code geprüft.'],
    wuensche_umgesetzt: [],
    wuensche_nicht_umgesetzt: [],
  };
}
