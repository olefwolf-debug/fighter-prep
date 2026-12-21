// Schritt 6.3: Ernährung in der Kampfwoche (ohne KI).

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { foodsForProfile } from '@/data/foods';
import { fightDates, shiftIso } from '@/lib/calc/fight-dates';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import { currentWeekPlan } from '@/lib/nutrition/current-week';
import { examplePlan } from '@/lib/nutrition/example-plan';
import { fightWeek, weekdayOf } from '@/lib/nutrition/fight-week';
import { buildNutritionSystem } from '@/lib/nutrition/prompt';
import { checkNutritionPlan, saltToAdd, daySodium } from '@/lib/nutrition/validate-plan';
import { weekTargets } from '@/lib/nutrition/week-targets';
import { NutritionPlanRequestSchema } from '@/lib/profile-schema';
import { addEntry, emptyDiary, fightWeekStart, progressOf } from '@/lib/weight/diary';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';
import { PERSONAS } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
const FIGHT = '2027-02-06';
const base = PERSONAS.find((p) => p.id === 'mma-profi-8w')!.build(TODAY);
const make = (x: Partial<FighterProfile> = {}, n: Partial<FighterProfile['nutrition']> = {}): FighterProfile => ({
  ...base,
  age: 28,
  sex: 'male',
  heightCm: 180,
  bodyFatPercent: null,
  experience: 'wettkampf',
  comeback: null,
  currentWeightKg: 80,
  targetWeightKg: 75,
  fightDate: FIGHT,
  weighInHoursBeforeFight: 24,
  weightCutWanted: true,
  ...x,
  nutrition: { ...base.nutrition, wanted: true, diet: 'omnivor', intolerances: [], dislikes: '', dietCustom: '', mealsPerDay: 4, ...n },
});
const { fightWeekStart: START, weighIn: WEIGH } = fightDates(make())!;
const prog = (kg: number, iso = START, ok: boolean | null = true): WeightProgress => ({ startIso: TODAY, startKg: 80, avgKg: null, adjustKcal: 0, fightWeek: { iso, kg }, cutHealthOk: ok });
const okWeek = (p: FighterProfile, kg: number, today = START) => {
  const f = fightWeek(p, today, null, prog(kg));
  if (f.kind !== 'ok') throw new Error(f.kind);
  return f;
};

it('Termine wie in der Planbasis', () => {
  for (const h of [2, 6, 12, 24, 30, 36, 48]) {
    const p = make({ weighInHoursBeforeFight: h, weighInDaysBeforeFight: Math.round(h / 24) });
    const b = calcPlanBasis(p, new Date(`${TODAY}T12:00:00`)).dates;
    expect(fightDates(p)).toEqual({ fightWeekStart: b.fightWeekStart, weighIn: b.weighIn });
  }
  expect(fightDates(make({ fightDate: null }))).toBeNull();
});

