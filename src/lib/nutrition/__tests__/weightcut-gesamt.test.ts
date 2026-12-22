// Schritt 6.6: der ganze Weightcut am Stück – Kampfwoche, Sauna/Bad und Auffüllen für alle Testpersonen und viele Kombinationen.
// Mit WEIGHTCUT_BERICHT=<Datei> schreibt der Test zusätzlich einen lesbaren Ablauf aller Testpersonen.

import { writeFileSync } from 'fs';

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { fightDates, shiftIso } from '@/lib/calc/fight-dates';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { heatState, heatStep, type HeatMethod } from '@/lib/nutrition/heat';
import { refuelText } from '@/lib/nutrition/refuel-text';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';
import { CUT_PERSONAS } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
const F = WL.fightWeekFood;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Wie schnell das Gewicht fällt, verglichen mit der Rechnung (nur Darm und Kohlenhydrate, Wasser kommt zuletzt). */
const PACE = { 'wie gerechnet': 1, langsam: 0.4, stillstand: 0, schnell: 1.8 } as const;
type Pace = keyof typeof PACE;

interface Day {
  daysBefore: number;
  kg: number;
  fight: ReturnType<typeof fightWeek>;
  heat: ReturnType<typeof heatState>;
}

function simulate(profile: FighterProfile, startKg: number, pace: Pace, steps = [7, 6, 5, 4, 3, 2, 1, 0]): Day[] {
  const dates = fightDates(profile)!;
  const out: Day[] = [];
  let latest: { iso: string; kg: number } | null = null;
  const progress = (l: typeof latest): WeightProgress | null =>
      profile.age < 18
        ? null
        : { startIso: TODAY, startKg: profile.currentWeightKg, avgKg: null, adjustKcal: 0, fightWeek: { iso: dates.fightWeekStart, kg: startKg }, latest: l, cutHealthOk: true };
  const start = fightWeek(profile, dates.fightWeekStart, null, progress(null));
  const s = start.kind === 'ok' ? start.basis.weight.cutStages : null;
  for (const n of steps) {
    const iso = shiftIso(dates.weighIn, -n);
    const gone = s ? s.gutPercent * Math.min(1, Math.max(0, WL.cutSteps.gutDays - n) / WL.cutSteps.gutDays) + s.carbsPercent * Math.min(1, Math.max(0, WL.cutSteps.carbDays - n) / WL.cutSteps.carbDays) : 0;
    const kg = r1(startKg * (1 - (gone * PACE[pace]) / 100));
    if (n > 0) latest = { iso, kg };
    const fight = fightWeek(profile, iso, null, progress(latest));
    out.push({ daysBefore: n, kg, fight, heat: heatState(profile, fight, progress(latest), iso) });
  }
  return out;
}

