// Schritt 6.5: Sauna/heißes Bad und Weightcut-Anleitung – wer darf, wie viel, wann ist Schluss.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { fightDates, shiftIso } from '@/lib/calc/fight-dates';
import { BLOCK_TEXT, CALL_112, cutGuide, doneText, FIRST_AID, HEAT_CONFIRM, methodLines, STOP_SIGNS } from '@/lib/nutrition/cut-guide';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { emptySession, heatState, heatStep, parseSession, stepLooksWrong, type HeatMethod, type HeatPlan, type HeatSession } from '@/lib/nutrition/heat';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';
import { CUT_PERSONAS } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
const H = WL.heat;
const person = (id: string) => CUT_PERSONAS.find((x) => x.id === id)!;

/** Zustand n Tage vor dem Wiegen, mit einem Tagebuch-Wert von diesem Tag. */
function at(profile: FighterProfile, startKg: number, o: { daysBefore?: number; ok?: boolean | null; todayKg?: number | null; stopped?: boolean } = {}) {
  const dates = fightDates(profile)!;
  const today = shiftIso(dates.weighIn, -(o.daysBefore ?? 1));
  const kg = o.todayKg === undefined ? Math.round((profile.targetWeightKg! + startKg * 0.025) * 10) / 10 : o.todayKg;
  const progress: WeightProgress | null =
    profile.age < 18
      ? null
      : {
          startIso: TODAY, startKg: profile.currentWeightKg, avgKg: null, adjustKcal: 0, fightWeek: { iso: dates.fightWeekStart, kg: startKg },
          latest: kg === null ? { iso: shiftIso(today, -1), kg: startKg - 1 } : { iso: today, kg }, cutHealthOk: o.ok === undefined ? true : o.ok, cutStopped: o.stopped,
        };
  const fight = fightWeek(profile, today, null, progress);
  return { fight, heat: heatState(profile, fight, progress, today) };
}
const man = () => ({ profile: person('cut-mann-24h-streng').build(TODAY), startKg: 78.5 });

