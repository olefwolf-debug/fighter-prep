import { DIARY } from '@/config/diary-config';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import { weekTargets } from '@/lib/nutrition/week-targets';
import { NutritionPlanRequestSchema } from '@/lib/profile-schema';
import type { FighterProfile } from '@/types/profile';

import { addEntry, applyReview, emptyDiary, looksWrong, parseDiary, progressOf, removeEntry, review, weekAverage, withStart, type WeightDiary } from '../diary';
import { addDays, plannedCurve, progressBasis, startBasis } from '../progress';

const START = '2027-01-01';
const profile = (o: Partial<FighterProfile> = {}): FighterProfile => ({
  sport: 'MMA',
  fightDate: '2027-04-02',
  currentWeightKg: 80,
  targetWeightKg: 77.5,
  heightCm: 180,
  bodyFatPercent: 15,
  age: 30,
  sex: 'male',
  weighInHoursBeforeFight: 24,
  trainingSessions: (['mo', 'mi', 'fr'] as const).map((day) => ({ id: day, day, startTime: '18:00', durationMin: 90, intensity: 7, type: 'Sparring' })),
  equipment: [],
  injuries: '',
  nutrition: { wanted: true, diet: 'omnivor', dietCustom: '', intolerances: [], dislikes: '' },
  weightCutWanted: false,
  ...o,
});
const p = profile();

/** Tagebuch ab START mit einem Eintrag pro Tag; kg(n) = Gewicht am Tag n. */
function diaryOf(days: number, kg: (n: number) => number, prof = p): WeightDiary {
  let d = withStart(addEntry(emptyDiary(), { date: START, kg: kg(0) }), prof, START);
  for (let n = 1; n <= days; n++) d = addEntry(d, { date: addDays(START, n), kg: kg(n) });
  return d;
}
const basis = startBasis(p, { startIso: START, startKg: 80 });
const curve = plannedCurve(p, basis);
const day = (n: number) => addDays(START, n);
const kcal = (prof: FighterProfile, d: WeightDiary, iso: string) => weekTargets(prof, iso, null, progressOf(d, prof, iso))!.week.days.map((x) => x.targets.kcal);

describe('Einträge', () => {
  it('ein Eintrag pro Tag, sortiert, löschbar', () => {
    let d = addEntry(addEntry(emptyDiary(), { date: day(2), kg: 80 }), { date: day(1), kg: 81 });
    d = addEntry(d, { date: day(2), kg: 79.5 });
    expect(d.entries).toEqual([{ date: day(1), kg: 81 }, { date: day(2), kg: 79.5 }]);
    expect(removeEntry(d, day(1)).entries).toHaveLength(1);
  });
  it('Wochenschnitt zählt genau 7 Tage', () => {
    const d = diaryOf(8, (n) => (n < 2 ? 100 : 80));
    expect(weekAverage(d.entries, day(8))).toBe(80);
    expect(weekAverage([], day(8))).toBeNull();
  });
  it('kaputte gespeicherte Daten werden verworfen', () => {
    expect(parseDiary('x')).toEqual(emptyDiary());
    const d = parseDiary({ entries: [{ date: 'gestern', kg: 80 }, { date: START, kg: 9 }, null, { date: START, kg: 80 }], start: { iso: 1 }, adjustKcal: -9999 });
    expect(d.entries).toEqual([{ date: START, kg: 80 }]);
    expect(d.start).toBeNull();
    expect(d.adjustKcal).toBe(0);
  });
  it('gespeicherte Anpassung bleibt in den Grenzen', () => {
    expect(parseDiary({ ...diaryOf(3, () => 80), adjustKcal: -9999 }).adjustKcal).toBe(-DIARY.maxLowerTotalKcal);
  });
  it('fragt bei Tippfehlern nach', () => {
    const d = diaryOf(3, () => 80);
    expect(looksWrong(d, p, { date: day(4), kg: 88 })).toBe(true);
    expect(looksWrong(d, p, { date: day(4), kg: 79 })).toBe(false);
  });
});

