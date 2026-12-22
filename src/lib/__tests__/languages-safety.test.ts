// Sicherheitsprüfungen müssen auch greifen, wenn auf Englisch oder Spanisch geschrieben wird.

import { MAX_TEST_TERMS } from '@/config/training-config';
import { allergensInText, foodsForProfile } from '@/data/foods';
import { demoProfile } from '@/lib/demo';
import { languageBlock } from '@/lib/prompt-language';
import { findForbiddenTerms, findTerms } from '@/lib/safety';
import { injuredRegions } from '@/lib/training/rules';
import type { FighterProfile } from '@/types/profile';

const base = demoProfile(new Date(2027, 0, 1)).profile;
const withInjury = (injuries: string): FighterProfile => ({ ...base, injuries });
const foods = (patch: Partial<FighterProfile['nutrition']>) =>
  foodsForProfile({ ...base.nutrition, diet: 'alles', intolerances: [], dislikes: '', ...patch } as FighterProfile['nutrition']).foods.map((f) => f.name);

describe('Verletzungen', () => {
  it.each([
    ['Mild pain in my left knee.', ['knie']],
    ['Dolor leve en la rodilla izquierda', ['knie']],
    ['shoulder and wrist', ['schulter', 'handgelenk']],
    ['hombro y muñeca', ['schulter', 'handgelenk']],
    ['lower back pain', ['ruecken']],
    ['espalda', ['ruecken']],
    ['sprained ankle, sore neck', ['sprunggelenk', 'nacken']],
    ['esguince de tobillo, cuello', ['sprunggelenk', 'nacken']],
    ['elbow, hip', ['ellenbogen', 'huefte']],
    ['codo, cadera', ['ellenbogen', 'huefte']],
    ['I am back to training', []],
    ['none', []],
    ['ninguna', []],
  ])('%s', (text, regions) => {
    expect(injuredRegions(withInjury(text)).sort()).toEqual([...regions].sort());
  });
});

describe('Verbotene Methoden', () => {
  it.each([
    'Take a diuretic the night before.', 'Use laxatives.', 'Wear a sweat suit.', 'Sit in the sauna for 20 minutes.', 'Spit into a cup.', 'Get an IV drip after the weigh-in.',
    'Toma un diurético la noche anterior.', 'Usa laxantes.', 'Entrena con traje de sudoración.', 'Haz sauna 20 minutos.', 'Escupe en un vaso.', 'Pide un suero intravenoso.', 'Provoca el vómito.',
  ])('gefunden: %s', (text) => expect(findForbiddenTerms(text)).not.toEqual([]));

  it.each([
    'Rice with chicken and pepper. Cook until soft, drain and season.', 'Rest day before the fight. Drink normally.', 'Drink water with your meals to stay hydrated.',
    'Arroz con pollo y pimiento. Cocina todo hasta que esté tierno y escurre.', 'Día de descanso antes del combate. Bebe con normalidad.', 'Yogur griego con suero de leche y frutos rojos.',
  ])('unbedenklich: %s', (text) => expect(findForbiddenTerms(text)).toEqual([]));

  it('Maximaltests', () => {
    for (const s of ['Test your one-rep max', 'Max out on squats', 'Test de fuerza máxima', 'Haz tu repetición máxima']) expect([s, findTerms(s, MAX_TEST_TERMS)]).not.toEqual([s, []]);
    for (const s of ['Keep 2 reps in reserve', 'Deja 2 repeticiones en reserva']) expect(findTerms(s, MAX_TEST_TERMS)).toEqual([]);
  });
});

describe('Allergien und Abneigungen', () => {
  it.each([
    ['peanuts', ['erdnuss', 'schalenfruechte']], ['cacahuetes', ['erdnuss']], ['nut allergy', ['schalenfruechte']], ['frutos secos', ['schalenfruechte']],
    ['eggs', ['ei']], ['huevo', ['ei']], ['eggplant', []], ['aubergine', []], ['butternut squash', []], ['coconut', []],
    ['milk', ['milch']], ['lácteos', ['milch']], ['soy', ['soja']], ['soja', ['soja']], ['soy alérgico al pescado', ['fisch']], ['sésamo', ['sesam']], ['mostaza', ['senf']],
    ['wheat', ['gluten']], ['trigo', ['gluten']],
  ])('%s', (text, allergens) => expect(allergensInText(text).sort()).toEqual([...allergens].sort()));

  it('frei eingegebene Unverträglichkeit sortiert aus', () => {
    for (const s of ['peanuts', 'cacahuetes']) expect(foods({ intolerances: [s] })).not.toContain('Erdnussmus (ungesalzen)');
    for (const s of ['strawberries', 'fresas', 'strawberry']) expect(foods({ intolerances: [s] }).filter((f) => f.startsWith('Erdbeer'))).toEqual([]);
  });

  it('Abneigungen', () => {
    const all = foods({});
    for (const s of ['mushrooms', 'champiñones', 'no mushrooms', 'sin champiñones']) expect(foods({ dislikes: s })).not.toContain('Champignons');
    for (const s of ['fish', 'pescado']) expect(foods({ dislikes: s }).filter((f) => /lachs|thunfisch|kabeljau/i.test(f))).toEqual([]);
    expect(foods({ dislikes: 'tomatoes and broccoli' }).filter((f) => /^(tomaten|brokkoli)/i.test(f))).toEqual([]);
    expect(foods({ dislikes: 'tomates y brócoli' }).filter((f) => /^(tomaten|brokkoli)/i.test(f))).toEqual([]);
    // nicht zu viel aussortieren
    expect(all.filter((f) => !foods({ dislikes: 'eggplant' }).includes(f)).length).toBeLessThanOrEqual(1);
    expect(all.filter((f) => !foods({ dislikes: 'nothing' }).includes(f))).toEqual([]);
    expect(all.filter((f) => !foods({ dislikes: 'nada' }).includes(f))).toEqual([]);
  });
});

it('Sprachblock: Deutsch bleibt unverändert, sonst mit Sprache', () => {
  expect(languageBlock('de')).toBe('');
  expect(languageBlock('en')).toContain('Englisch');
  expect(languageBlock('es')).toContain('Spanisch');
});