describe('Zustände', () => {
  it('vorher, am Wiegetag und danach', () => {
    expect(fightWeek(make(), shiftIso(START, -1)).kind).toBe('keine');
    expect(fightWeek(make(), WEIGH, null, prog(78)).kind).toBe('wiegen');
  });
  it('ohne aktuelles Gewicht kein Plan; zu alte oder zukünftige Werte zählen nicht', () => {
    expect(fightWeek(make(), START).kind).toBe('gewicht-fehlt');
    expect(fightWeek(make(), START, null, prog(78, shiftIso(START, -5))).kind).toBe('gewicht-fehlt');
    expect(fightWeek(make(), START, null, prog(78, shiftIso(START, 1))).kind).toBe('gewicht-fehlt');
  });
  it('Gesundheitsfragen sind Pflicht, „Ja“ sperrt den Cut', () => {
    expect(fightWeek(make(), START, null, prog(78, START, null)).kind).toBe('fragen');
    expect(fightWeek(make(), START, null, prog(78, START, false)).kind).toBe('kein-cut');
    expect(weekTargets(make(), START, null, prog(78, START, false))).toBeNull();
  });
  it('zu schwer → nicht erreichbar statt schärferer Plan', () => {
    expect(fightWeek(make(), START, null, prog(82)).kind).toBe('nicht-erreichbar');
  });
  it('schon am Ziel → normaler Plan ohne Cut und ohne Fragen', () => {
    const f = fightWeek(make(), START, null, prog(74.8, START, null));
    expect(f.kind).toBe('ok');
    if (f.kind === 'ok') expect(f.week.days.every((d) => d.fight!.cut === null && !d.fight!.drinkLess)).toBe(true);
  });
  it('unter 18: Gewicht halten, nie ein Cut', () => {
    const f = fightWeek(make({ age: 16 }), START, null, null);
    expect(f.kind).toBe('ok');
    if (f.kind === 'ok') expect(f.week.fightWeek!.cut).toBe(false);
  });
  it('Anfänger ohne Wasserverlust', () => {
    const f = fightWeek(make({ experience: 'anfaenger', cutSupervised: true }), START, null, prog(77));
    if (f.kind === 'ok') expect(f.week.days.some((d) => d.fight!.drinkLess)).toBe(false);
    expect(['ok', 'nicht-erreichbar']).toContain(f.kind);
  });
});

it('wer genau nach Plan abnimmt, bekommt in der Kampfwoche auch einen Plan', () => {
  const bad: string[] = [];
  for (const target of [78, 77, 76, 75, 74.5, 74, 73])
    for (const h of [4, 12, 24, 36])
      for (const experience of ['wettkampf', 'anfaenger'] as const) {
        const p = make({ targetWeightKg: target, weighInHoursBeforeFight: h, weighInDaysBeforeFight: Math.round(h / 24), experience, cutSupervised: true });
        const plan = calcPlanBasis(p, new Date(`${TODAY}T12:00:00`));
        if (!plan.targets) continue;
        const { fightWeekStart: s } = fightDates(p)!;
        // geplantes Gewicht zu Beginn der Kampfwoche: Wochen bis dahin
        const days = Math.round((Date.parse(s) - Date.parse(TODAY)) / 86400000);
        const kg = plan.dietWeeksPlan.reduce((w, r, i) => w - r.lossKg * Math.max(0, Math.min(1, (days - i * 7) / 7)), 80);
        const f = fightWeek(p, s, null, prog(Math.round(kg * 10) / 10, s));
        if (f.kind !== 'ok') bad.push(`${target} kg, ${h} h, ${experience}: ${kg.toFixed(2)} → ${f.kind}`);
      }
  expect(bad).toEqual([]);
});

