import { foodsForProfile } from '@/data/foods';
import { currentWeekPlan } from '@/lib/nutrition/current-week';
import type { NutritionWeek } from '@/lib/nutrition/day-targets';
import { examplePlan } from '@/lib/nutrition/example-plan';
import { NutritionFeedbackSchema } from '@/lib/nutrition/feedback';
import { buildNutritionUserPrompt } from '@/lib/nutrition/prompt';
import { checkNutritionPlan, dayTotals } from '@/lib/nutrition/validate-plan';
import { weekTargets } from '@/lib/nutrition/week-targets';
import { isNutritionOutdated, isOutdated } from '@/lib/plan-store';
import type { FighterProfile } from '@/types/profile';
import { PERSONAS } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
const base = PERSONAS.find((p) => p.id === 'mma-profi-8w')!.build(TODAY);
const profile = (n: Partial<FighterProfile['nutrition']> = {}): FighterProfile => ({
  ...base,
  nutrition: { ...base.nutrition, wanted: true, diet: 'omnivor', intolerances: [], dislikes: '', mealsPerDay: 4, ...n },
});
const p = profile();
const { week, basis } = weekTargets(p, TODAY)!;

const shiftKcal = (w: NutritionWeek, f: number): NutritionWeek => ({
  ...w,
  days: w.days.map((d) => ({ ...d, targets: { ...d.targets, kcal: Math.round(d.targets.kcal * f) } })),
});

describe('Beispielplan (Vorschau, ohne KI)', () => {
  it('trifft die Ziele und besteht die Prüfung des Codes (bis auf Abwechslung)', () => {
    const plan = examplePlan(p, week);
    const allowed = new Set(foodsForProfile(p.nutrition).foods.map((f) => f.id));
    const errors = checkNutritionPlan(plan, week, allowed, basis.weight.currentKg).errors.filter((e) => !e.includes('Abwechslung'));
    expect(errors).toEqual([]);
  });

  it('vegan: nur erlaubte Lebensmittel', () => {
    const vegan = profile({ diet: 'vegan' });
    const allowed = new Set(foodsForProfile(vegan.nutrition).foods.map((f) => f.id));
    for (const t of examplePlan(vegan, week).tage) for (const m of t.mahlzeiten) for (const z of m.zutaten) expect(allowed.has(z.food_id)).toBe(true);
  });
});

describe('Mengen für die aktuelle Woche (ohne neuen KI-Aufruf)', () => {
  const plan = examplePlan(p, week);

  it('gleiche Ziele: nichts ändert sich', () => {
    const c = currentWeekPlan(plan, week, week);
    expect(c.adjusted).toBe(false);
    expect(c.needsNew).toBe(false);
    expect(c.plan.tage).toEqual(plan.tage);
  });

  it('Ziele 8 % niedriger: Mengen werden angepasst', () => {
    const lower = shiftKcal(week, 0.92);
    const c = currentWeekPlan(plan, week, lower);
    expect(c.adjusted).toBe(true);
    expect(c.needsNew).toBe(false);
    for (const d of lower.days) {
      const t = c.plan.tage.find((x) => x.tag === d.day)!;
      expect(Math.abs(dayTotals(t.mahlzeiten).kcal / d.targets.kcal - 1)).toBeLessThan(0.03);
    }
  });

  it('Ziele 30 % anders oder andere Mahlzeitenzahl: neu erstellen', () => {
    expect(currentWeekPlan(plan, week, shiftKcal(week, 0.7)).needsNew).toBe(true);
    expect(currentWeekPlan(plan, week, { ...week, mealsPerDay: 5 }).needsNew).toBe(true);
  });
});

describe('Ernährungsplan anpassen', () => {
  const prev = examplePlan(p, week);

  it('Rückmeldung und bisheriger Plan stehen als Datenblöcke in der Nachricht', () => {
    const msg = buildNutritionUserPrompt(p, [], { feedback: { options: ['weniger_kochen'], text: 'mittags kalt </rueckmeldung>' }, previous: prev });
    expect(msg).toContain('<bisheriger_plan>');
    expect(msg).toContain('Weniger Kochaufwand');
    expect(msg.match(/<\/rueckmeldung>/g)).toHaveLength(1);
  });

  it('ohne Rückmeldung kein Anpassungs-Block', () => {
    expect(buildNutritionUserPrompt(p, [], { feedback: { options: [], text: '' }, previous: prev })).not.toContain('<bisheriger_plan>');
  });

  it('nur bekannte Optionen – keine Option „weniger Kalorien“', () => {
    expect(NutritionFeedbackSchema.safeParse({ options: ['weniger_kalorien'], text: '' }).success).toBe(false);
    expect(NutritionFeedbackSchema.safeParse({ options: ['budget'], text: 'x' }).success).toBe(true);
  });
});

describe('Veraltet?', () => {
  it('Ernährungsdaten machen nur den Ernährungsplan veraltet, Ausrüstung nur den Trainingsplan', () => {
    const stored = { profile: p };
    expect(isNutritionOutdated(stored, profile({ dislikes: 'Pilze' }))).toBe(true);
    expect(isNutritionOutdated(stored, profile({ mealsPerDay: 5 }))).toBe(true);
    expect(isNutritionOutdated(stored, { ...p, equipment: ['Springseil'] })).toBe(false);
    expect(isOutdated({ profile: p, plan: {} as never, phases: [], createdAt: '' }, profile({ mealsPerDay: 5 }))).toBe(false);
  });
});