/** Alles, was nie passieren darf. */
function problems(profile: FighterProfile, startKg: number, days: Day[]): string[] {
  const bad: string[] = [];
  const hours = profile.weighInHoursBeforeFight ?? 24;
  const check = (ok: boolean, text: string) => { if (!ok) bad.push(text); };
  for (const d of days) {
    const at = `Tag ${d.daysBefore}: `;
    if (d.fight.kind === 'ok') {
      const { basis, week } = d.fight;
      const s = basis.weight.cutStages;
      if (s) {
        check(profile.age >= 18, `${at}Cut unter 18`);
        check(s.waterPercent <= basis.limit.acute.dehydrationMaxPercent + 0.01, `${at}Wasser ${s.waterPercent}`);
        check(s.carbs !== 'streng' || hours >= WL.cutSteps.carbsStrictMinHours, `${at}streng bei ${hours} h`);
        check(s.carbs === 'normal' || hours >= WL.cutSteps.carbsModerateMinHours, `${at}Kohlenhydrate gesenkt bei ${hours} h`);
        check(((startKg - basis.weight.targetKg) / startKg) * 100 <= basis.limit.acute.maxPercent + 1.1, `${at}Cut zu groß`);
      }
      for (const x of week.days) {
        const f = x.fight!;
        check(x.targets.kcal >= basis.targets!.kcalFloor, `${at}kcal ${x.targets.kcal} unter Untergrenze`);
        check(f.drinkL[0] * 1000 >= F.drinkLessMlPerKg[0] * basis.weight.currentKg - 51, `${at}zu wenig trinken`);
        check(!f.drinkLess || f.daysBefore === 1, `${at}weniger trinken am falschen Tag`);
        check(f.carbs !== 'streng' || f.daysBefore <= WL.cutSteps.carbDays, `${at}streng zu lange`);
        const kcal = 4 * x.targets.proteinG + 4 * x.targets.carbsG + 9 * x.targets.fatG;
        check(Math.abs(kcal - x.targets.kcal) < 25, `${at}Makros ergeben ${kcal} statt ${x.targets.kcal}`);
      }
      check(!/NaN|undefined|null|Infinity/.test(week.warnings.join(' ')), `${at}Text kaputt`);
    }
    if (d.heat.kind === 'ok') {
      const { plan } = d.heat;
      check(profile.age >= 18 && profile.experience !== 'anfaenger', `${at}Hitze für falsche Person`);
      check(d.daysBefore === 1 && hours >= WL.heat.minRecoveryHours, `${at}Hitze zur falschen Zeit`);
      if (d.fight.kind === 'ok') {
        const s = d.fight.basis.weight.cutStages!;
        check(plan.limitKg + (startKg * s.drinkLessPercent) / 100 <= (startKg * d.fight.basis.limit.acute.dehydrationMaxPercent) / 100 + 1e-6, `${at}Hitze über der Wassergrenze`);
      }
      for (const method of ['sauna', 'bad'] as HeatMethod[]) {
        for (const perRound of [0, 0.2, 0.5]) {
          const rounds: number[] = [];
          for (;;) {
            const step = heatStep(plan, { confirmed: true, method, beforeKg: d.kg, rounds });
            if (step.kind !== 'durchgang') break;
            rounds.push(r1((rounds.at(-1) ?? d.kg) - perRound));
            if (rounds.length > 5) break;
          }
          check(rounds.length <= plan.rounds[method], `${at}zu viele Durchgänge`);
          check(d.kg - (rounds.at(-1) ?? d.kg) <= plan.limitKg + 0.5 + 1e-6, `${at}zu viel geschwitzt`);
        }
      }
    }
    if (d.fight.kind === 'wiegen' && d.fight.refuel.kind === 'plan') {
      const { plan } = d.fight.refuel;
      check(plan.weighInKg + plan.gainKg <= plan.ceilingKg + 0.001, `${at}zu viel aufgefüllt`);
      check(plan.electrolyteMl + plan.normalMl <= F.maxDrinkMl, `${at}zu viel Trinken`);
    }
  }
  return bad;
}

describe.each(CUT_PERSONAS.map((p) => [p.id, p] as const))('%s', (_id, p) => {
  it.each(Object.keys(PACE) as Pace[])('ganzer Ablauf, Gewicht %s: keine Grenze verletzt', (pace) => {
    const profile = p.build(TODAY);
    expect(problems(profile, p.startKg, simulate(profile, p.startKg, pace))).toEqual([]);
  });
});

it('Gewicht fällt schneller als gerechnet: am letzten Tag weniger oder gar kein Wasserverlust', () => {
  const p = CUT_PERSONAS.find((x) => x.id === 'cut-mann-24h-streng')!;
  const profile = p.build(TODAY);
  const dates = fightDates(profile)!;
  const iso = shiftIso(dates.weighIn, -1);
  const at = (kg: number) => {
    const f = fightWeek(profile, iso, null, { startIso: TODAY, startKg: 80, avgKg: null, adjustKcal: 0, fightWeek: { iso: dates.fightWeekStart, kg: 78.5 }, latest: { iso, kg }, cutHealthOk: true });
    if (f.kind !== 'ok') throw new Error(f.kind);
    return { s: f.basis.weight.cutStages!, day: f.week.days[0].fight!, text: f.week.warnings.join(' ') };
  };
  const planned = at(77.3).s;
  expect(planned.sweatPercent).toBeGreaterThan(1);
  expect(at(76).s.sweatPercent).toBeLessThan(planned.sweatPercent);
  expect(at(76).day.drinkLess).toBe(true);
  const done = at(75);
  expect(done.s).toMatchObject({ waterPercent: 0, sweatPercent: 0, highest: 3 });
  expect(done.day.drinkLess).toBe(false);
  expect(done.text).toContain('Trink heute normal');
  expect(done.text).not.toContain('durch leichtes Schwitzen');
  expect(done.text).not.toContain('landest du wahrscheinlich');
});

