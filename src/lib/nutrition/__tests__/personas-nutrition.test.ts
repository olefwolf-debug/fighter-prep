// Schritt 5.6: Ernährungsteil mit allen Testpersonen und typischen Varianten prüfen (ohne KI).

import { FOOD_BY_ID, foodsForProfile } from '@/data/foods';
import { currentWeekPlan } from '@/lib/nutrition/current-week';
import { dietHints } from '@/lib/nutrition/diet-hints';
import { examplePlan } from '@/lib/nutrition/example-plan';
import { buildNutritionUserPrompt } from '@/lib/nutrition/prompt';
import { buildShoppingList } from '@/lib/nutrition/shopping-list';
import { checkNutritionPlan, maxGramsFor } from '@/lib/nutrition/validate-plan';
import { inFightWeek, weekTargets } from '@/lib/nutrition/week-targets';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import type { FighterProfile } from '@/types/profile';
import { PERSONAS } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
type N = Partial<FighterProfile['nutrition']>;

const VARIANTS: { name: string; n: N; extra?: Partial<FighterProfile> }[] = [
  { name: 'alles', n: { diet: 'omnivor' } },
  { name: 'vegan', n: { diet: 'vegan' } },
  { name: 'vegetarisch', n: { diet: 'vegetarisch' } },
  { name: 'pescetarisch', n: { diet: 'pescetarisch' } },
  { name: 'halal', n: { diet: 'halal' } },
  { name: 'Laktose', n: { diet: 'omnivor', intolerances: ['Laktose'] } },
  { name: 'Nüsse + Erdnüsse', n: { diet: 'omnivor', intolerances: ['Nüsse', 'Erdnüsse'] } },
  { name: 'Gluten', n: { diet: 'omnivor', intolerances: ['Gluten'] } },
  { name: 'vegan + Soja + Gluten', n: { diet: 'vegan', intolerances: ['Soja', 'Gluten'] } },
  { name: 'Abneigungen', n: { diet: 'omnivor', dislikes: 'Fisch, Brokkoli, Pilze' } },
  { name: '5 Mahlzeiten', n: { diet: 'omnivor', mealsPerDay: 5 } },
  { name: '6 Mahlzeiten', n: { diet: 'vegetarisch', mealsPerDay: 6 } },
  { name: 'ohne Kampfdatum', n: { diet: 'omnivor' }, extra: { fightDate: null } },
];

const build = (personaId: string, v: (typeof VARIANTS)[number]): FighterProfile => {
  const b = PERSONAS.find((p) => p.id === personaId)!.build(TODAY);
  return {
    ...b,
    ...v.extra,
    nutrition: { ...b.nutrition, wanted: true, diet: 'omnivor', intolerances: [], dislikes: '', dietCustom: '', shoppingList: true, mealsPerDay: 4, ...v.n },
  };
};

const cases = PERSONAS.flatMap((p) => VARIANTS.map((v) => ({ id: p.id, v })));

describe.each(cases)('$id – $v.name', ({ id, v }) => {
  const profile = build(id, v);
  const t = weekTargets(profile, TODAY);
  const basis = calcPlanBasis(profile, new Date(`${TODAY}T12:00:00`));

  it('Ziele: nur dann keine, wenn die Planbasis abgelehnt ist; unter 18 immer Gewicht halten', () => {
    if (profile.age < 18) {
      expect(t).not.toBeNull();
      expect(t!.basis.mode).toBe('maintain');
      expect(t!.week.days.every((d) => d.targets.kcal > 0)).toBe(true);
      return;
    }
    if (basis.status === 'rejected') expect(t).toBeNull();
    else expect(t).not.toBeNull();
  });

  if (!t) return;
  const { week } = t;
  const weight = t.basis.weight.currentKg;

  it('Ziele sind in sich stimmig (Makros ergeben die Kalorien, genug Eiweiß, Fett nicht zu niedrig)', () => {
    for (const d of week.days) {
      const g = d.targets;
      const kcalFromMacros = g.proteinG * 4 + g.carbsG * 4 + g.fatG * 9;
      expect(Math.abs(kcalFromMacros / g.kcal - 1)).toBeLessThan(0.06);
      expect(g.proteinG / weight).toBeGreaterThanOrEqual(1.6);
      expect((g.fatG * 9) / g.kcal).toBeGreaterThanOrEqual(0.2);
      expect(g.carbsG).toBeGreaterThan(0);
    }
    expect(week.mealsPerDay).toBe(v.n.mealsPerDay ?? 4);
  });

  it('erlaubte Lebensmittel reichen für Eiweiß, Kohlenhydrate, Fett und Gemüse', () => {
    const foods = foodsForProfile(profile.nutrition).foods;
    expect(foods.filter((f) => f.pro100g.protein >= 10).length).toBeGreaterThanOrEqual(5);
    expect(foods.filter((f) => f.gruppe === 'kohlenhydrate').length).toBeGreaterThanOrEqual(5);
    expect(foods.filter((f) => f.gruppe === 'gemuese').length).toBeGreaterThanOrEqual(10);
    expect(foods.filter((f) => f.gruppe === 'obst').length).toBeGreaterThanOrEqual(5);
  });

  it('Beispielplan: nur erlaubte Lebensmittel, Einkaufszettel ohne Konflikte', () => {
    const plan = examplePlan(profile, week);
    const allowed = new Set(foodsForProfile(profile.nutrition).foods.map((f) => f.id));
    for (const day of plan.tage) for (const m of day.mahlzeiten) for (const z of m.zutaten) expect(allowed.has(z.food_id)).toBe(true);
    const list = buildShoppingList(plan, profile);
    expect(list.conflicts).toEqual([]);
    // Prüfung des Codes: nur Fehler, die am einfachen Beispiel-Baukasten liegen (Abwechslung, Eiweiß einer Mahlzeit) sind erlaubt
    const errors = checkNutritionPlan(plan, week, allowed, weight).errors.filter((e) => !e.includes('Abwechslung'));
    expect(errors.filter((e) => e.includes('nicht erlaubt') || e.includes('unbekannt') || e.includes('Verbotene'))).toEqual([]);
  });

  it('Anweisung an die KI enthält Ernährungsform und Unverträglichkeiten', () => {
    const msg = buildNutritionUserPrompt(profile, []);
    for (const i of profile.nutrition.intolerances) expect(msg).toContain(i);
    if (profile.age < 18) expect(msg).toContain('Wachstum hat Vorrang');
  });
});