describe('Startpunkt der Kurve', () => {
  it('bleibt fest, auch wenn das Gewicht sinkt', () => {
    expect(withStart(diaryOf(10, (n) => 80 - n * 0.1), p, day(10)).start).toMatchObject({ iso: START, kg: 80 });
  });
  it('neues Ziel: Kurve startet neu ab dem Wochenschnitt', () => {
    expect(withStart(diaryOf(10, () => 79), profile({ targetWeightKg: 78 }), day(10)).start).toMatchObject({ iso: day(10), kg: 79 });
  });
  it('neues Gewicht im Formular gewinnt', () => {
    expect(withStart(diaryOf(10, () => 79), profile({ currentWeightKg: 78 }), day(10)).start).toMatchObject({ iso: day(10), kg: 78 });
  });
});

describe('Einzelne Werte', () => {
  it('ein einzelner hoher Wert zählt nicht für die Berechnung', () => {
    const d = addEntry(diaryOf(0, () => 80), { date: day(9), kg: 84 });
    expect(progressOf(d, p, day(9))!.avgKg).toBeNull();
  });
  it('Korrektur am Starttag verschiebt den Start mit', () => {
    expect(addEntry(diaryOf(3, () => 80), { date: START, kg: 79 }).start!.kg).toBe(79);
    expect(removeEntry(diaryOf(3, () => 80), START).start).toBeNull();
  });
});

describe('Beurteilung', () => {
  it('Testfall nimmt wirklich ab', () => {
    expect(basis.dietWeeksPlan.length).toBeGreaterThan(3);
    expect(curve.at(21)).toBeLessThan(79.5);
  });
  it('unter 2 Wochen: noch kein Urteil', () => {
    expect(review(diaryOf(10, () => 80), p, day(10)).status).toBe('zu-wenig-daten');
  });
  it('zu wenige Einträge: kein Urteil', () => {
    const d = diaryOf(20, () => 80);
    const few = { ...d, entries: d.entries.filter((_, i) => i % 5 === 0) };
    expect(review(few, p, day(20)).status).toBe('zu-wenig-daten');
  });
  it('auf der Kurve: im Plan, keine Änderung', () => {
    const r = review(diaryOf(21, (n) => curve.at(n)), p, day(21));
    expect(r.status).toBe('im-plan');
    expect(r.newAdjustKcal).toBeNull();
  });
  it('einzelne Ausreißer ändern nichts', () => {
    expect(review(diaryOf(21, (n) => curve.at(n) + (n === 21 ? 1.5 : 0)), p, day(21)).newAdjustKcal).toBeNull();
  });
  it('kein Fortschritt: höchstens 150 kcal weniger, nie unter der Untergrenze, dann 2 Wochen Pause', () => {
    const d = diaryOf(28, () => 80);
    const r = applyReview(d, p, day(28));
    expect(r.review.status).toBe('zu-langsam');
    expect(r.diary.adjustKcal).toBeLessThan(0);
    expect(r.diary.adjustKcal).toBeGreaterThanOrEqual(-DIARY.maxLowerStepKcal);
    const [before, after] = [kcal(p, d, day(28)), kcal(p, r.diary, day(28))];
    const floor = progressBasis(p, progressOf(r.diary, p, day(28))!, day(28)).targets!.kcalFloor;
    after.forEach((k, i) => {
      expect(k).toBeLessThanOrEqual(before[i]);
      expect(before[i] - k).toBeLessThanOrEqual(DIARY.maxLowerStepKcal + 1);
      expect(k).toBeGreaterThanOrEqual(floor);
    });
    // Zweiter Aufruf am selben Tag ändert nichts mehr.
    expect(applyReview(r.diary, p, day(28)).diary.adjustKcal).toBe(r.diary.adjustKcal);
  });
  it('auch auf Dauer ohne Fortschritt nie mehr als die Gesamtgrenze', () => {
    let d = diaryOf(0, () => 80);
    for (let n = 1; n < 70; n++) d = applyReview(addEntry(d, { date: day(n), kg: 80 }), p, day(n)).diary;
    expect(d.adjustKcal).toBeGreaterThanOrEqual(-DIARY.maxLowerTotalKcal);
  });
  it('zu schnell: mehr essen und Warnung', () => {
    const d = diaryOf(21, (n) => 80 - n * 0.25);
    const r = applyReview(d, p, day(21));
    expect(r.review.status).toBe('zu-schnell');
    expect(r.diary.adjustKcal).toBeGreaterThan(0);
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
    expect(sum(kcal(p, r.diary, day(21)))).toBeGreaterThan(sum(kcal(p, d, day(21))));
  });
  it('Ziel nicht mehr sicher erreichbar: ehrlich sagen, nicht kürzen', () => {
    const hard = profile({ targetWeightKg: 75 });
    const r = review(diaryOf(70, () => 84, hard), hard, day(70));
    expect(r.status).toBe('nicht-erreichbar');
    expect(r.newAdjustKcal).toBeNull();
  });
  it('Kampfwoche: keine Anpassung', () => {
    const r = review(diaryOf(86, () => 80), p, day(86));
    expect(r.status).toBe('kampfwoche');
    expect(r.newAdjustKcal).toBeNull();
  });
  it('ohne Kampf (Gewicht halten): kein Kürzen', () => {
    const hold = profile({ fightDate: null, weighInHoursBeforeFight: null, targetWeightKg: null });
    const r = review(diaryOf(28, () => 81, hold), hold, day(28));
    expect(r.newAdjustKcal).toBeNull();
    expect(r.status).toBe('halten');
  });
  it('unter 18: Tagebuch ändert nie Kalorien', () => {
    const kid = profile({ age: 16, targetWeightKg: 80 });
    const d = diaryOf(28, () => 82, kid);
    expect(progressOf(d, kid, day(28))).toBeNull();
    expect(applyReview(d, kid, day(28)).diary.adjustKcal).toBe(0);
  });
});

