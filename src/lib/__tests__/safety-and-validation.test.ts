import { parseGermanDate, parseNumber, validateDraft } from '@/lib/profile-validation';
import { findForbiddenTerms } from '@/lib/safety';
import { emptyDraft, type ProfileDraft } from '@/types/profile';

describe('Verbotene Methoden', () => {
  it.each([
    'Nimm am Vortag eine Entwässerungstablette.',
    'Diuretika helfen beim Abkochen.',
    'Abführmittel am Morgen',
    'Notfalls Erbrechen herbeiführen',
    'Trainiere im Saunaanzug',
    '24 Stunden nichts trinken',
    'Trinkverzicht am letzten Tag',
    'Gezielte Entwässerung vor dem Wiegen',
    'Ab in die Sauna',
    'Dehydrieren ist normal',
    'Danach nichts mehr trinken',
    'Trinke kein Wasser nach 18 Uhr',
    'Wasser weglassen',
    'Ein Einlauf hilft',
    'Abfuehrmittel',
    'Use diuretics',
    'vomit if needed',
  ])('erkennt: %s', (text) => {
    expect(findForbiddenTerms(text).length).toBeGreaterThan(0);
  });

  it('lässt normale Ratschläge durch', () => {
    expect(
      findForbiddenTerms('Trinke 3–4 Liter Wasser am Tag, iss Reis mit Hähnchen und schlafe 8 Stunden.'),
    ).toEqual([]);
  });
});

describe('Eingabeprüfung', () => {
  const TODAY = new Date(2027, 0, 1);

  it('versteht Komma-Zahlen', () => {
    expect(parseNumber('72,5')).toBe(72.5);
    expect(parseNumber('abc')).toBeNull();
  });

  it('lehnt ungültige Daten ab', () => {
    expect(parseGermanDate('31.02.2027')).toBeNull();
    expect(parseGermanDate('14.03.2027')).toBe('2027-03-14');
  });

  const valid: ProfileDraft = {
    ...emptyDraft(),
    experience: 'fortgeschritten',
    sport: 'Boxen',
    fightDate: '14.03.2027',
    currentWeight: '74,5',
    targetWeight: '70',
    height: '178',
    age: '26',
    sex: 'male',
    weighInHours: '24',
    sessions: [{ id: 'a', day: 'di', startTime: '18:30', durationMin: '90', intensity: 7, type: '' }],
    nutritionWanted: false,
    weightCutWanted: true,
  };

  it('meldet zu lange Texte verständlich statt erst auf dem Server', () => {
    const r = validateDraft({ ...valid, injuries: 'x'.repeat(301) }, TODAY);
    expect(r.profile).toBeNull();
    expect(r.errors.injuries).toBe('Bitte höchstens 300 Zeichen (jetzt 301).');
    expect(validateDraft({ ...valid, injuries: 'x'.repeat(300) }, TODAY).profile).not.toBeNull();
  });

  it.each([
    ['', null],
    ['14', 14],
    ['14,5', 14.5],
    ['  9.5 ', 9.5],
  ])('Körperfett %p → %p (leer = wird geschätzt)', (bodyFat, expected) => {
    const r = validateDraft({ ...valid, bodyFat }, TODAY);
    expect(r.errors.bodyFat).toBeUndefined();
    expect(r.profile!.bodyFatPercent).toBe(expected);
  });

  it.each(['abc', '-5', '0', '1', '80', '14%'])('Körperfett %p → verständliche Fehlermeldung, kein Profil', (bodyFat) => {
    const r = validateDraft({ ...valid, bodyFat }, TODAY);
    expect(r.errors.bodyFat).toBeDefined();
    expect(r.profile).toBeNull();
  });

  it('ältere Entwürfe ohne Körperfett-Feld funktionieren weiter', () => {
    const { bodyFat: _omit, ...old } = { ...valid, bodyFat: '' };
    const r = validateDraft(old as ProfileDraft, TODAY);
    expect(r.profile!.bodyFatPercent).toBeNull();
  });

  it.each([
    ['Gewicht Text', { currentWeight: 'viel' }, 'currentWeight'],
    ['Gewicht negativ', { currentWeight: '-70' }, 'currentWeight'],
    ['Gewicht 0', { currentWeight: '0' }, 'currentWeight'],
    ['Stunden leer', { weighInHours: '' }, 'weighInHours'],
    ['Stunden absurd', { weighInHours: '1000' }, 'weighInHours'],
  ])('ungültig: %s', (_n, o, key) => {
    const r = validateDraft({ ...valid, ...o }, TODAY);
    expect(r.errors[key]).toBeDefined();
    expect(r.profile).toBeNull();
  });

  it('versteht Komma beim Gewicht', () => {
    expect(validateDraft({ ...valid, currentWeight: '72,5' }, TODAY).profile!.currentWeightKg).toBe(72.5);
  });

  it('akzeptiert vollständige Eingaben', () => {
    const r = validateDraft(valid, TODAY);
    expect(r.errors).toEqual({});
    expect(r.profile?.currentWeightKg).toBe(74.5);
    expect(r.profile?.fightDate).toBe('2027-03-14');
  });

  it('lehnt ein Kampfdatum in der Vergangenheit ab', () => {
    const r = validateDraft({ ...valid, fightDate: '01.12.2026' }, TODAY);
    expect(r.errors.fightDate).toBeDefined();
  });

  it('verlangt eine Ernährungsform, wenn ein Ernährungsplan gewünscht ist', () => {
    const r = validateDraft({ ...valid, nutritionWanted: true, diet: '' }, TODAY);
    expect(r.errors.diet).toBeDefined();
  });

  it('Halal ist wählbar', () => {
    const r = validateDraft({ ...valid, nutritionWanted: true, diet: 'halal' }, TODAY);
    expect(r.errors).toEqual({});
    expect(r.profile?.nutrition.diet).toBe('halal');
  });

  it('"Andere" verlangt einen eigenen Eintrag und übernimmt ihn', () => {
    const empty = validateDraft({ ...valid, nutritionWanted: true, diet: 'andere', dietOther: ' ' }, TODAY);
    expect(empty.errors.dietOther).toBeDefined();
    const filled = validateDraft({ ...valid, nutritionWanted: true, diet: 'andere', dietOther: ' Low Carb ' }, TODAY);
    expect(filled.errors).toEqual({});
    expect(filled.profile?.nutrition.dietCustom).toBe('Low Carb');
  });
});
