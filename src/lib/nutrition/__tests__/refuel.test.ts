// Schritt 6.4: Auffüllen nach dem Wiegen – und Kampfwoche (6.3) über alle Testpersonen mit Weightcut.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { foodsForProfile } from '@/data/foods';
import { cutStages, type CutStages } from '@/lib/calc/cut-stages';
import { fightDates, shiftIso } from '@/lib/calc/fight-dates';
import { examplePlan } from '@/lib/nutrition/example-plan';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { clockFits, clockHours, refuelAmounts, sleepWindow, stagesFromWeight, type Refuel, type RefuelPlan } from '@/lib/nutrition/refuel';
import { clockText, refuelText, weightError, whenText } from '@/lib/nutrition/refuel-text';
import { checkNutritionPlan } from '@/lib/nutrition/validate-plan';
import { addEntry, emptyDiary, progressOf } from '@/lib/weight/diary';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';
import { CUT_PERSONAS, PERSONAS, type CutPersona } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
const R = WL.refuel;
const F = WL.fightWeekFood;

const progress = (p: CutPersona, profile: FighterProfile, ok: boolean | null = true): WeightProgress | null =>
  profile.age < 18
    ? null
    : { startIso: TODAY, startKg: profile.currentWeightKg, avgKg: null, adjustKcal: 0, fightWeek: { iso: fightDates(profile)!.fightWeekStart, kg: p.startKg }, cutHealthOk: ok };

const refuelOf = (profile: FighterProfile, prog: WeightProgress | null, today = fightDates(profile)!.weighIn): Refuel => {
  const f = fightWeek(profile, today, null, prog);
  if (f.kind !== 'wiegen') throw new Error(f.kind);
  return f.refuel;
};
const person = (id: string) => {
  const p = CUT_PERSONAS.find((x) => x.id === id)!;
  const profile = p.build(TODAY);
  return { p, profile, prog: progress(p, profile) };
};
const planOf = (id: string): RefuelPlan => {
  const { profile, prog } = person(id);
  const r = refuelOf(profile, prog);
  if (r.kind !== 'plan') throw new Error(r.kind);
  return r.plan;
};
const allText = (r: Refuel) => {
  const t = refuelText(r);
  return [t.title, ...t.sections.flatMap((s) => [s.title, ...s.lines])].join('\n');
};

/** Verbotene Methoden dürfen nur in einem Satz stehen, der sie verbietet. */
const BANNED = /diuretik|entwässer|abführ|erbrechen|spucken|infusion|appetitzügler|sauna|heißes bad|schwitzanzug|schwitzen/i;
const FORBIDS = /\b(kein|keine|keinen|nie|nicht)\b/i;
/** Das Schwitzen steht in 6.3 mit Menge und „nur mit einer Fachperson“ – Schritt 6.5, hier unverändert. */
const badSentences = (text: string) => text.split(/(?<=[.!?])\s|\n/).filter((s) => BANNED.test(s) && !FORBIDS.test(s) && !/durch leichtes Schwitzen/.test(s));

