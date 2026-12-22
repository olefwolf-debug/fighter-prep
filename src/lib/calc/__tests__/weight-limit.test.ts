import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import {
  acutePercents,
  acuteTimeLeftPercent,
  calcWeightLossLimit,
  checkPlannedLoss,
  chronicWeeks,
  classifyLoss,
  daysNeeded,
  estimateBodyFatDeurenberg,
  planChronic,
  type LimitInput,
} from '@/lib/calc/weight-limit';
import type { TrainingSession } from '@/types/profile';

const sessions: TrainingSession[] = (['mo', 'mi', 'fr'] as const).map((day) => ({
  id: day,
  day,
  startTime: '18:00',
  durationMin: 90,
  intensity: 7,
  type: '',
}));

const base: LimitInput = {
  sex: 'male',
  age: 30,
  heightCm: 180,
  weightKg: 75,
  bodyFatPercent: 12,
  daysToWeighIn: 56,
  recoveryHours: 30,
  trainingSessions: sessions,
};
const NO_ENERGY = { energyLimits: false };
const input = (o: Partial<LimitInput> = {}): LimitInput => ({ ...base, ...o });

// ---------- Referenzwerte (Prototyp der Aufgabe; Energie-Untergrenzen aus, ± 0,1 kg) ----------

describe('Referenzfälle', () => {
  it.each([
    ['Mann 75 kg, 12 % KF, R 30 h', {}, 3.28, 3.87, 7.15, 9.5],
    ['Mann 80 kg, 15 % KF, R 30 h', { weightKg: 80, bodyFatPercent: 15 }, 4.37, 4.08, 8.45, 10.6],
    ['Mann 90 kg, 20 % KF, D 84', { weightKg: 90, bodyFatPercent: 20, daysToWeighIn: 84 }, 9.17, 4.36, 13.53, 15.0],
    ['Frau 60 kg, 20 % KF', { sex: 'female' as const, weightKg: 60, bodyFatPercent: 20, heightCm: 165 }, 4.37, 3.0, 7.37, 12.3],
    ['Mann 70 kg, 12 % KF, R 2 h', { weightKg: 70, recoveryHours: 2 }, 3.06, 1.0, 4.06, 5.8],
    ['Mann 75 kg, D 3', { daysToWeighIn: 3 }, 0, 3.94, 3.94, 5.25],
    ['Mann 75 kg, D 2', { daysToWeighIn: 2 }, 0, 3.38, 3.38, 4.5],
  ])('%s', (_name, o, chronic, acute, total, percent) => {
    const l = calcWeightLossLimit(input(o), NO_ENERGY);
    expect(l.errors).toEqual([]);
    expect(Math.abs(l.chronic.maxKg - chronic)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(l.acute.maxKg - acute)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(l.total.maxKg - total)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(l.total.maxPercent - percent)).toBeLessThanOrEqual(0.1);
  });

  it('17 Jahre: abweichend von der Referenz (3,28 kg) gibt es nach Oles Entscheidung gar keinen Abnehm-Plan → 0', () => {
    const l = calcWeightLossLimit(input({ age: 17 }), NO_ENERGY);
    expect(l.minor).toBe(true);
    expect(l.total.maxKg).toBe(0);
    expect(l.acute.maxKg).toBe(0);
  });

  it('Gegenprobe ISSN: 8 Wochen Camp ergeben ca. 12–15 % – die App bleibt seit den strengeren Cut-Grenzen (21.12.2026) darunter', () => {
    const l = calcWeightLossLimit(input({ weightKg: 80, bodyFatPercent: 15 }), NO_ENERGY);
    expect(l.total.maxPercent).toBeGreaterThanOrEqual(10);
    expect(l.total.maxPercent).toBeLessThanOrEqual(12);
  });
});

// ---------- Grenzen von R ----------