describe('Tagesziele', () => {
  it('7 Tage bis zum Tag vor dem Wiegen, jeder Wochentag einmal', () => {
    const { week } = okWeek(make(), 78.5);
    expect(week.days.map((d) => d.fight!.daysBefore)).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(new Set(week.days.map((d) => d.day)).size).toBe(7);
    for (const d of week.days) expect(weekdayOf(d.fight!.date)).toBe(d.day);
  });
  it('strenge Stufe höchstens 3 Tage und nur ab 24 h', () => {
    const strict = okWeek(make(), 78.5).week.days.filter((d) => d.fight!.carbs === 'streng');
    expect(strict.map((d) => d.fight!.daysBefore)).toEqual([3, 2, 1]);
    expect(strict.every((d) => d.targets.carbsG < 50)).toBe(true);
    const short = fightWeek(make({ weighInHoursBeforeFight: 12, weighInDaysBeforeFight: 1 }), START, null, prog(77.5));
    if (short.kind === 'ok') expect(short.week.days.some((d) => d.fight!.carbs === 'streng')).toBe(false);
    expect(short.kind).toBe('ok');
  });
  it('Kalorien nie unter den Untergrenzen, Makros ergeben die Kalorien', () => {
    for (const kg of [75.6, 76, 77, 78, 78.5]) {
      const { week, basis } = okWeek(make(), kg);
      for (const d of week.days) {
        const t = d.targets;
        expect(t.kcal).toBeGreaterThanOrEqual(basis.targets!.kcalFloor);
        expect(t.kcal).toBeGreaterThanOrEqual(WL.minEnergyAvailabilityKcalPerKgFfm * basis.limit.floorFatFreeMassKg + d.exerciseKcal - 1);
        expect(Math.abs((t.proteinG * 4 + t.carbsG * 4 + t.fatG * 9) / t.kcal - 1)).toBeLessThan(0.02);
        expect(d.fight!.drinkL[0]).toBeGreaterThanOrEqual(1);
      }
    }
  });
  it('weniger trinken nur am letzten Tag und nur, wenn der Cut Wasser braucht', () => {
    const big = okWeek(make(), 78.5);
    expect(big.basis.weight.cutStages!.waterPercent).toBeGreaterThan(0);
    expect(big.week.days.filter((d) => d.fight!.drinkLess).map((d) => d.fight!.daysBefore)).toEqual([1]);
    const small = okWeek(make(), 76);
    expect(small.basis.weight.cutStages!.waterPercent).toBe(0);
    expect(small.week.days.some((d) => d.fight!.drinkLess)).toBe(false);
  });
  it('Ziele bleiben an den Folgetagen gleich', () => {
    const p = make();
    const first = okWeek(p, 78.5).week.days;
    const later = okWeek(p, 78.5, shiftIso(START, 3)).week.days;
    expect(later).toHaveLength(4);
    for (const d of later) expect(d).toEqual(first.find((x) => x.day === d.day));
  });
});