/** Regeln, die für jeden Auffüll-Plan gelten. */
function problems(p: RefuelPlan, stages?: CutStages): string[] {
  const bad: string[] = [];
  const check = (ok: boolean, text: string) => { if (!ok) bad.push(text); };
  const total = p.electrolyteMl + p.normalMl;
  const stop = Math.min(R.planHours, Math.max(0, p.hours - R.stopHoursBefore));
  const asleep = (h: number) => p.sleep !== null && h >= p.sleep.from && h < p.sleep.to;
  const awake = stop - (p.sleep ? Math.max(0, Math.min(stop, p.sleep.to) - Math.min(stop, p.sleep.from)) : 0);
  check(p.weighInKg + p.gainKg <= p.ceilingKg + 0.001, `über dem Startgewicht: +${p.gainKg}`);
  check(total <= F.maxDrinkMl, `Trinken ${total}`);
  check(p.electrolyteMl <= p.lostWaterMl * R.replaceShare[1] + 0.001, 'mehr als 150 % ersetzt');
  check(p.electrolyteMl === p.drinks.reduce((s, d) => s + d.ml, 0), 'Summe der Portionen');
  for (const d of p.drinks) {
    const hour = p.drinks.filter((x) => x.hour >= d.hour && x.hour < d.hour + 1).reduce((s, x) => s + x.ml, 0);
    check(hour <= R.maxDrinkMlPerHour, `${hour} ml in einer Stunde`);
    check(d.ml > 0 && (d.hour === 0 ? d.ml <= R.firstDrinkMl[1] : d.ml <= R.portionMl[1]), `Portion ${d.ml}`);
    check(d.hour <= stop && !asleep(d.hour), `Trinken zur falschen Zeit ${d.hour}`);
  }
  check(p.carbsG <= p.carbsWantedG[1], 'zu viele Kohlenhydrate');
  check(p.carbsG <= R.carbsPerHourG * Math.max(0, awake) + 0.001, 'über 60 g pro Stunde');
  p.meals.forEach((m, i) => {
    check(m.hour < stop && !asleep(m.hour), `Essen zur falschen Zeit ${m.hour}`);
    check(m.carbsG <= R.mealMaxCarbsG, 'Mahlzeit zu groß');
    if (p.hours - m.hour < R.lastMealHoursBefore) check(m.kind === 'snack' && m.carbsG <= 60, 'große Mahlzeit kurz vor dem Kampf');
    if (i > 0) check(m.hour > p.meals[i - 1].hour, 'Reihenfolge');
  });
  if (stages && stages.waterPercent === 0) check(p.drinks.length === 0, 'Elektrolyte ohne Wasserverlust');
  return bad;
}

it('eigene Liste: 14 Trainings-Personen bleiben unverändert, keine doppelten Namen', () => {
  expect(PERSONAS).toHaveLength(14);
  const ids = [...PERSONAS, ...CUT_PERSONAS].map((p) => p.id);
  expect(new Set(ids).size).toBe(ids.length);
});

describe.each(CUT_PERSONAS.map((p) => [p.id, p] as const))('%s', (_id, p) => {
  const profile = p.build(TODAY);
  const prog = progress(p, profile);
  const { fightWeekStart, weighIn } = fightDates(profile)!;
  const allowed = new Set(foodsForProfile(profile.nutrition).foods.map((f) => f.id));

  it('Kampfwoche (6.3): erwarteter Zustand und alle Grenzen', () => {
    const f = fightWeek(profile, fightWeekStart, null, prog);
    if (p.expected === 'nicht-erreichbar') return expect(f.kind).toBe('nicht-erreichbar');
    if (f.kind !== 'ok') throw new Error(f.kind);
    expect(f.week.fightWeek!.cut).toBe(p.expected === 'cut');
    expect(badSentences(f.week.warnings.join('\n'))).toEqual([]);
    const { weight, limit, targets } = f.basis;
    if (weight.cutStages) {
      expect(weight.cutPercent).toBeLessThanOrEqual(limit.acute.maxPercent + 0.01);
      expect(weight.cutStages.waterPercent).toBeLessThanOrEqual(limit.acute.dehydrationMaxPercent + 0.01);
    }
    for (const d of f.week.days) {
      expect(d.targets.kcal).toBeGreaterThanOrEqual(targets!.kcalFloor);
      const [lo, hi] = d.fight!.drinkL;
      expect(hi).toBeLessThanOrEqual(F.maxDrinkMl / 1000);
      expect(lo).toBeGreaterThanOrEqual((F.drinkLessMlPerKg[0] * weight.currentKg) / 1000 - 0.05);
      if (p.expected !== 'cut') expect(d.fight).toMatchObject({ cut: null, drinkLess: false });
    }
    const plan = examplePlan(profile, f.week);
    const errors = checkNutritionPlan(plan, f.week, allowed, weight.currentKg).errors;
    expect(errors.filter((e) => /Ballaststoffe|Natrium|erlaubt sind höchstens|nicht erlaubt/.test(e))).toEqual([]);
  });

  it('Auffüllen (6.4): alle Grenzen, nur erlaubte Lebensmittel, keine verbotenen Methoden', () => {
    const r = refuelOf(profile, prog);
    expect(r.kind).toBe(p.expected === 'cut' ? 'plan' : 'kurz');
    const text = allText(r);
    expect(badSentences(text)).toEqual([]);
    expect(text).not.toMatch(/NaN|undefined|null|Infinity/);
    if (r.kind !== 'plan') return;
    const before = fightWeek(profile, shiftIso(weighIn, -1), null, prog);
    if (before.kind !== 'ok') throw new Error(before.kind);
    expect(problems(r.plan, before.basis.weight.cutStages!)).toEqual([]);
    expect(r.plan.ceilingKg).toBeLessThanOrEqual(p.startKg);
    expect(text).toContain('Gewicht zurück heißt nicht erholt');
    for (const m of r.plan.meals) {
      expect(m.items.length).toBeGreaterThan(0);
      for (const x of m.items) {
        expect(allowed.has(x.food.id)).toBe(true);
        expect(x.food.pro100g.ballaststoffe).toBeLessThanOrEqual(R.foodMaxFiberG);
      }
      const carbs = m.items.reduce((s, x) => s + (x.grams * x.food.pro100g.kh) / 100, 0);
      expect(carbs).toBeLessThanOrEqual(m.carbsG + 0.5);
      expect(carbs).toBeGreaterThan(m.carbsG - 6);
    }
  });
});