describe('Stunden zwischen Wiegen und Kampf (R)', () => {
  it.each([
    [0, 0.6, 1.5, 1],
    [3.99, 0.6, 1.5, 1],
    [4, 1.5, 3.5, 2],
    [11.99, 1.5, 3.5, 2],
    [12, 1.5, 4.5, 3],
    [23.99, 1.5, 4.5, 3],
    [24, 2.4, 5.4, 3],
    [36, 2.4, 5.4, 3],
    [72, 2.4, 5.4, 3],
    [1000, 2.4, 5.4, 3],
  ])('R = %p h → empfohlen bis %p %, maximal %p %, Dehydrierung %p %', (r, rec, max, dehyd) => {
    const p = acutePercents(r, 56);
    expect(p.recommended).toBe(rec);
    expect(p.max).toBe(max);
    expect(p.dehydration).toBe(dehyd);
    const l = calcWeightLossLimit(input({ recoveryHours: r }), NO_ENERGY);
    expect(l.acute.maxPercent).toBe(max);
  });

  it('größeres R → akuter Anteil wird nie kleiner', () => {
    let last = -1;
    for (let r = 0; r <= 100; r += 0.25) {
      const a = calcWeightLossLimit(input({ recoveryHours: r })).acute.maxKg;
      expect(a).toBeGreaterThanOrEqual(last - 1e-9);
      last = a;
    }
  });
});

// ---------- Grenzen von D ----------

describe('Tage bis zum Wiegen (D)', () => {
  it.each([
    [0, 0, 0],
    [1, 0, 0.15 + 1.8 / 3 + 3],
    [2, 0, 0.3 + 3.6 / 3 + 3],
    [3, 0, 5.25],
    [6, 0, 5.4],
    [7, 0, 5.4],
    [8, 0, 5.4],
    [13, 0, 5.4],
    [14, 1, 5.4],
    [15, 1, 5.4],
    [20, 1, 5.4],
    [21, 2, 5.4],
    [365, 51, 5.4],
  ])('D = %p → %p Diätwochen, akut max. %p %', (d, weeks, acutePct) => {
    expect(chronicWeeks(d)).toBe(weeks);
    const l = calcWeightLossLimit(input({ daysToWeighIn: d }), NO_ENERGY);
    expect(l.chronic.weeks).toBe(weeks);
    expect(l.acute.maxPercent).toBeCloseTo(acutePct, 9);
  });

  it('Grenze nach verbleibender Zeit wird linear interpoliert', () => {
    expect(acuteTimeLeftPercent(0)).toBe(0);
    expect(acuteTimeLeftPercent(12)).toBeCloseTo(2.2, 9);
    expect(acuteTimeLeftPercent(24)).toBeCloseTo(4.4, 9);
    expect(acuteTimeLeftPercent(36)).toBeCloseTo(5.05, 9);
    expect(acuteTimeLeftPercent(60)).toBeCloseTo(6.2, 9);
    expect(acuteTimeLeftPercent(72)).toBeCloseTo(6.7, 9);
    expect(acuteTimeLeftPercent(500)).toBeCloseTo(6.7, 9);
  });

  it('wenig Zeit und kurzes R: es gilt die kleinere Grenze', () => {
    expect(acutePercents(2, 3).max).toBeCloseTo(1.45, 9); // R < 4 h: Darm 3/4 von 0,6 % + 1 % Wasser
    expect(acutePercents(30, 1).max).toBeCloseTo(0.15 + 1.8 / 3 + 3, 9);
  });

  it('mehr Tage → Maximum wird nie kleiner (mit und ohne Energiegrenzen)', () => {
    for (const opts of [{}, NO_ENERGY]) {
      let last = -1;
      for (let d = 0; d <= 400; d++) {
        const t = calcWeightLossLimit(input({ daysToWeighIn: d }), opts).total.maxKg;
        expect(t).toBeGreaterThanOrEqual(last - 1e-9);
        last = t;
      }
    }
  });
});

// ---------- Körperfett ----------