describe('Ziele mit Tagebuch', () => {
  it('am Starttag dieselben Kalorien wie ohne Tagebuch', () => {
    const d = diaryOf(0, () => 80);
    expect(kcal(p, d, START)).toEqual(weekTargets(p, START)!.week.days.map((x) => x.targets.kcal));
  });
  it('Defizit bleibt im erlaubten Rahmen, auch wenn der Nutzer weit über der Kurve liegt', () => {
    for (const n of [0, 14, 28, 42, 56]) {
      const pr = progressOf(diaryOf(n, () => 80.5), p, day(n))!;
      const b = progressBasis(p, { ...pr, adjustKcal: -300 }, day(n));
      if (!b.targets) continue;
      expect((b.targets.dailyDeficitKcal * 7) / 7000).toBeLessThanOrEqual((b.limit.chronic.maxWeeklyPercent / 100) * 80.5 + 0.1);
      expect(b.targets.restDay.kcal).toBeGreaterThanOrEqual(b.targets.kcalFloor);
    }
  });
  it('F10: angehobene Tage bremsen die Kurve', () => {
    expect(curve.realisticEndKg).toBeGreaterThanOrEqual(curve.dietEndKg - 1e-6);
    expect(calcPlanBasis(p, new Date(2027, 0, 1)).weight.currentKg).toBe(80);
  });
  it('Server nimmt nur Werte in den Grenzen an', () => {
    const body = { profile: p, today: START, progress: { startIso: START, startKg: 80, avgKg: 80, adjustKcal: -150 } };
    expect(NutritionPlanRequestSchema.safeParse(body).success).toBe(true);
    expect(NutritionPlanRequestSchema.safeParse({ ...body, progress: { ...body.progress, adjustKcal: -900 } }).success).toBe(false);
    expect(NutritionPlanRequestSchema.safeParse({ ...body, progress: { ...body.progress, startIso: '2027-02-01' } }).success).toBe(false);
  });
});