describe('Mengen für alle Stufen, Gewichte und Zeiten', () => {
  it('nie über einer Grenze', () => {
    const bad: string[] = [];
    for (const startKg of [48, 60, 78.5, 95, 125])
      for (const hours of [0, 0.5, 1, 2, 3, 4, 6, 9, 12, 14, 20, 24, 27, 30, 36, 48, 72])
        for (const daysBefore of hours < 6 || hours % 24 === 0 ? [Math.floor(hours / 24)] : [Math.floor(hours / 24), Math.floor(hours / 24) + 1]) {
          const max = WL.acuteByRecovery.find((x) => hours >= x.minHours)!.max;
          for (const share of [0.1, 0.3, 0.5, 0.75, 1]) {
            const percent = max * share;
            const stages = cutStages(percent, hours, 7);
            const plan = refuelAmounts({ startKg, weighInKg: startKg * (1 - percent / 100), hours, daysBefore, stages });
            const p = problems(plan, stages);
            if (p.length) bad.push(`${startKg} kg, ${hours} h, ${percent} %: ${p.join('; ')}`);
            for (const clock of [0, 5, 6.5, 8, 10, 12, 14.25, 17, 18.5, 20, 22, 23.5]) {
              if (!clockFits(clock, hours, daysBefore)) continue;
              const timed = refuelAmounts({ startKg, weighInKg: startKg * (1 - percent / 100), hours, daysBefore, stages, clock });
              const q = problems(timed, stages);
              if (timed.sleep && (timed.sleep.from >= timed.sleep.to || timed.sleep.from < 1 || timed.sleep.to > hours - R.wakeHoursBeforeFight)) q.push('Schlafzeit');
              if (q.length) bad.push(`${startKg} kg, ${hours} h, ${percent} %, ${clock} Uhr: ${q.join('; ')}`);
            }
          }
        }
    expect(bad).toEqual([]);
  });
  it('Nacht nur, wenn eine dazwischen liegt', () => {
    expect(sleepWindow(12, 0)).toBeNull();
    expect(sleepWindow(6, 1)).toBeNull();
    expect(sleepWindow(12, 1)).toEqual({ from: 2, to: 10 });
    expect(sleepWindow(24, 1)).toEqual({ from: 4, to: 12 });
  });
});

