// Belastungs-Monitoring (Vorbereitung): Pro Einheit Dauer und RPE speichern können.
// Session-RPE nach Foster 2001: Belastung = RPE (0–10) × Minuten. Die automatische Anpassung kommt später.

export interface SessionLog {
  /** ISO-Datum "JJJJ-MM-TT". */
  dateIso: string;
  /** 'regulaer' = Vereinstraining, 'zusatz' = Einheit aus dem Plan. */
  source: 'regulaer' | 'zusatz';
  durationMin: number;
  /** Empfundene Anstrengung 0–10 (CR-10). */
  rpe: number;
}

/** Session-RPE einer Einheit; ungültige Werte zählen als 0. */
export function sessionLoad(log: SessionLog): number {
  const ok = Number.isFinite(log.durationMin) && Number.isFinite(log.rpe) && log.durationMin > 0 && log.rpe >= 0 && log.rpe <= 10;
  return ok ? Math.round(log.durationMin * log.rpe) : 0;
}

/** Summe der Session-RPE für alle Einheiten ab `fromIso` bis einschließlich `toIso`. */
export function weeklyLoad(logs: readonly SessionLog[], fromIso: string, toIso: string): number {
  return logs.filter((l) => l.dateIso >= fromIso && l.dateIso <= toIso).reduce((sum, l) => sum + sessionLoad(l), 0);
}
