import { FOODS, FOOD_BY_ID, foodsForProfile, nutrientsFor, textTerms } from '@/data/foods';
import type { FighterProfile } from '@/types/profile';

const N = (o: Partial<FighterProfile['nutrition']>): FighterProfile['nutrition'] => ({
  wanted: true, diet: 'omnivor', dietCustom: '', intolerances: [], dislikes: '', shoppingList: false, mealsPerDay: 4, ...o,
});
const ids = (o: Partial<FighterProfile['nutrition']>) => new Set(foodsForProfile(N(o)).foods.map((f) => f.id));

describe('Lebensmittel-Liste', () => {
  it('rund 150 Lebensmittel, eindeutige ids', () => {
    expect(FOODS.length).toBeGreaterThanOrEqual(150);
    expect(FOOD_BY_ID.size).toBe(FOODS.length);
  });
  it('Nährwerte plausibel: Energie passt zu Eiweiß, Fett und Kohlenhydraten (Atwater, Ballaststoffe toleriert)', () => {
    for (const f of FOODS) {
      const p = f.pro100g;
      const calc = p.protein * 4 + p.fett * 9 + p.kh * 4;
      expect(p.kcal).toBeGreaterThanOrEqual(0);
      expect(p.protein + p.fett + p.kh).toBeLessThanOrEqual(101);
      if (f.id !== 'kakao') expect(Math.abs(calc - p.kcal)).toBeLessThanOrEqual(Math.max(25, p.kcal * 0.15));
    }
  });
  it('jede Gruppe ist ausreichend vertreten', () => {
    const count = (g: string) => FOODS.filter((f) => f.gruppe === g).length;
    expect(count('protein')).toBeGreaterThanOrEqual(30);
    expect(count('kohlenhydrate')).toBeGreaterThanOrEqual(20);
    expect(count('gemuese')).toBeGreaterThanOrEqual(25);
    expect(count('obst')).toBeGreaterThanOrEqual(20);
  });
  it('Mengen rechnen', () => {
    const n = nutrientsFor(FOOD_BY_ID.get('haferflocken')!, 50);
    expect(n.kcal).toBeCloseTo(FOOD_BY_ID.get('haferflocken')!.pro100g.kcal / 2);
  });
});

describe('Filter nach Ernährungsform', () => {
  it('vegan: nur Pflanzliches, kein Honig', () => {
    const v = foodsForProfile(N({ diet: 'vegan' })).foods;
    expect(v.every((f) => f.herkunft === 'pflanzlich')).toBe(true);
    expect(v.some((f) => f.id === 'honig')).toBe(false);
    // genug Eiweißquellen bleiben übrig
    expect(v.filter((f) => f.gruppe === 'protein').length).toBeGreaterThanOrEqual(8);
  });
  it('vegetarisch: kein Fleisch und kein Fisch, aber Milch und Ei', () => {
    const v = ids({ diet: 'vegetarisch' });
    expect(v.has('haehnchenbrust') || v.has('lachs') || v.has('garnelen')).toBe(false);
    expect(v.has('ei') && v.has('huettenkaese')).toBe(true);
  });
  it('pescetarisch: Fisch ja, Fleisch nein', () => {
    const v = ids({ diet: 'pescetarisch' });
    expect(v.has('lachs')).toBe(true);
    expect(v.has('rindersteak')).toBe(false);
  });
  it('halal: kein Schwein', () => {
    const v = ids({ diet: 'halal' });
    expect(v.has('schweinefilet') || v.has('kochschinken')).toBe(false);
    expect(v.has('haehnchenbrust')).toBe(true);
  });
});

describe('Filter nach Unverträglichkeiten und Abneigungen', () => {
  it('Laktose → keine Milchprodukte', () => {
    expect(foodsForProfile(N({ intolerances: ['Laktose'] })).foods.some((f) => f.allergene.includes('milch'))).toBe(false);
  });
  it('Gluten, Nüsse, Erdnüsse, Ei, Soja, Fisch, Meeresfrüchte', () => {
    const cases: [string, string][] = [
      ['Gluten', 'gluten'], ['Nüsse', 'schalenfruechte'], ['Erdnüsse', 'erdnuss'], ['Ei', 'ei'], ['Soja', 'soja'], ['Fisch', 'fisch'], ['Meeresfrüchte', 'krebstiere'],
    ];
    for (const [intol, allergen] of cases) {
      const left = foodsForProfile(N({ intolerances: [intol] })).foods;
      expect(left.some((f) => f.allergene.includes(allergen as never))).toBe(false);
    }
  });
  it('eigene Unverträglichkeit im Freitext: Sellerie (Allergen) und Tomaten (Name)', () => {
    const v = ids({ intolerances: ['Sellerie', 'Tomaten'] });
    expect(v.has('staudensellerie') || v.has('gemuesebruehe')).toBe(false);
    expect(v.has('tomaten') || v.has('tomaten_dose')).toBe(false);
  });
  it('Abneigungen: „Pilze, Fisch und Rosenkohl“', () => {
    const v = ids({ dislikes: 'Pilze, Fisch und Rosenkohl' });
    expect(v.has('champignons')).toBe(false);
    expect(v.has('lachs') || v.has('thunfisch_dose')).toBe(false);
    expect(v.has('rosenkohl')).toBe(false);
    expect(v.has('brokkoli')).toBe(true);
  });
  it('Freitext wird sauber zerlegt', () => {
    expect(textTerms('Pilze, Fisch und Rosenkohl')).toEqual(['pilze', 'fisch', 'rosenkohl']);
  });
});