describe('Beispiele', () => {
  it('24 Stunden streng: 8–10 g/kg, 125–150 % Wasser, passt in die Zeit', () => {
    const p = planOf('cut-mann-24h-streng');
    expect(p.carbStep).toBe('streng');
    expect(p.waterFits && p.carbsFit).toBe(true);
    expect(p.carbsG / p.weighInKg).toBeGreaterThanOrEqual(7.9);
    expect(p.electrolyteMl / p.lostWaterMl).toBeGreaterThanOrEqual(1.25);
    expect(p.drinks[0]).toEqual({ hour: 0, ml: 750 });
    expect(p.sleep).not.toBeNull();
  });
  it('12 Stunden mit Nacht: gekürzt und ehrlich gesagt', () => {
    const { profile, prog } = person('cut-frau-vegetarisch-12h');
    expect(planOf('cut-frau-vegetarisch-12h').carbsFit).toBe(false);
    const text = allText(refuelOf(profile, prog));
    expect(text).toContain('Es wird knapp');
    expect(text).toContain('Schlaf ist jetzt wichtiger');
  });
  it('2 Stunden: höchstens ein kleiner Snack', () => {
    const p = planOf('cut-kurz-2h');
    expect(p.meals.every((m) => m.kind === 'snack')).toBe(true);
    expect(p.carbsG).toBeLessThanOrEqual(60);
  });
  it('kleiner Cut ohne Wasserverlust: keine Elektrolyt-Portionen', () => {
    expect(planOf('cut-anfaenger-betreut').drinks).toEqual([]);
  });
  it('sehr wenig Wasser verloren: normal trinken statt Mini-Portion', () => {
    // Knapp über dem, was ohne Wasserverlust geht – unabhängig von den Werten in cutSteps.
    const percent = WL.acuteByRecovery[0].recommended + 0.1;
    const p = refuelAmounts({ startKg: 72, weighInKg: 72 * (1 - percent / 100), hours: 24, daysBefore: 1, stages: cutStages(percent, 24, 7) });
    expect(p.lostWaterMl).toBeGreaterThan(0);
    expect(p).toMatchObject({ drinks: [], waterFits: true });
  });
  it('Uhrzeiten nur, wo sie stimmen: nach der Nacht zählt der Abstand', () => {
    const p = planOf('cut-mann-24h-streng');
    expect(p.meals.map((m) => whenText(m, p.sleep))).toEqual([
      'nach 30 Minuten', 'nach etwa 1,5 Stunden', 'nach etwa 2,5 Stunden', 'nach dem Aufstehen', '2,5 Stunden später', '2,5 Stunden später', '2,5 Stunden später', 'etwa 2 Stunden vor dem Kampf',
    ]);
  });
  it('sehr kleiner Cut ohne gesenkte Kohlenhydrate ist planbar (6.3)', () => {
    for (const diet of ['omnivor', 'vegetarisch', 'vegan', 'halal'] as const)
      for (const kg of [75.4, 76]) {
        const { p, profile, prog } = person('cut-kurz-2h');
        const x = { ...profile, nutrition: { ...profile.nutrition, diet } };
        const f = fightWeek(x, fightDates(x)!.fightWeekStart, null, { ...prog!, fightWeek: { ...prog!.fightWeek!, kg } });
        expect([p.id, diet, kg, f.kind]).toEqual([p.id, diet, kg, 'ok']);
      }
  });
  it('36 Stunden: danach normal weiter', () => {
    const { profile, prog } = person('cut-36h');
    expect(allText(refuelOf(profile, prog))).toContain('ersten 24 Stunden');
  });
});

