import { addMonths, fightDateBounds, isWithin, monthGrid } from '@/lib/calendar';
import { validateDraft } from '@/lib/profile-validation';
import { emptyDraft, type ProfileDraft } from '@/types/profile';

const TODAY = new Date(2026, 11, 18, 15, 30); // 18.12.2026, nachmittags

describe('Grenzen für das Kampfdatum', () => {
  const { minIso, maxIso } = fightDateBounds(TODAY);

  it('frühestens morgen', () => {
    expect(minIso).toBe('2026-12-19');
  });

  it('spätestens in 2 Jahren', () => {
    expect(maxIso).toBe('2028-12-18');
  });

  it('heute und Vergangenheit sind gesperrt, Zukunft frei wählbar', () => {
    expect(isWithin('2026-12-17', minIso, maxIso)).toBe(false);
    expect(isWithin('2026-12-18', minIso, maxIso)).toBe(false);
    expect(isWithin('2026-12-19', minIso, maxIso)).toBe(true);
    expect(isWithin('2027-03-14', minIso, maxIso)).toBe(true);
    expect(isWithin('2027-12-31', minIso, maxIso)).toBe(true);
    expect(isWithin('2028-12-19', minIso, maxIso)).toBe(false);
  });

  it('Jahreswechsel: am 31.12. ist der 01.01. das früheste Datum', () => {
    expect(fightDateBounds(new Date(2026, 11, 31)).minIso).toBe('2027-01-01');
  });

  it('Monatsende: am 31.01. ist der 01.02. das früheste Datum', () => {
    expect(fightDateBounds(new Date(2027, 0, 31)).minIso).toBe('2027-02-01');
  });

  it('kurz vor Mitternacht ist heute trotzdem gesperrt', () => {
    expect(fightDateBounds(new Date(2026, 11, 18, 23, 59)).minIso).toBe('2026-12-19');
  });
});

describe('Kalenderblatt', () => {
  it('Dezember 2026 beginnt an einem Dienstag', () => {
    const grid = monthGrid(2026, 11);
    expect(grid[0]).toEqual([null, 1, 2, 3, 4, 5, 6]);
    expect(grid.flat().filter((d) => d !== null)).toHaveLength(31);
  });

  it('jede Woche hat 7 Felder', () => {
    for (let m = 0; m < 12; m++) {
      for (const week of monthGrid(2027, m)) expect(week).toHaveLength(7);
    }
  });

  it('Februar im Schaltjahr hat 29 Tage', () => {
    expect(monthGrid(2028, 1).flat().filter((d) => d !== null)).toHaveLength(29);
    expect(monthGrid(2027, 1).flat().filter((d) => d !== null)).toHaveLength(28);
  });

  it('Monate blättern über den Jahreswechsel', () => {
    expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month0: 0 });
    expect(addMonths(2027, 0, -1)).toEqual({ year: 2026, month0: 11 });
    expect(addMonths(2026, 11, 24)).toEqual({ year: 2028, month0: 11 });
  });
});

describe('Formularprüfung nutzt dieselben Grenzen', () => {
  const draft: ProfileDraft = {
    ...emptyDraft(),
    sport: 'Boxen',
    currentWeight: '74',
    targetWeight: '70',
    height: '178',
    age: '26',
    sex: 'male',
    weighInHours: '24',
    sessions: [],
    nutritionWanted: false,
    weightCutWanted: false,
  };
  const check = (fightDate: string) => validateDraft({ ...draft, fightDate }, TODAY).errors.fightDate;

  it('heute wird abgelehnt', () => expect(check('18.12.2026')).toBeDefined());
  it('gestern wird abgelehnt', () => expect(check('17.12.2026')).toBeDefined());
  it('morgen ist erlaubt', () => expect(check('19.12.2026')).toBeUndefined());
  it('in drei Monaten ist erlaubt', () => expect(check('20.03.2027')).toBeUndefined());
  it('in genau 2 Jahren ist erlaubt', () => expect(check('18.12.2028')).toBeUndefined());
  it('mehr als 2 Jahre wird abgelehnt', () => expect(check('19.12.2028')).toBeDefined());
});