describe('Wer darf in die Sauna oder ins heiße Bad?', () => {
  it('erfahrener Mann, 24 Std., Schwitzen geplant: ja, höchstens bis zur Wassergrenze', () => {
    const { profile, startKg } = man();
    const { fight, heat } = at(profile, startKg);
    if (heat.kind !== 'ok' || fight.kind !== 'ok') throw new Error(JSON.stringify(heat));
    expect(heat.plan.targetKg).toBe(75);
    expect(heat.plan.rounds).toEqual({ sauna: 3, bad: 2 });
    const { drinkLessPercent, sweatPercent } = fight.basis.weight.cutStages!;
    expect(heat.plan.limitKg).toBe(1.5);
    expect(heat.plan.limitKg + (startKg * drinkLessPercent) / 100).toBeLessThanOrEqual((startKg * 3) / 100 + 1e-9);
    // Nie mehr als die Menge, die auch im Ernährungsplan steht.
    expect(heat.plan.maxLossKg).toBeLessThanOrEqual((startKg * sweatPercent) / 100);
    expect(fight.week.warnings.join(' ')).toContain(`etwa ${heat.plan.maxLossKg.toLocaleString('de-DE')} kg durch leichtes Schwitzen`);
  });

  it.each([
    [3.9, null],
    [4.9, null],
    [5, { sauna: 2, bad: 1 }],
    [11.9, { sauna: 2, bad: 1 }],
    [12, { sauna: 3, bad: 2 }],
    [24, { sauna: 3, bad: 2 }],
  ])('%p Stunden bis zum Kampf → Durchgänge %p', (hours, rounds) => {
    // Ziel so, dass bei dieser Zeit Schwitzen nötig ist (knapp unter dem Höchstwert).
    const max = hours >= 24 ? 5.4 : hours >= 12 ? 4.5 : hours >= 4 ? 3.5 : 1.5;
    const startKg = 80;
    const profile = {
      ...man().profile, weighInHoursBeforeFight: hours, weighInDaysBeforeFight: hours === 24 ? 1 : 0, currentWeightKg: 80, targetWeightKg: Math.ceil(startKg * (1 - (max - 0.2) / 100) * 10) / 10,
    };
    // Heute noch so schwer, dass die ganze erlaubte Wassermenge gebraucht wird.
    const water = hours >= 12 ? 3 : hours >= 4 ? 2 : 1;
    const { heat, fight } = at(profile, startKg, { todayKg: Math.round((profile.targetWeightKg! + (startKg * water) / 100) * 10) / 10 });
    expect(fight.kind).toBe('ok');
    if (rounds === null) return expect(heat).toEqual({ kind: 'gesperrt', reason: 'zu-wenig-zeit' });
    if (heat.kind !== 'ok') throw new Error(heat.reason);
    expect(heat.plan.rounds).toEqual(rounds);
    // Unter 12 Std. 2 % Wasser insgesamt, davon 1 % durch weniger Trinken.
    expect(heat.plan.limitKg).toBe(hours >= 12 ? 1.6 : 0.8);
    expect(heat.plan.maxLossKg).toBeGreaterThan(0);
    expect(heat.plan.maxLossKg).toBeLessThanOrEqual(heat.plan.limitKg);
  });

  it('gesperrt: Fragen offen oder mit Ja, abgebrochen, zu früh, Gewicht von heute fehlt, zu schwer', () => {
    const { profile, startKg } = man();
    const reason = (o: Parameters<typeof at>[2]) => {
      const { heat } = at(profile, startKg, o);
      return heat.kind === 'gesperrt' ? heat.reason : 'ok';
    };
    expect(reason({ ok: null })).toBe('kein-cut');
    expect(reason({ ok: false })).toBe('kein-cut');
    expect(reason({ ok: false, stopped: true })).toBe('kein-cut');
    expect(reason({ todayKg: 79 })).toBe('kein-cut');
    expect(reason({ daysBefore: 2, todayKg: 76.5 })).toBe('noch-nicht');
    expect(reason({ daysBefore: 0 })).toBe('kein-cut');
    expect(reason({ todayKg: null })).not.toBe('ok');
    // Fast am Ziel: Schwitzen ist nicht mehr nötig.
    expect(reason({ todayKg: 75.5 })).toBe('nicht-noetig');
    expect(reason({ todayKg: 76.2 })).toBe('zu-wenig');
    expect(at(profile, startKg, { ok: false, stopped: true }).fight).toEqual({ kind: 'kein-cut', stopped: true });
  });

  it('alle Testpersonen: Anfänger, Jugendliche und Personen ohne geplantes Schwitzen bekommen nie einen Ablauf', () => {
    for (const p of CUT_PERSONAS) {
      const profile = p.build(TODAY);
      for (const daysBefore of [0, 1, 2, 5]) {
        const { heat, fight } = at(profile, p.startKg, { daysBefore });
        if (heat.kind !== 'ok') continue;
        expect(profile.age).toBeGreaterThanOrEqual(18);
        expect(profile.experience).not.toBe('anfaenger');
        expect(daysBefore).toBe(1);
        expect(profile.weighInHoursBeforeFight).toBeGreaterThanOrEqual(H.minRecoveryHours);
        if (fight.kind !== 'ok') throw new Error(fight.kind);
        expect(fight.basis.weight.cutStages!.sweatPercent).toBeGreaterThan(0);
      }
    }
    const beginner = person('cut-anfaenger-betreut');
    expect(at(beginner.build(TODAY), beginner.startKg).heat).toEqual({ kind: 'gesperrt', reason: 'anfaenger' });
    const young = person('cut-jugend');
    expect(at(young.build(TODAY), young.startKg).heat).toEqual({ kind: 'gesperrt', reason: 'jugend' });
  });
});