describe('kein Auffüll-Plan', () => {
  it('Jugend: nie ein Text zum Cut', () => {
    const { profile } = person('cut-jugend');
    expect(allText(refuelOf(profile, null))).not.toMatch(/cut|wasser|auffüll|gewicht/i);
  });
  it('Gesundheitsfrage mit Ja oder offen, fehlendes Gewicht', () => {
    const { p, profile } = person('cut-mann-24h-streng');
    expect(refuelOf(profile, progress(p, profile, false))).toMatchObject({ kind: 'kurz', reason: 'gesperrt' });
    expect(refuelOf(profile, progress(p, profile, null))).toMatchObject({ kind: 'kurz', reason: 'unbekannt' });
    expect(refuelOf(profile, null)).toMatchObject({ kind: 'kurz', reason: 'unbekannt' });
  });
  it('am letzten Tag abgebrochen: kein Auffüll-Plan', () => {
    const { profile, prog } = person('cut-mann-24h-streng');
    const day = shiftIso(fightDates(profile)!.weighIn, -1);
    expect(refuelOf(profile, { ...prog!, latest: { iso: day, kg: 78.3 } })).toMatchObject({ reason: 'gesperrt' });
  });
  it('nach dem Kampf: vorbei', () => {
    const { profile, prog } = person('cut-mann-24h-streng');
    expect(refuelOf(profile, prog, shiftIso(profile.fightDate!, 1))).toEqual({ kind: 'vorbei' });
    expect(refuelOf(profile, prog, profile.fightDate!).kind).toBe('plan');
  });
});

it('Wiegen nach dem Auffüllen ändert den Plan nicht', () => {
  const { profile } = person('cut-mann-24h-streng');
  const { fightWeekStart, weighIn } = fightDates(profile)!;
  const before = [[fightWeekStart, 78.5], [shiftIso(weighIn, -1), 76.3]].reduce((d, [date, kg]) => addEntry(d, { date: date as string, kg: kg as number }), emptyDiary());
  const at = (d: typeof before) => refuelOf(profile, { ...progressOf(d, profile, weighIn)!, cutHealthOk: true });
  expect(at(before).kind).toBe('plan');
  expect(at(addEntry(before, { date: weighIn, kg: 78.2 }))).toEqual(at(before));
});

it('eigene Ernährungsform: nur Pflanzliches; ohne passende Lebensmittel kein Absturz', () => {
  const { p, profile } = person('cut-mann-24h-streng');
  const custom: FighterProfile = { ...profile, nutrition: { ...profile.nutrition, diet: 'andere', dietCustom: 'koscher' } };
  const r = refuelOf(custom, progress(p, custom));
  if (r.kind !== 'plan') throw new Error(r.kind);
  expect(r.plan.meals.flatMap((m) => m.items).every((x) => x.food.herkunft === 'pflanzlich')).toBe(true);
});

describe('Uhrzeit des Wiegens (freiwillig)', () => {
  const { profile, prog } = person('cut-mann-24h-streng');
  const withTime = (p: FighterProfile, pr: WeightProgress | null, time: string | null) => {
    const f = fightWeek(p, fightDates(p)!.weighIn, null, pr, { time, kg: null });
    if (f.kind !== 'wiegen' || f.refuel.kind !== 'plan') throw new Error(f.kind);
    return f.refuel;
  };
  it('liest nur gültige Uhrzeiten', () => {
    expect([clockHours('18:30'), clockHours('00:00'), clockHours(''), clockHours(null), clockHours('24:00'), clockHours('abends')]).toEqual([18.5, 0, null, null, null, null]);
  });
  it('ohne Angabe bleibt alles wie vorher', () => {
    expect(withTime(profile, prog, null)).toEqual(refuelOf(profile, prog));
  });
  it('10 Uhr gewogen: Nacht von 23 bis 7 Uhr, Mahlzeiten mit Uhrzeit', () => {
    const { plan, timeMismatch } = withTime(profile, prog, '10:00');
    expect(timeMismatch).toBe(false);
    expect(plan.sleep).toEqual({ from: 13, to: 21 });
    const times = plan.meals.map((m) => whenText(m, plan.sleep, plan.weighInClock));
    expect(times[0]).toBe('10:30 Uhr');
    expect(times.at(-1)).toBe('am nächsten Tag 07:00 Uhr');
    expect(clockText(10, 24)).toBe('am nächsten Tag 10:00 Uhr');
  });
  it('Vorabend: passende Uhrzeit zählt, unpassende wird gemeldet und nicht benutzt', () => {
    const w = person('cut-frau-vegetarisch-12h');
    expect(withTime(w.profile, w.prog, '20:00').plan.sleep).toEqual({ from: 2, to: 10 });
    const wrong = withTime(w.profile, w.prog, '08:00');
    expect(wrong.timeMismatch).toBe(true);
    expect(wrong.plan).toEqual(planOf('cut-frau-vegetarisch-12h'));
  });
});