describe('Beispielplan und Prüfung', () => {
  const diets: [string, Partial<FighterProfile['nutrition']>][] = [
    ['alles', {}],
    ['vegetarisch', { diet: 'vegetarisch' }],
    ['vegetarisch ohne Milch', { diet: 'vegetarisch', intolerances: ['Laktose'] }],
    ['vegetarisch ohne Ei', { diet: 'vegetarisch', intolerances: ['Ei'] }],
    ['pescetarisch', { diet: 'pescetarisch' }],
    ['vegan', { diet: 'vegan' }],
    ['halal', { diet: 'halal' }],
    ['Gluten + Laktose', { intolerances: ['Gluten', 'Laktose'] }],
    ['6 Mahlzeiten', { mealsPerDay: 6 }],
  ];
  it.each(diets)('%s: alle Regeln der Cut-Tage eingehalten', (_n, n) => {
    for (const kg of [76, 77.5, 78.5]) {
      const p = make({}, n);
      const { week, basis } = okWeek(p, kg);
      const allowed = new Set(foodsForProfile(p.nutrition).foods.map((f) => f.id));
      const plan = examplePlan(p, week);
      const cutNames = week.days.filter((d) => d.fight!.cut).length;
      expect(cutNames).toBe(4);
      const r = checkNutritionPlan(plan, week, allowed, basis.weight.currentKg);
      expect(r.errors.filter((e) => /Ballaststoffe|Natrium|erlaubt sind höchstens|nicht erlaubt|gehört nicht|genau einmal/.test(e))).toEqual([]);
    }
  });
  it('vegan ohne Soja: ehrlich „nicht planbar“ statt KI-Aufruf', () => {
    expect(fightWeek(make({}, { diet: 'vegan', intolerances: ['Soja'] }), START, null, prog(78.5)).kind).toBe('nicht-planbar');
  });
  it('zu viele Ballaststoffe, Natrium, Kohlenhydrate oder Tempeh fallen auf', () => {
    const p = make();
    const { week, basis } = okWeek(p, 78.5);
    const allowed = new Set(foodsForProfile(p.nutrition).foods.map((f) => f.id));
    const last = week.days.at(-1)!.day;
    const withFood = (food_id: string, gramm: number) => {
      const plan = examplePlan(p, week);
      plan.tage.find((t) => t.tag === last)!.mahlzeiten[0].zutaten.push({ food_id, gramm });
      return checkNutritionPlan(plan, week, allowed, basis.weight.currentKg).errors.join(' ');
    };
    expect(withFood('linsen', 100)).toMatch(/Ballaststoffe/);
    expect(withFood('sojasauce', 60)).toMatch(/mg Natrium/);
    expect(withFood('reis', 80)).toMatch(/Kohlenhydrate, erlaubt sind höchstens 50/);
    expect(withFood('tempeh', 20)).toMatch(/tempeh/);
  });
  it('Salz zum Würzen: zusammen nie über 2,3 g Natrium', () => {
    const { week } = okWeek(make(), 78.5);
    const meals = examplePlan(make(), week).tage.at(-1)!.mahlzeiten;
    const salt = saltToAdd(meals, 2300);
    expect(salt).toBeGreaterThan(0);
    expect(daySodium(meals) + salt * 393).toBeLessThanOrEqual(2300);
  });
  it('normaler Wochenplan gilt in der Kampfwoche nicht mehr; der Kampfwochen-Plan bleibt an Folgetagen gültig', () => {
    const p = make();
    const normal = weekTargets(p, TODAY)!;
    const { week, basis } = okWeek(p, 78.5);
    expect(currentWeekPlan(examplePlan(p, normal.week), normal.week, week, 78.5).wrongWeek).toBe(true);
    const later = okWeek(p, 78.5, shiftIso(START, 4)).week;
    const c = currentWeekPlan(examplePlan(p, week), week, later, basis.weight.currentKg);
    expect(c).toMatchObject({ wrongWeek: false, needsNew: false, adjusted: false });
  });
  it('KI bekommt die Grenzen je Tag und Natriumwerte, normale Wochen bleiben unverändert', () => {
    const p = make();
    const { week, basis } = okWeek(p, 78.5);
    const foods = foodsForProfile(p.nutrition).foods;
    const text = JSON.stringify(buildNutritionSystem(p, week, foods, basis.weight.currentKg));
    expect(text).toContain('<kampfwoche>');
    expect(text).toContain('Kohlenhydrate höchstens 50 g');
    expect(text).toContain('Na ');
    const n = weekTargets(p, TODAY)!;
    expect(JSON.stringify(buildNutritionSystem(p, n.week, foods, 80))).not.toContain('<kampfwoche>');
  });
});

describe('Startgewicht aus dem Tagebuch', () => {
  const diaryOf = (...e: [number, number][]) => e.reduce((d, [n, kg]) => addEntry(d, { date: shiftIso(START, n), kg }), emptyDiary());
  it('Schnitt bis zum Beginn, sonst erster Eintrag danach; spätere Werte ändern nichts', () => {
    expect(fightWeekStart(diaryOf([-2, 78.4], [0, 78]).entries, make(), START)).toEqual({ iso: START, kg: 78.2 });
    expect(fightWeekStart(diaryOf([0, 78], [2, 77]).entries, make(), shiftIso(START, 3))).toEqual({ iso: START, kg: 78 });
    expect(fightWeekStart(diaryOf([2, 77.5], [3, 77]).entries, make(), shiftIso(START, 3))).toEqual({ iso: shiftIso(START, 2), kg: 77.5 });
    expect(fightWeekStart(diaryOf([-9, 79]).entries, make(), START)).toBeNull();
  });
  it('geht bis zum Server durch', () => {
    const progress = { ...progressOf(diaryOf([0, 78]), make(), START)!, cutHealthOk: true };
    const r = NutritionPlanRequestSchema.safeParse({ profile: make(), today: START, progress });
    expect(r.success).toBe(true);
    expect(r.data?.progress).toMatchObject({ fightWeek: { iso: START, kg: 78 }, cutHealthOk: true });
  });
});

