// Beispiel-Ernährungsplan ohne KI: für die Vorschau-Seite (kein Server) und für Tests.
// Je Tag ein Eiweiß-, Kohlenhydrat- und Fett-Lebensmittel plus Gemüse; die Mengen löst der Code so,
// dass Eiweiß, Kohlenhydrate und Fett des Tagesziels genau getroffen werden.

import { FOOD_BY_ID, foodsForProfile, type Food } from '@/data/foods';
import type { FighterProfile } from '@/types/profile';

import { NUTRITION_PLAN } from '@/config/safety-config';

import type { NutritionDay, NutritionWeek } from './day-targets';
import type { NutritionMeal, NutritionPlan } from './plan-schema';
import { lang, msg, t } from '@/i18n';

const PROTEINS = ['haehnchenbrust', 'putenbrust', 'thunfisch_dose', 'kabeljau', 'rindersteak', 'seelachs', 'garnelen', 'eiklar', 'griech_joghurt_mager', 'huettenkaese', 'tofu', 'tempeh', 'edamame', 'rote_linsen', 'linsen', 'kichererbsen', 'schwarze_bohnen'];
const CARBS = ['reis', 'nudeln', 'haferflocken', 'quinoa', 'couscous', 'bulgur', 'vollkornreis', 'hirse', 'kartoffeln'];
const VEG = ['brokkoli', 'paprika_rot', 'zucchini', 'spinat', 'karotten', 'blumenkohl', 'gruene_bohnen', 'tomaten'];
const FATS = ['olivenoel', 'rapsoel', 'kokosoel'];
const VEG_G = 100;

