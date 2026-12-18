import {
  HOURS,
  MINUTES,
  WHEEL_ITEM_HEIGHT,
  indexFromOffset,
  indexesToTime,
  opacityForDistance,
  timeToIndexes,
} from '@/lib/time-wheel';

describe('Uhrzeit-Drehräder', () => {
  it('Stunden 00–23, Minuten in 5er-Schritten', () => {
    expect(HOURS).toHaveLength(24);
    expect(HOURS[0]).toBe('00');
    expect(HOURS[23]).toBe('23');
    expect(MINUTES).toEqual(['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']);
  });

  it('Uhrzeit → Position und zurück', () => {
    const idx = timeToIndexes('18:30');
    expect(idx).toEqual({ hourIndex: 18, minuteIndex: 6 });
    expect(indexesToTime(idx.hourIndex, idx.minuteIndex)).toBe('18:30');
    expect(indexesToTime(0, 0)).toBe('00:00');
    expect(indexesToTime(23, 11)).toBe('23:55');
  });

  it('leere oder ungültige Eingabe startet bei 18:00', () => {
    expect(timeToIndexes('')).toEqual({ hourIndex: 18, minuteIndex: 0 });
    expect(timeToIndexes('25:00')).toEqual({ hourIndex: 18, minuteIndex: 0 });
  });

  it('krumme Minuten werden auf 5er gerundet', () => {
    expect(indexesToTime(...Object.values(timeToIndexes('7:07')) as [number, number])).toBe('07:05');
    expect(indexesToTime(...Object.values(timeToIndexes('18:58')) as [number, number])).toBe('19:00');
    expect(indexesToTime(...Object.values(timeToIndexes('23:59')) as [number, number])).toBe('00:00');
  });

  it('Scroll-Position wird auf die nächste Zeile gerundet und begrenzt', () => {
    expect(indexFromOffset(0, 24)).toBe(0);
    expect(indexFromOffset(WHEEL_ITEM_HEIGHT * 18, 24)).toBe(18);
    expect(indexFromOffset(WHEEL_ITEM_HEIGHT * 18.4, 24)).toBe(18);
    expect(indexFromOffset(WHEEL_ITEM_HEIGHT * 18.6, 24)).toBe(19);
    expect(indexFromOffset(-50, 24)).toBe(0);
    expect(indexFromOffset(99999, 24)).toBe(23);
  });

  it('Zahlen werden nach außen immer blasser', () => {
    expect(opacityForDistance(0)).toBe(1);
    expect(opacityForDistance(1)).toBeLessThan(1);
    expect(opacityForDistance(2)).toBeLessThan(opacityForDistance(1));
    expect(opacityForDistance(-2)).toBe(opacityForDistance(2));
    expect(opacityForDistance(10)).toBeGreaterThan(0);
  });
});