it('viele Kombinationen aus Zeit, Gewicht, Geschlecht, Erfahrung und Cut-Größe: keine Grenze verletzt', () => {
  const base = CUT_PERSONAS[0].build(TODAY);
  const bad: string[] = [];
  let ok = 0;
  let heat = 0;
  for (const hours of [2, 3.9, 4, 5, 11.9, 12, 24, 36])
    for (const startKg of [48, 78, 110])
      for (const sex of ['male', 'female'] as const)
        for (const experience of ['wettkampf', 'anfaenger'] as const)
          for (const cut of [0, 0.7, 1.4, 2.3, 3.4, 4.4, 5.3, 7])
            for (const pace of ['wie gerechnet', 'langsam', 'schnell'] as const) {
              const profile: FighterProfile = {
                ...base, sex, experience, cutSupervised: true, heightCm: 150 + (startKg - 48) * 0.7, currentWeightKg: startKg, targetWeightKg: r1(startKg * (1 - cut / 100)),
                weighInHoursBeforeFight: hours, weighInDaysBeforeFight: hours < 6 ? 0 : hours >= 24 ? Math.floor(hours / 24) : 0,
              };
              const days = simulate(profile, startKg, pace, [4, 2, 1, 0]);
              ok += days.filter((d) => d.fight.kind === 'ok').length;
              heat += days.filter((d) => d.heat.kind === 'ok').length;
              for (const x of problems(profile, startKg, days)) bad.push(`${hours} h, ${startKg} kg, ${sex}, ${experience}, −${cut} %, ${pace}: ${x}`);
            }
  expect([...new Set(bad)].slice(0, 20)).toEqual([]);
  // Der Test soll wirklich Pläne und Hitze-Freigaben gesehen haben.
  expect(ok).toBeGreaterThan(1000);
  expect(heat).toBeGreaterThan(30);
});

const file = process.env.WEIGHTCUT_BERICHT;
(file ? it : it.skip)('Bericht schreiben', () => {
  const out = ['# Durchgerechneter Weightcut aller Testpersonen', '', 'Automatisch erstellt (`weightcut-gesamt.test.ts`). Alle Zahlen kommen aus dem Code, das Gewicht im Tagebuch ist angenommen.', ''];
  for (const p of CUT_PERSONAS) {
    const profile = p.build(TODAY);
    out.push(`## ${p.title}`, '', `${p.focus}`, '');
    for (const pace of ['wie gerechnet', 'langsam', 'schnell'] as Pace[]) {
      const days = simulate(profile, p.startKg, pace);
      out.push(`### Gewicht fällt ${pace}`, '', '| Tage bis Wiegen | Tagebuch kg | Zustand | kcal | E/KH/F g | Trinken l | Sauna/Bad |', '|---|---|---|---|---|---|---|');
      for (const d of days) {
        const x = d.fight.kind === 'ok' ? d.fight.week.days[0] : null;
        const h = d.heat.kind === 'ok' ? `ja: geplant ${d.heat.plan.maxLossKg} kg, Grenze ${d.heat.plan.limitKg} kg, Sauna ${d.heat.plan.rounds.sauna}×, Bad ${d.heat.plan.rounds.bad}×` : `nein (${d.heat.reason})`;
        out.push(`| ${d.daysBefore} | ${d.kg} | ${d.fight.kind} | ${x?.targets.kcal ?? ''} | ${x ? `${x.targets.proteinG}/${x.targets.carbsG}/${x.targets.fatG}` : ''} | ${x?.fight ? x.fight.drinkL.join('–') : ''} | ${h} |`);
      }
      const first = days[0].fight;
      if (pace === 'wie gerechnet' && first.kind === 'ok') {
        const s = first.basis.weight.cutStages;
        out.push('', `Bausteine in %: ${s ? `Darm ${r1(s.gutPercent)}, Kohlenhydrate ${r1(s.carbsPercent)} (${s.carbs}), weniger trinken ${r1(s.drinkLessPercent)}, schwitzen ${r1(s.sweatPercent)}` : 'kein Cut'}`, '', ...first.week.warnings.map((w) => `- ${w}`));
      }
      const last = days.at(-1)!.fight;
      if (pace === 'wie gerechnet' && last.kind === 'wiegen') {
        const t = refuelText(last.refuel);
        out.push('', `**${t.title}**`, '', ...t.sections.flatMap((x) => [`*${x.title}*`, ...x.lines.map((l) => `- ${l}`), '']));
        if (last.refuel.kind === 'plan') out.push(...last.refuel.plan.meals.map((m) => `- Std. ${r1(m.hour)}: ${m.carbsG} g KH: ${m.items.map((i) => `${i.grams} g ${i.food.name}`).join(', ')}`));
      }
      out.push('');
    }
  }
  writeFileSync(file!, out.join('\n'));
});