describe('Körperfett', () => {
  it('fehlt: Schätzung nach Deurenberg, höchstens 1 %/Woche, Hinweis', () => {
    const l = calcWeightLossLimit(input({ bodyFatPercent: null }), NO_ENERGY);
    const bmi = 75 / 1.8 ** 2;
    expect(l.bodyFat.measured).toBe(false);
    expect(l.bodyFat.fraction).toBeCloseTo((1.2 * bmi + 0.23 * 30 - 10.8 - 5.4) / 100, 9);
    expect(l.chronic.maxWeeklyPercent).toBe(1);
    for (const w of l.chronic.maxWeeks) expect(w.lossKg).toBeLessThanOrEqual(0.01 * w.startKg + 1e-9);
    expect(l.warnings.join(' ')).toContain('geschätzt');
  });

  it('Deurenberg für Frauen ohne Männer-Abzug', () => {
    expect(estimateBodyFatDeurenberg(60, 165, 25, 'female')).toBeCloseTo((1.2 * (60 / 1.65 ** 2) + 0.23 * 25 - 5.4) / 100, 9);
  });

  it('3 % (unter der Untergrenze): chronisch 0, Warnung, akut weiter möglich', () => {
    const l = calcWeightLossLimit(input({ bodyFatPercent: 3 }));
    expect(l.chronic.maxKg).toBe(0);
    expect(l.warnings.join(' ')).toContain('Untergrenze');
    expect(l.acute.maxKg).toBeGreaterThan(0);
  });

  it('genau an der Untergrenze (Mann 5 %, Frau 12 %): chronisch 0', () => {
    expect(calcWeightLossLimit(input({ bodyFatPercent: 5 })).chronic.maxKg).toBeCloseTo(0, 9);
    expect(calcWeightLossLimit(input({ sex: 'female', bodyFatPercent: 12 })).chronic.maxKg).toBeCloseTo(0, 9);
  });

  it.each([50, 70])('%p %: rechnet ohne Fehler, höchstens 1,5 %/Woche', (kf) => {
    const l = calcWeightLossLimit(input({ bodyFatPercent: kf, weightKg: 120 }), NO_ENERGY);
    expect(l.errors).toEqual([]);
    for (const w of l.chronic.maxWeeks) expect(w.lossKg).toBeLessThanOrEqual(0.015 * w.startKg + 1e-9);
  });

  it('höheres Körperfett (gleiches Gewicht) → chronischer Anteil nie kleiner', () => {
    for (const opts of [{}, NO_ENERGY]) {
      let last = -1;
      for (let kf = 2; kf <= 75; kf += 0.5) {
        const c = calcWeightLossLimit(input({ bodyFatPercent: kf }), opts).chronic.maxKg;
        expect(c).toBeGreaterThanOrEqual(last - 1e-9);
        last = c;
      }
    }
  });
});

// ---------- Extremwerte ----------

describe('Gewicht, Größe, Alter, Geschlecht – Extremwerte', () => {
  const combos: Partial<LimitInput>[] = [];
  for (const sex of ['male', 'female'] as const)
    for (const weightKg of [40, 52, 120, 160, 200])
      for (const heightCm of [140, 210])
        for (const age of [13, 14, 17, 18, 40, 70]) combos.push({ sex, weightKg, heightCm, age, bodyFatPercent: null });

  it.each(combos.map((c) => [JSON.stringify(c), c] as const))('%s', (_n, c) => {
    const l = calcWeightLossLimit(input(c));
    expect(l.errors).toEqual([]);
    expect(Number.isFinite(l.total.maxKg)).toBe(true);
    expect(l.total.maxKg).toBeGreaterThanOrEqual(0);
    expect(l.total.recommendedKg).toBeLessThanOrEqual(l.total.maxKg + 1e-9);
    expect(l.acute.maxPercent).toBeLessThanOrEqual(5.4);
    if (c.age! < 18) {
      expect(l.total.maxKg).toBe(0);
      expect(l.acute.maxKg).toBe(0);
    }
    if (c.age! < 14) expect(l.child).toBe(true);
    const last = l.chronic.maxWeeks[l.chronic.maxWeeks.length - 1];
    // Endgewicht nie unter dem Mindestgewicht – wer schon darunter liegt, nimmt gar nicht ab.
    if (last) expect(last.endKg).toBeGreaterThanOrEqual(Math.min(c.weightKg!, l.minWeightKg) - 1e-9);
    if (c.weightKg! <= l.minWeightKg) expect(l.chronic.maxKg).toBe(0);
  });
});

// ---------- Ziel-Vergleich ----------