const MEAL_NAMES: Record<number, string[]> = {
  4: [msg('Frühstück'), msg('Mittagessen'), msg('Snack'), msg('Abendessen')],
  5: [msg('Frühstück'), msg('Snack am Vormittag'), msg('Mittagessen'), msg('Snack'), msg('Abendessen')],
  6: [msg('Frühstück'), msg('Snack am Vormittag'), msg('Mittagessen'), msg('Snack'), msg('Abendessen'), msg('Spätmahlzeit')],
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

/** Ballaststoffarmer Tag vor dem Wiegen: Eiweißquelle, weißer Reis (falls Kohlenhydrate übrig sind), Öl, wenig Gemüse. */
function lowFiberMeals(d: NutritionDay, allowed: Food[], names: string[], i: number): NutritionMeal[] {
  const n = names.length;
  const lean = allowed.filter((f) => f.gruppe === 'protein' && f.pro100g.protein >= 15 && f.pro100g.kh <= 5 && (f.pro100g.natrium_mg ?? 0) <= 100 && f.herkunft !== 'pflanzlich');
  // Ohne Fleisch und Fisch: mehrere Eiweißquellen mischen, sonst werden es zu viele Ballaststoffe (Tofu) oder zu viel Natrium (Ei).
  const eggs = allowed.some((f) => f.id === 'ei');
  // Tag mit normal vielen Kohlenhydraten: Der Reis bringt schon Ballaststoffe mit, darum ohne Tofu (wenn möglich) und ein Drittel aus Süßem.
  const manyCarbs = d.fight?.carbs === 'normal';
  const sources = [...(eggs ? ['ei', 'eiklar'] : ['mozzarella_light']), 'griech_joghurt_mager', 'tofu'].filter((id) => allowed.some((f) => f.id === id));
  const mix = (manyCarbs && sources.length > 2 ? sources.filter((id) => id !== 'tofu') : sources).map((id) => FOOD_BY_ID.get(id)!);
  const rest = allowed.filter((f) => f.gruppe === 'protein');
  const proteins = lean.length ? [lean[i % lean.length]] : mix.length ? mix : [rest[i % rest.length]];
  // Jede Quelle liefert gleich viel Eiweiß: Gramm je 1 g Eiweiß insgesamt.
  const per = proteins.map((f) => 100 / f.pro100g.protein / proteins.length);
  const p = proteins[0];
  const rice = pick(['reis', 'reisnudeln'], allowed, 'kohlenhydrate', 0);
  const oil = pick(FATS, allowed, 'fett', i);
  const veg = pick(['zucchini', 'gurke', 'tomaten'], allowed, 'gemuese', i);
  const V = 25;
  const of = (f: Food, g: number) => [(f.pro100g.protein * g) / 100, (f.pro100g.kh * g) / 100, (f.pro100g.fett * g) / 100];
  const v = of(veg, V * n);
  const want = [d.targets.proteinG - v[0], d.targets.carbsG - v[1], d.targets.fatG - v[2]];
  const mixed = proteins.map((f, j) => of(f, per[j])).reduce((s, x) => s.map((y, r) => y + x[r]), [0, 0, 0]);
  const sweet = manyCarbs ? ['honig', 'ahornsirup', 'marmelade'].map((id) => allowed.find((f) => f.id === id)).find((f) => f) : undefined;
  // Gramm Süßes je 1 g Reis, sodass ein Drittel der Kohlenhydrate daraus kommt.
  const sweetPer = sweet ? rice.pro100g.kh / 2 / sweet.pro100g.kh : 0;
  const starch = sweet ? of(rice, 1).map((x, r) => x + of(sweet, sweetPer)[r]) : of(rice, 1);
  const cols = [mixed, starch, of(oil, 1)];
  const [a, b, c] = solve3([0, 1, 2].map((r) => cols.map((x) => x[r])), want).map((g) => Math.max(0, g));
  return names.map((name) => ({
    name,
    zeitpunkt: '–',
    gericht: t('{0} mit {1}', t(p.name), inDish(b > 0 ? rice : veg)),
    zubereitung: t('Beispielplan der Vorschau: Alles weich garen, Öl dazugeben, mit Kräutern würzen.'),
    zutaten: [...proteins.map((f, j) => [f, (a * per[j]) / n]), [rice, b / n], ...(sweet ? [[sweet, (b * sweetPer) / n]] : []), [oil, c / n], [veg, V]].map(([f, g]) => ({ food_id: (f as Food).id, gramm: Math.round(g as number) })).filter((z) => z.gramm > 0),
  }));
}

/** Name mitten im Satz: auf Englisch und Spanisch klein („… with brown rice“), außer Eigennamen. */
function inDish(food: Food): string {
  const name = t(food.name);
  return lang() === 'de' || /^(Greek|Alaska|Brazil|Brussels|Chinese)\b/.test(name) ? name : name[0].toLowerCase() + name.slice(1);
}

/** Snack vor dem Training: etwa 25 g Kohlenhydrate aus dem ersten passenden Lebensmittel. */
function quickSnack(d: NutritionDay, allowed: Food[]): { meal: NutritionMeal; food: Food; grams: number } | null {
  if (!d.quickCarbs) return null;
  const food = pick(['banane', 'honig', 'marmelade', 'reiswaffeln'], allowed, 'obst', 0);
  const grams = Math.round(2500 / Math.max(5, food.pro100g.kh));
  return {
    food,
    grams,
    meal: {
      name: NUTRITION_PLAN.quickCarbs.mealName,
      zeitpunkt: t('{0} Min. vor dem Training', NUTRITION_PLAN.quickCarbs.minutesBefore.join('–')),
      gericht: t(food.name),
      zubereitung: t('Beispielplan der Vorschau: So essen, wie es ist.'),
      zutaten: [{ food_id: food.id, gramm: grams }],
    },
  };
}

export function examplePlan(profile: FighterProfile, week: NutritionWeek): NutritionPlan {
  const allowed = foodsForProfile(profile.nutrition).foods;
  const n = week.mealsPerDay;
  return {
    tage: week.days.map((full, i) => {
      const snack = quickSnack(full, allowed);
      const s = snack ? snack.food.pro100g : null;
      const share = snack ? snack.grams / 100 : 0;
      // Der Snack zählt zu den Tageszielen: Die Mahlzeiten liefern den Rest.
      const d = s
        ? { ...full, targets: { ...full.targets, proteinG: full.targets.proteinG - s.protein * share, carbsG: full.targets.carbsG - s.kh * share, fatG: full.targets.fatG - s.fett * share } }
        : full;
      const extra = snack ? [snack.meal] : [];
      if (d.fight?.cut) return { tag: d.day, mahlzeiten: [...lowFiberMeals(d, allowed, (MEAL_NAMES[n] ?? MEAL_NAMES[4]).slice(0, n), i), ...extra] };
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
        mahlzeiten: [...names.slice(0, n).map((name) => ({
          name,
          zeitpunkt: '–',
          gericht: t('{0} mit {1} und {2}', t(foods[0].name), inDish(foods[1]), inDish(veg)),
          zubereitung: t('Beispielplan der Vorschau: Alles garen, mit etwas Öl und Gewürzen abschmecken.'),
          zutaten: [
            ...foods.map((f, j) => ({ food_id: f.id, gramm: Math.round(grams[j] / n) })).filter((z) => z.gramm > 0),
            { food_id: veg.id, gramm: VEG_G },
          ],
        })), ...extra],
      };
    }),
    tipps: [t('Dies ist ein Beispielplan der Vorschau. Der echte Plan wird von der KI erstellt und vom Code geprüft.')],
    wuensche_umgesetzt: [],
    wuensche_nicht_umgesetzt: [],
  };
}
