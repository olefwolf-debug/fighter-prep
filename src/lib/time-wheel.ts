// Rechenlogik für die Uhrzeit-Drehräder (Stunden : Minuten).

/** Höhe einer Zeile im Drehrad (in Punkten). */
export const WHEEL_ITEM_HEIGHT = 40;
/** Sichtbare Zeilen: gewählte Zahl in der Mitte, je 2 darüber und darunter. */
export const WHEEL_VISIBLE_ROWS = 5;
/** Minuten in 5er-Schritten (00, 05, …, 55). */
export const MINUTE_STEP = 5;

const pad = (n: number) => String(n).padStart(2, '0');

export const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
export const MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => pad(i * MINUTE_STEP));

/** Startwert, wenn noch keine Uhrzeit gewählt ist. */
export const DEFAULT_TIME = '18:00';

/** "18:30" → { hourIndex: 18, minuteIndex: 6 }. Ungültig → Startwert. Minuten werden auf 5er gerundet. */
export function timeToIndexes(value: string): { hourIndex: number; minuteIndex: number } {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  const valid = match && Number(match[1]) <= 23 && Number(match[2]) <= 59;
  const [h, m] = valid ? [Number(match[1]), Number(match[2])] : [18, 0];
  let minuteIndex = Math.round(m / MINUTE_STEP);
  let hourIndex = h;
  if (minuteIndex >= MINUTES.length) {
    // z. B. 18:58 → 19:00
    minuteIndex = 0;
    hourIndex = (h + 1) % 24;
  }
  return { hourIndex, minuteIndex };
}

export function indexesToTime(hourIndex: number, minuteIndex: number): string {
  return `${HOURS[hourIndex]}:${MINUTES[minuteIndex]}`;
}

/** Scroll-Position → Index der Zeile in der Mitte (begrenzt auf gültige Werte). */
export function indexFromOffset(offsetY: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.round(offsetY / WHEEL_ITEM_HEIGHT)));
}

/** Je weiter eine Zahl von der Mitte entfernt ist, desto blasser (wie beim iPhone-Wecker). */
export function opacityForDistance(rowsFromCenter: number): number {
  const d = Math.abs(rowsFromCenter);
  if (d < 0.5) return 1;
  return Math.max(0.15, 1 - d * 0.35);
}
