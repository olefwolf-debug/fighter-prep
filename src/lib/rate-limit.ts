// NUR AUF DEM SERVER: einfaches Tageslimit pro Tester oder Gerät (im Speicher des Servers).
// Achtung: Im Internet ist dieser Speicher nicht dauerhaft. Fest ist dort nur das Ausgabenlimit in der Claude Console,
// bis ein Zähler in einer Datenbank dazukommt (docs/plan-schritt7.md).

import { APP_LIMITS } from '@/config/app-limits';

const counts = new Map<string, { date: string; count: number }>();

/** Zählt eine Anfrage. false = Tageslimit erreicht (dann wird nichts gezählt). */
export function takeGeneration(deviceId: string | undefined, todayIso: string, limit: number = APP_LIMITS.generationsPerDay): boolean {
  const key = deviceId ?? 'ohne-kennung';
  const entry = counts.get(key);
  const count = entry && entry.date === todayIso ? entry.count : 0;
  if (count >= limit) return false;
  counts.set(key, { date: todayIso, count: count + 1 });
  if (counts.size > 10000) counts.clear(); // Speicher begrenzen
  return true;
}

/** Eine fehlgeschlagene Erstellung zählt nicht. */
export function refundGeneration(deviceId: string | undefined, todayIso: string): void {
  const entry = counts.get(deviceId ?? 'ohne-kennung');
  if (entry && entry.date === todayIso && entry.count > 0) entry.count -= 1;
}

/** Nur für Tests. */
export function resetRateLimit(): void {
  counts.clear();
}