describe('Prüfung 21.12.2026: Wiegetag und Gewichtskontrolle', () => {
  it('12 Stunden vorher: der Tag muss angegeben sein und zählt dann', () => {
    const open = make({ weighInHoursBeforeFight: 12 });
    expect(fightWeek(open, START, null, prog(78)).kind).toBe('wiegetag-fehlt');
    expect(fightDates({ ...open, weighInDaysBeforeFight: 0 })!.weighIn).toBe(FIGHT);
    expect(fightDates({ ...open, weighInDaysBeforeFight: 1 })!.weighIn).toBe(shiftIso(FIGHT, -1));
    const p = { ...open, weighInDaysBeforeFight: 0 };
    expect(calcPlanBasis(p, new Date(`${TODAY}T12:00:00`)).dates.weighIn).toBe(FIGHT);
  });
  it('zu schwer am letzten Tag: Cut abbrechen; im Plan: weiter', () => {
    const day = shiftIso(WEIGH, -1);
    const at = (kg: number) => fightWeek(make(), day, null, { ...prog(78.5), latest: { iso: day, kg } }).kind;
    expect(at(76.5)).toBe('ok');
    expect(at(77.9)).toBe('zu-schwer');
    const early = shiftIso(WEIGH, -3);
    expect(fightWeek(make(), early, null, { ...prog(78.5), latest: { iso: early, kg: 78.3 } }).kind).toBe('ok');
  });
  it('ehrliche Hinweise: Spanne, Schwitzen in kg, Verbote', () => {
    const w = okWeek(make(), 78.5).week.warnings.join(' ');
    expect(w).toContain('nicht garantiert');
    expect(w).toMatch(/kg durch leichtes Schwitzen/);
    expect(w).toContain('Keine Sauna');
  });
});

describe('Schneller Zucker vor dem Training', () => {
  const p = make({ trainingSessions: [
    { id: 'a', day: 'mo', startTime: '18:00', durationMin: 90, intensity: 7, type: 'Sparring' },
    { id: 'b', day: 'di', startTime: '18:00', durationMin: 60, intensity: 5, type: 'Technik' },
    { id: 'c', day: 'mi', startTime: '18:00', durationMin: 45, intensity: 9, type: 'Sparring' },
  ] as FighterProfile['trainingSessions'] });
  const { week, basis } = weekTargets(p, TODAY)!;
  const allowed = new Set(foodsForProfile(p.nutrition).foods.map((f) => f.id));
  const errorsOf = (change: (plan: ReturnType<typeof examplePlan>) => void) => {
    const plan = examplePlan(p, week);
    change(plan);
    return checkNutritionPlan(plan, week, allowed, basis.weight.currentKg).errors.filter((e) => e.includes('Kurz vor dem Training') || e.includes('Mahlzeiten planen'));
  };
  it('nur vor harten oder langen Einheiten', () => {
    expect(week.days.filter((d) => d.quickCarbs).map((d) => d.day)).toEqual(['mo', 'mi']);
  });
  it('zählt nicht als Mahlzeit, fehlt nicht unbemerkt und bleibt klein', () => {
    expect(errorsOf(() => {})).toEqual([]);
    const mo = (plan: ReturnType<typeof examplePlan>) => plan.tage.find((t) => t.tag === 'mo')!;
    expect(errorsOf((x) => { mo(x).mahlzeiten.pop(); })).toHaveLength(1);
    expect(errorsOf((x) => { mo(x).mahlzeiten.at(-1)!.zutaten = [{ food_id: 'honig', gramm: 90 }]; })).toHaveLength(1);
    expect(errorsOf((x) => { x.tage.find((t) => t.tag === 'so')!.mahlzeiten.push(mo(x).mahlzeiten.at(-1)!); })).toHaveLength(1);
  });
  it('nie an Tagen mit gesenkten Kohlenhydraten', () => {
    expect(okWeek(p, 78.5).week.days.filter((d) => d.fight!.carbs !== 'normal' && d.quickCarbs)).toEqual([]);
  });
});