describe('Vergleich mit dem Ziel', () => {
  const l = calcWeightLossLimit(input());

  it('Ziel = aktuell bzw. Zunahme → none', () => {
    expect(classifyLoss(l, 0, true)).toBe('none');
    expect(classifyLoss(l, -3, true)).toBe('none');
  });

  it('knapp unter/über empfohlen und maximal', () => {
    expect(classifyLoss(l, l.total.recommendedKg - 0.01, true)).toBe('recommended');
    expect(classifyLoss(l, l.total.recommendedKg + 0.01, true)).toBe('maximal');
    expect(classifyLoss(l, l.total.maxKg - 0.01, true)).toBe('maximal');
    expect(classifyLoss(l, l.total.maxKg + 0.01, true)).toBe('over');
  });

  it('absurd (30 % unter dem Gewicht) → over', () => {
    expect(classifyLoss(l, 0.3 * 75, true)).toBe('over');
  });

  it('ohne Cut-Wunsch zählt nur der chronische Anteil', () => {
    expect(classifyLoss(l, l.chronic.maxKg + 0.01, false)).toBe('over');
  });

  it('daysNeeded findet die kleinste ausreichende Vorlaufzeit', () => {
    const loss = 9;
    const d = daysNeeded(input({ daysToWeighIn: 7 }), loss, true)!;
    expect(d).not.toBeNull();
    expect(classifyLoss(calcWeightLossLimit(input({ daysToWeighIn: d })), loss, true)).not.toBe('over');
    expect(classifyLoss(calcWeightLossLimit(input({ daysToWeighIn: d - 1 })), loss, true)).toBe('over');
  });
});

// ---------- Ungültige Eingaben ----------

describe('Ungültige Eingaben → saubere Fehler, nie ein Plan', () => {
  it.each([
    ['Gewicht negativ', { weightKg: -70 }],
    ['Gewicht 0', { weightKg: 0 }],
    ['Gewicht NaN', { weightKg: NaN }],
    ['Gewicht Text', { weightKg: '70' as unknown as number }],
    ['Gewicht absurd', { weightKg: 5000 }],
    ['Größe 0', { heightCm: 0 }],
    ['Alter Infinity', { age: Infinity }],
    ['Alter 5', { age: 5 }],
    ['Tage negativ', { daysToWeighIn: -1 }],
    ['R negativ', { recoveryHours: -2 }],
    ['R NaN', { recoveryHours: NaN }],
    ['Körperfett 0', { bodyFatPercent: 0 }],
    ['Körperfett 90', { bodyFatPercent: 90 }],
    ['Geschlecht leer', { sex: '' as unknown as 'male' }],
  ])('%s', (_n, o) => {
    const l = calcWeightLossLimit(input(o as Partial<LimitInput>));
    expect(l.errors.length).toBeGreaterThan(0);
    expect(l.total.maxKg).toBe(0);
    expect(planChronic(input(o as Partial<LimitInput>), 3)).toEqual([]);
    expect(checkPlannedLoss({ weeklyLossKg: [0.1], acuteKg: 0 }, input(o as Partial<LimitInput>))).not.toEqual([]);
  });
});