it('halal: kein Schwein in der Liste, vegan: nur pflanzlich', () => {
  const halal = foodsForProfile(build('mma-profi-8w', VARIANTS[4]).nutrition).foods;
  expect(halal.some((f) => f.herkunft === 'schwein')).toBe(false);
  const vegan = foodsForProfile(build('mma-profi-8w', VARIANTS[1]).nutrition).foods;
  expect(vegan.every((f) => f.herkunft === 'pflanzlich')).toBe(true);
  expect(FOOD_BY_ID.get('honig')!.herkunft).toBe('honig');
});

// ----- Fehler aus dem Prüfbericht 5.6 -----
describe('Prüfbericht 5.6', () => {
  const base = build('mma-profi-8w', VARIANTS[0]).nutrition;
  const ids = (n: Partial<FighterProfile['nutrition']>) => new Set(foodsForProfile({ ...base, ...n }).foods.map((f) => f.id));

  it.each([
    ['Erdnuss', 'erdnuesse'],
    ['Erdnussallergie', 'erdnuesse'],
    ['Haselnuss', 'haselnuesse'],
    ['Nussallergie', 'walnuesse'],
    ['Laktoseintoleranz', 'milch_1_5'],
    ['Zöliakie', 'vollkornbrot'],
    ['Milcheiweiß', 'huettenkaese'],
    ['Schalentiere', 'garnelen'],
    ['Eier', 'ei'],
  ])('Freitext „%s“ sortiert %s aus', (text, id) => {
    expect(FOOD_BY_ID.has(id)).toBe(true);
    expect(ids({ intolerances: [text] }).has(id)).toBe(false);
  });

  it('„Ei“-Erkennung trifft nicht „Eisen“ oder „Eiweiß“', () => {
    expect(ids({ intolerances: ['Eisenmangel'] }).has('ei')).toBe(true);
  });

  it('vegan: keine Lebensmittel mit Ei, Milch, Fisch oder Meeresfrüchten (auch keine Eiernudeln)', () => {
    const vegan = foodsForProfile({ ...base, diet: 'vegan' }).foods;
    expect(vegan.some((f) => f.id === 'eiernudeln')).toBe(false);
    expect(vegan.some((f) => f.allergene.some((a) => ['ei', 'milch', 'fisch', 'krebstiere', 'weichtiere'].includes(a)))).toBe(false);
  });

  it('vegan: fester Hinweis auf Vitamin B12 (vom Code, nicht von der KI)', () => {
    expect(dietHints(build('mma-profi-8w', VARIANTS[1])).join(' ')).toContain('B12');
    expect(dietHints(build('mma-profi-8w', VARIANTS[2]))).toEqual([]);
  });

  it('Magermasse ohne Messung vorsichtig: Untergrenze rechnet mit höchstens 18 % (Männer) bzw. 26 % (Frauen) Körperfett', () => {
    const p = build('mma-profi-8w', VARIANTS[0]);
    const basis = calcPlanBasis(p, new Date(`${TODAY}T12:00:00`));
    expect(basis.limit.floorFatFreeMassKg).toBeCloseTo(p.currentWeightKg * 0.82, 1);
    expect(basis.limit.floorFatFreeMassKg).toBeGreaterThan(basis.limit.fatFreeMassKg);
    const measured = calcPlanBasis({ ...p, bodyFatPercent: 25 }, new Date(`${TODAY}T12:00:00`));
    expect(measured.limit.floorFatFreeMassKg).toBe(measured.limit.fatFreeMassKg);
  });

  it('Paranüsse höchstens 10 g', () => {
    const f = FOOD_BY_ID.get('paranuesse')!;
    expect(maxGramsFor(f)).toBe(10);
  });

  it('Kampfwoche: kein normaler Ernährungsplan mehr', () => {
    const p = build('mma-profi-8w', VARIANTS[0]);
    const fight = p.fightDate!;
    const threeDaysBefore = new Date(`${fight}T12:00:00`);
    threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);
    const iso = threeDaysBefore.toISOString().slice(0, 10);
    expect(inFightWeek(p, iso)).toBe(true);
    expect(weekTargets(p, iso)).toBeNull();
    expect(inFightWeek(p, TODAY)).toBe(false);
  });

  it('Folgewoche: verletzt das Angleichen die Regeln, muss der Plan neu erstellt werden', () => {
    const p = build('mma-profi-8w', VARIANTS[0]);
    const { week } = weekTargets(p, TODAY)!;
    const plan = examplePlan(p, week);
    const lower = { ...week, days: week.days.map((d) => ({ ...d, targets: { ...d.targets, kcal: Math.round(d.targets.kcal * 0.87) } })) };
    expect(currentWeekPlan(plan, week, lower, 80).needsNew).toBe(true); // Eiweiß sinkt mit, Ziel bleibt gleich
    expect(currentWeekPlan(plan, week, lower).needsNew).toBe(false); // ohne Gewicht: alte, lockere Prüfung
  });
});