describe('Gewicht beim Wiegen (freiwillig)', () => {
  const at = (id: string, kg: number | null) => {
    const { profile, prog } = person(id);
    const f = fightWeek(profile, fightDates(profile)!.weighIn, null, prog, { time: null, kg });
    if (f.kind !== 'wiegen' || f.refuel.kind !== 'plan') throw new Error(f.kind);
    return f.refuel;
  };
  it('leichter als geplant: mehr Wasser ersetzen, Obergrenze bleibt', () => {
    const [plan, real] = [at('cut-mann-24h-streng', null), at('cut-mann-24h-streng', 74.4)];
    expect(plan).toMatchObject({ weight: 'fehlt', tooDry: false });
    expect(real).toMatchObject({ weight: 'ok', tooDry: false });
    expect(real.plan.electrolyteMl).toBeGreaterThan(plan.plan.electrolyteMl);
    expect(real.plan.ceilingKg).toBe(plan.plan.ceilingKg);
  });
  it('genau am Ziel: gleiche Mengen wie ohne Angabe; schwerer: weniger', () => {
    expect(at('cut-mann-24h-streng', 75).plan.electrolyteMl).toBe(planOf('cut-mann-24h-streng').electrolyteMl);
    expect(at('cut-mann-24h-streng', 76).plan.electrolyteMl).toBeLessThan(planOf('cut-mann-24h-streng').electrolyteMl);
  });
  it('zu viel Wasser weg: Warnung ganz oben', () => {
    const r = at('cut-mann-24h-streng', 73.5);
    expect(r.tooDry).toBe(true);
    expect(refuelText(r).sections[0].title).toContain('Achtung');
    expect(badSentences(allText(r))).toEqual([]);
    // Anfänger: schon bei wenig Wasserverlust, weil für ihn gar keiner geplant ist.
    expect(at('cut-anfaenger-betreut', 75).tooDry).toBe(false);
    expect(at('cut-anfaenger-betreut', 74).tooDry).toBe(true);
  });
  it('unglaubwürdige Zahl wird gemeldet und nicht benutzt', () => {
    const base = at('cut-mann-24h-streng', null).plan;
    for (const [kg, status, text] of [[78.5, 'zu-hoch', 'prüf die Zahl'], [90, 'zu-hoch', 'prüf die Zahl'], [60, 'zu-niedrig', 'ärztliche Hilfe']] as const) {
      const r = at('cut-mann-24h-streng', kg);
      expect(r).toMatchObject({ weight: status, plan: base });
      expect(weightError(r)).toContain(text);
      // Gefährlich niedrig: zusätzlich der Warnkasten ganz oben.
      expect(refuelText(r).sections[0].title.startsWith('Achtung')).toBe(status === 'zu-niedrig');
    }
  });
  it('alle Grenzen für jedes glaubwürdige Gewicht', () => {
    const bad: string[] = [];
    for (const startKg of [48, 78.5, 125])
      for (const hours of [0, 1, 2, 4, 6, 12, 24, 36, 72])
        for (const planned of [0.3, 1.5, 3.5, 5.5])
          for (const loss of [0.05, 0.3, 0.8, 1.5, 3, 5, 7, 9.9]) {
            const weighInKg = startKg * (1 - loss / 100);
            const stages = stagesFromWeight(startKg, weighInKg, cutStages(planned, hours, 7));
            const p = problems(refuelAmounts({ startKg, weighInKg, hours, daysBefore: Math.floor(hours / 24), stages }), stages);
            if (p.length) bad.push(`${startKg} kg, ${hours} h, ${planned} → ${loss} %: ${p.join('; ')}`);
          }
    expect(bad).toEqual([]);
  });
});
