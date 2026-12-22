import { DARK_PHASE_COLORS, PHASE_COLORS } from '@/config/phase-colors';
import { weightScale } from '@/lib/weight/scale';
import { darkColors, lightColors, type Colors } from '@/theme';

const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const surfaces = ['background', 'field', 'cardInset'] as const;
const pairs: [keyof Colors, keyof Colors][] = [
  ...(['text', 'textMuted', 'textFaint', 'primary', 'error'] as const).flatMap((t) => surfaces.map((s): [keyof Colors, keyof Colors] => [t, s])),
  ['primaryText', 'primary'],
  ['primaryText', 'error'],
  ['background', 'text'],
  ['textMuted', 'track'],
  ['text', 'warnBg'],
  ['textMuted', 'warnBg'],
  ['warnText', 'warnBg'],
  ['warnTitle', 'warnBg'],
  ['warnText', 'warnBgStrong'],
  ['warnTitle', 'warnBgStrong'],
  ['okText', 'okBg'],
  ['text', 'okBg'],
  ['infoText', 'infoBg'],
  ['error', 'errorBg'],
  ['errorText', 'errorBg'],
  ...(['posterText', 'posterMuted', 'posterAccent'] as const).flatMap((t) => (['poster', 'posterTile'] as const).map((s): [keyof Colors, keyof Colors] => [t, s])),
  ['posterAccentText', 'posterAccent'],
];

describe.each([
  ['hell', lightColors, PHASE_COLORS],
  ['dunkel', darkColors, DARK_PHASE_COLORS],
])('Farben %s: Text ist gut lesbar (Kontrast mindestens 4,5)', (_n, c, phases) => {
  it.each(pairs)('%s auf %s', (t, s) => expect(contrast(c[t], c[s])).toBeGreaterThanOrEqual(4.5));
  it('Namen der Phasen', () => {
    for (const p of Object.values(phases)) expect(contrast(p, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(new Set([...Object.values(phases), c.primary]).size).toBe(Object.keys(phases).length + 1);
  });
});

describe('Gewichts-Skala', () => {
  it('Ziel links, Start rechts, heute dazwischen', () => {
    const s = weightScale(78.4, 80, 75);
    expect([s.min, s.max]).toEqual([75, 80]);
    expect(s.at(75)).toBe(0);
    expect(s.at(80)).toBe(1);
    expect(s.at(78.4)).toBeCloseTo(0.68);
  });
  it.each([
    [70, 70, 70],
    [61.2, 60.8, 57],
    [120, 140, 95],
    [55.5, 80, 84],
  ])('%s kg, Start %s, Ziel %s: alles liegt auf der Skala, höchstens 41 Striche', (now, start, target) => {
    const s = weightScale(now, start, target);
    for (const kg of [now, start, target]) {
      expect(kg).toBeGreaterThanOrEqual(s.min);
      expect(kg).toBeLessThanOrEqual(s.max);
    }
    expect(s.ticks.length).toBeLessThanOrEqual(41);
    expect(s.ticks[0].kg).toBeGreaterThanOrEqual(s.min);
    expect(s.ticks.at(-1)!.kg).toBeLessThanOrEqual(s.max);
  });
});