describe('Runden-Zettel', () => {
  const plan: HeatPlan = { targetKg: 75, maxLossKg: 1, limitKg: 1.5, rounds: { sauna: 3, bad: 2 } };
  const s = (beforeKg: number | null, rounds: number[] = [], method: HeatMethod | null = 'sauna'): HeatSession => ({ confirmed: true, method, beforeKg, rounds });

  it('erst bestätigen, dann wählen, dann wiegen', () => {
    expect(heatStep(plan, emptySession()).kind).toBe('bestaetigen');
    expect(heatStep(plan, s(null, [], null)).kind).toBe('methode');
    expect(heatStep(plan, s(null)).kind).toBe('vorher');
    // Ohne Bestätigung geht es nie weiter, auch wenn schon Zahlen da sind.
    expect(heatStep(plan, { ...s(76, [75.6]), confirmed: false }).kind).toBe('bestaetigen');
  });
  it('zählt Durchgänge und hört am Ziel auf', () => {
    expect(heatStep(plan, s(76))).toMatchObject({ kind: 'durchgang', no: 1, of: 3 });
    expect(heatStep(plan, s(76, [75.6]))).toMatchObject({ kind: 'durchgang', no: 2, of: 3 });
    expect(heatStep(plan, s(76, [75.6, 75]))).toMatchObject({ kind: 'fertig', reason: 'ziel' });
    expect(heatStep(plan, s(75))).toMatchObject({ kind: 'fertig', reason: 'ziel' });
  });
  it('hört auf, auch wenn noch Gewicht fehlt', () => {
    expect(heatStep(plan, s(76.2, [75.9, 75.7, 75.4]))).toMatchObject({ kind: 'fertig', reason: 'grenze' });
    expect(heatStep(plan, s(76.2, [75.9, 75.7], 'bad'))).toMatchObject({ kind: 'fertig', reason: 'grenze' });
    // Geplante Menge verbraucht, obwohl noch Durchgänge übrig sind.
    expect(heatStep(plan, s(76.4, [75.9, 75.4]))).toMatchObject({ kind: 'fertig', reason: 'grenze' });
    // Noch ein Durchgang wie der letzte ginge über die Sicherheitsgrenze.
    expect(heatStep(plan, s(76.4, [75.6]))).toMatchObject({ kind: 'fertig', reason: 'grenze' });
  });
  it('fängt nicht an, wenn zu viel fehlt; warnt, wenn zu viel weg ist', () => {
    expect(heatStep(plan, s(76.5)).kind).toBe('durchgang');
    expect(heatStep(plan, s(76.6))).toMatchObject({ kind: 'fertig', reason: 'nicht-erreichbar' });
    expect(heatStep(plan, s(76.4, [74.8]))).toMatchObject({ kind: 'fertig', reason: 'zu-viel' });
  });
  it('nie mehr Durchgänge und nie weiter nach der erlaubten Menge, egal welche Zahlen', () => {
    const bad: string[] = [];
    for (const method of ['sauna', 'bad'] as const)
      for (let before = 74; before <= 78; before += 0.3)
        for (const drop of [-0.4, 0, 0.1, 0.4, 0.8, 1.6]) {
          const rounds: number[] = [];
          for (let i = 0; i < 6; i++) {
            const step = heatStep(plan, s(before, rounds, method));
            if (step.kind !== 'durchgang') break;
            const lost = before - (rounds.at(-1) ?? before);
            if (step.no > plan.rounds[method] || lost >= plan.maxLossKg) bad.push(`${method} ${before} ${drop} ${i}`);
            rounds.push((rounds.at(-1) ?? before) - drop);
          }
          if (rounds.length > plan.rounds[method]) bad.push(`${method} ${before} ${drop}: ${rounds.length}`);
        }
    expect(bad).toEqual([]);
  });
  it('fragt bei auffälligen Zahlen nach und verwirft kaputte Daten', () => {
    expect(stepLooksWrong(76, 75.5)).toBe(false);
    expect(stepLooksWrong(76, 67.5)).toBe(true);
    expect(stepLooksWrong(76, 78)).toBe(true);
    expect(parseSession(null)).toEqual(emptySession());
    expect(parseSession({ confirmed: 'ja', method: 'dampf', beforeKg: 'x', rounds: [75, 'y'] })).toEqual(emptySession());
    expect(parseSession(s(76, [75.5]))).toEqual(s(76, [75.5]));
  });
});

describe('Texte', () => {
  const guideText = (p: FighterProfile) => cutGuide(p).flatMap((x) => [x.title, ...x.lines]).join('\n');
  const build = (id: string) => person(id).build(TODAY);

  it('nennt die Zahlen aus der Konfiguration und die Notfall-Hinweise', () => {
    const t = guideText(build('cut-mann-24h-streng'));
    for (const x of ['höchstens 80 °C', '37–38 °C', 'höchstens 3 Durchgänge', '112', 'Nie allein', 'Todesfälle']) expect(t).toContain(x);
    expect(t).toContain(STOP_SIGNS);
    expect(t).toContain(CALL_112);
    expect(guideText({ ...build('cut-mann-24h-streng'), weighInHoursBeforeFight: 6 })).toContain('bei dir höchstens 1 Durchgang.');
  });
  it('Anfänger und kurze Zeit: kein Ablauf, keine Temperatur', () => {
    for (const p of [build('cut-anfaenger-betreut'), build('cut-kurz-2h')]) {
      const t = guideText(p);
      expect(t).not.toMatch(/°C|Durchgäng/);
      expect(t).toContain('kein heißes Bad');
    }
  });
  it('Bestätigungen, Ablauf, Hilfe und Ende sagen das Nötige', () => {
    expect(HEAT_CONFIRM.join(' ')).toMatch(/Fachperson[\s\S]*Alkohol/);
    expect(methodLines('bad', 1).join(' ')).toContain('Nur 1 Durchgang.');
    expect(methodLines('sauna', 3).join(' ')).toContain('Höchstens 3 Durchgänge.');
    expect(FIRST_AID[0]).toContain('raus aus der Hitze');
    const plan: HeatPlan = { targetKg: 75, maxLossKg: 1, limitKg: 1.5, rounds: { sauna: 3, bad: 2 } };
    expect(doneText('grenze', 'sauna', plan, 0.4).lines.join(' ')).toContain('keinen weiteren Durchgang');
    expect(doneText('zu-viel', 'bad', plan, 0).title).toContain('Stopp');
    expect(Object.values(BLOCK_TEXT).every((t) => t.length > 20)).toBe(true);
  });
});
