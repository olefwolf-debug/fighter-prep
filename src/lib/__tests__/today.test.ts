import { demoProfile, demoTrainingPlan } from '@/lib/demo';
import { shownNutrition } from '@/lib/nutrition/shown-plan';
import { calendarDay } from '@/lib/plan-calendar';
import type { StoredTrainingPlan } from '@/lib/storage';
import { todayTraining } from '@/lib/today';
import { addDays } from '@/lib/weight/progress';

const T = '2026-12-22'; // Dienstag
const { profile } = demoProfile(new Date(2026, 11, 22));
const stored = { ...demoTrainingPlan(profile, T), profile, createdAt: `${T}T08:00:00.000Z`, version: 1 } as StoredTrainingPlan;

describe('Training heute', () => {
  it('ohne Plan: Training aus den Angaben am richtigen Wochentag', () => {
    expect(todayTraining(profile, null, T).items).toEqual([]);
    expect(todayTraining(profile, null, addDays(T, 1)).items).toEqual([{ title: 'Sparring', minutes: 90, time: '18:30', extra: false }]);
  });
  it('mit Plan: an jedem Tag gleich viele Einheiten wie im Kalender, nach Uhrzeit', () => {
    let extras = 0;
    for (let n = 0; n < 84; n++) {
      const iso = addDays(T, n);
      const day = calendarDay(iso, stored.phases, stored.plan, profile.trainingSessions);
      const items = todayTraining(profile, stored, iso).items;
      if (day.phaseKey !== null) expect(items).toHaveLength(day.regular.length + day.extra.length);
      extras += items.filter((i) => i.extra).length;
      const times = items.map((i) => i.time ?? '99');
      expect(times).toEqual([...times].sort());
    }
    expect(extras).toBeGreaterThan(10);
  });
  it('Wiegen und Kampf werden angezeigt, nach dem Kampf wieder das normale Training', () => {
    expect(todayTraining(profile, stored, profile.fightDate!).isFight).toBe(true);
    expect(todayTraining(profile, stored, addDays(profile.fightDate!, -1)).isWeighIn).toBe(true);
    const after = Array.from({ length: 7 }, (_, i) => todayTraining(profile, stored, addDays(profile.fightDate!, 7 + i)));
    expect(after.reduce((s, d) => s + d.items.length, 0)).toBe(profile.trainingSessions.length);
  });
  it('geänderte Angaben: Plan gilt als veraltet', () => {
    expect(todayTraining(profile, stored, T).outdated).toBe(false);
    expect(todayTraining({ ...profile, equipment: [] }, stored, T).outdated).toBe(true);
  });
});

describe('Essen heute', () => {
  it('ohne Plan gibt es Tagesziele, aber keine Mahlzeiten', () => {
    const f = shownNutrition(profile, T, null, stored, null);
    expect(f.week?.days).toHaveLength(7);
    expect(f.shown).toBeNull();
    expect(f.needsNew).toBe(false);
  });
});
