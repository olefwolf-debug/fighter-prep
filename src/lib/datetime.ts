// Umrechnung zwischen Uhrzeit-Text ("HH:MM") und Date-Objekten der Uhrzeit-Auswahl.

const pad = (n: number) => String(n).padStart(2, '0');

export function timeToDate(text: string): Date | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const d = new Date();
  d.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return d;
}

export function dateToTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function defaultTime(): Date {
  const d = new Date();
  d.setHours(18, 0, 0, 0);
  return d;
}
