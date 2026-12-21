import { buildShoppingList, checksFor, formatAmount, toggleCheck } from '@/lib/nutrition/shopping-list';
import type { NutritionPlan } from '@/lib/nutrition/plan-schema';
import { FOOD_BY_ID } from '@/data/foods';
import type { FighterProfile } from '@/types/profile';
import { PERSONAS } from '../../../../tests/fixtures/personas';

const base = PERSONAS.find((p) => p.id === 'mma-profi-8w')!.build('2026-12-21');
const profile = (n: Partial<FighterProfile['nutrition']> = {}): FighterProfile => ({
  ...base,
  nutrition: { ...base.nutrition, wanted: true, diet: 'omnivor', intolerances: [], dislikes: '', mealsPerDay: 4, ...n },
});

const meal = (zutaten: [string, number][]) => ({
  name: 'M', zeitpunkt: '12:00', gericht: 'G', zubereitung: 'Z',
  zutaten: zutaten.map(([food_id, gramm]) => ({ food_id, gramm })),
});
const plan: NutritionPlan = {
  tage: [
    { tag: 'mo', mahlzeiten: [meal([['haehnchenbrust', 150], ['reis', 100], ['brokkoli', 150], ['ei', 120]]), meal([['griech_joghurt', 200], ['parmesan', 10]])] },
    { tag: 'di', mahlzeiten: [meal([['haehnchenbrust', 600], ['reis', 120], ['milch_1_5', 300], ['vollkornbrot', 100]])] },
    { tag: 'mi', mahlzeiten: [meal([['haehnchenbrust', 300], ['olivenoel', 12], ['brokkoli', 140]])] },
  ],
  tipps: [], wuensche_umgesetzt: [], wuensche_nicht_umgesetzt: [],
};
const find = (l: ReturnType<typeof buildShoppingList>, id: string) => l.aisles.flatMap((a) => a.items).find((i) => i.id === id);

describe('Einkaufszettel', () => {
  it('zählt die Woche zusammen und sortiert nach Abteilung (Supermarkt-Reihenfolge)', () => {
    const l = buildShoppingList(plan, profile());
    expect(find(l, 'haehnchenbrust')!.grams).toBe(1050);
    expect(find(l, 'haehnchenbrust')!.amount).toBe('1,05 kg');
    expect(find(l, 'brokkoli')!.amount).toBe('290 g');
    expect(l.aisles.map((a) => a.key)).toEqual(['obst_gemuese', 'brot', 'fleisch_fisch', 'kuehlregal', 'trocken', 'gewuerze_oele']);
    expect(l.conflicts).toEqual([]);
  });

  it('Mengen werden aufgerundet, Eier in Stück, Milch in ml', () => {
    expect(find(buildShoppingList(plan, profile()), 'ei')!.amount).toBe('3 Stück');
    expect(find(buildShoppingList(plan, profile()), 'milch_1_5')!.amount).toBe('300 ml');
    expect(formatAmount(FOOD_BY_ID.get('reis')!, 221)).toBe('230 g');
    expect(formatAmount(FOOD_BY_ID.get('reis')!, 1201)).toBe('1,25 kg');
  });

  it('neue Unverträglichkeit nach dem Plan: Lebensmittel landet bei den Konflikten, nicht auf dem Zettel', () => {
    const l = buildShoppingList(plan, profile({ intolerances: ['Laktose'] }));
    expect(find(l, 'griech_joghurt')).toBeUndefined();
    expect(l.conflicts.map((c) => c.id).sort()).toEqual(['griech_joghurt', 'milch_1_5', 'parmesan']);
    expect(l.conflicts[0].conflict).toContain('Unverträglichkeit');
    expect(l.notes[0]).toContain('passen nicht mehr');
  });

  it('Abneigung und Ernährungsform werden auch geprüft', () => {
    expect(buildShoppingList(plan, profile({ dislikes: 'Brokkoli' })).conflicts.map((c) => c.id)).toEqual(['brokkoli']);
    expect(buildShoppingList(plan, profile({ diet: 'vegetarisch' })).conflicts.map((c) => c.id)).toContain('haehnchenbrust');
  });

  it('Hinweise: Halal-Kennzeichnung, Lab im Käse, Zutatenliste bei verpackten Lebensmitteln', () => {
    const halal = buildShoppingList(plan, profile({ diet: 'halal' }));
    expect(find(halal, 'haehnchenbrust')!.hints).toContain('Auf Halal-Kennzeichnung achten');
    expect(find(halal, 'parmesan')!.hints.join()).toContain('Lab');
    expect(find(halal, 'vollkornbrot')!.hints).toContain('Zutatenliste prüfen (Zusätze und Spuren)');
    const omni = buildShoppingList(plan, profile());
    expect(find(omni, 'vollkornbrot')!.hints).toEqual([]);
    expect(find(omni, 'brokkoli')!.hints).toEqual([]);
  });

  it('Abhaken gilt nur für denselben Zettel', () => {
    let checked = toggleCheck([], 'reis');
    checked = toggleCheck(checked, 'ei');
    checked = toggleCheck(checked, 'reis');
    expect(checked).toEqual(['ei']);
    expect(checksFor({ listKey: 'plan-1', checked }, 'plan-1')).toEqual(['ei']);
    expect(checksFor({ listKey: 'plan-1', checked }, 'plan-2')).toEqual([]);
    expect(checksFor('kaputt', 'plan-1')).toEqual([]);
  });
});