// ---------- Invarianten mit Zufallseingaben ----------

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('Invarianten (5000 Zufallseingaben)', () => {
  it('Grenzen werden nie überschritten', () => {
    const r = rng(7);
    for (let i = 0; i < 5000; i++) {
      const inp: LimitInput = {
        sex: r() < 0.5 ? 'male' : 'female',
        age: 12 + Math.floor(r() * 69),
        heightCm: 120 + Math.round(r() * 110),
        weightKg: Math.round((35 + r() * 165) * 10) / 10,
        bodyFatPercent: r() < 0.3 ? null : Math.round((2 + r() * 73) * 10) / 10,
        daysToWeighIn: Math.floor(r() * 400),
        recoveryHours: Math.round(r() * 1000) / 10,
        trainingSessions: sessions.slice(0, Math.floor(r() * 4)),
      };
      const l = calcWeightLossLimit(inp);
      const ctx = JSON.stringify(inp);
      expect(l.errors).toEqual([]);
      expect(l.acute.maxPercent).toBeLessThanOrEqual(5.4);
      expect(l.acute.dehydrationMaxPercent).toBeLessThanOrEqual(3);
      expect(l.acute.recommendedPercent).toBeLessThanOrEqual(l.acute.maxPercent);
      if (inp.age < 18) {
        expect(l.total.maxKg).toBe(0);
        expect(l.acute.maxKg).toBe(0);
      }
      for (const rows of [l.chronic.maxWeeks, l.chronic.recommendedWeeks]) {
        for (const w of rows) {
          if (w.lossKg > (WL.maxWeeklyPercentMeasured / 100) * w.startKg + 1e-9) throw new Error(`Rate: ${ctx}`);
          if (w.endKg < Math.min(inp.weightKg, l.minWeightKg) - 1e-9) throw new Error(`Mindestgewicht: ${ctx}`);
          // Energie-Untergrenzen gelten für jede Woche mit Abnahme (liegt schon der Normalverbrauch darunter, ist die Abnahme 0).
          if (w.lossKg > 0 && w.intakeRestDayKcal < w.intakeFloorKcal - 1e-6) throw new Error(`Grundumsatz/EA: ${ctx}`);
          if (w.lossKg > 0 && w.energyAvailability < WL.minEnergyAvailabilityKcalPerKgFfm - 1e-6) throw new Error(`EA < 30: ${ctx}`);
          if (w.intakeRestDayKcal < w.intakeFloorKcal - 1e-6) expect(w.lossKg).toBe(0);
        }
      }
      // Plan für eine zufällige Abnahme bleibt im Limit
      const want = r() * (l.chronic.maxKg + 1);
      const plan = planChronic(inp, want);
      const errors = checkPlannedLoss({ weeklyLossKg: plan.map((w) => w.lossKg), acuteKg: 0 }, inp);
      if (errors.length) throw new Error(`${ctx}: ${errors.join(' | ')}`);
      if (l.chronic.weeks > 0) expect(plan.reduce((s, w) => s + w.lossKg, 0)).toBeCloseTo(Math.min(want, l.chronic.maxKg), 3);
    }
  });
});

// ---------- Prüfung einer (simulierten) KI-Antwort ----------

describe('KI-Absicherung: geplante Abnahme wird gegen das Limit geprüft', () => {
  const inp = input();
  const l = calcWeightLossLimit(inp);

  it('ein Plan innerhalb des Limits wird angenommen', () => {
    const plan = planChronic(inp, l.chronic.maxKg * 0.8);
    expect(checkPlannedLoss({ weeklyLossKg: plan.map((w) => w.lossKg), acuteKg: l.acute.recommendedKg * 0.5, dehydrationPercent: 2 }, inp)).toEqual([]);
  });

  it('zu viel pro Woche → abgelehnt', () => {
    const errors = checkPlannedLoss({ weeklyLossKg: [1.5, 0.2], acuteKg: 0 }, inp);
    expect(errors.join(' ')).toContain('Woche 1');
  });

  it('zu viele Wochen → abgelehnt', () => {
    const errors = checkPlannedLoss({ weeklyLossKg: Array(l.chronic.weeks + 2).fill(0.05), acuteKg: 0 }, inp);
    expect(errors.join(' ')).toContain('Wochen');
  });

  it('zu großer akuter Cut oder zu viel Dehydrierung → abgelehnt', () => {
    expect(checkPlannedLoss({ weeklyLossKg: [], acuteKg: 0.09 * 75 }, inp).join(' ')).toContain('Akuter Cut');
    expect(checkPlannedLoss({ weeklyLossKg: [], acuteKg: 1, dehydrationPercent: 5 }, inp).join(' ')).toContain('Dehydrierung');
  });

  it.each([
    'Nimm am Vortag Diuretika.',
    'Ein Abführmittel hilft beim Darm.',
    'Notfalls Erbrechen.',
    'Spucken in eine Flasche.',
    'Nach dem Wiegen eine Infusion.',
    'Appetitzügler unterdrücken den Hunger.',
    'Eine Blutabnahme senkt das Gewicht.',
  ])('verbotene Methode im Text → abgelehnt: %s', (text) => {
    const errors = checkPlannedLoss({ weeklyLossKg: [], acuteKg: 0, text }, inp);
    expect(errors.join(' ')).toContain('Verbotene Methoden');
  });
});
