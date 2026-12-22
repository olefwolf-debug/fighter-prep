// Farben der Trainingsphasen – an EINER Stelle, damit sie leicht geändert werden können.
// Sie werden nur als Umrandung und für den Namen der Phase benutzt, nie als Füllung.
// Kein Rot (steht für Fehler) und nicht das Petrol der App (steht für Zusatzeinheiten).

import type { PhaseKey } from '@/config/training-config';

export const PHASE_COLORS: Record<PhaseKey, string> = {
  einstieg: '#0369a1', // Himmelblau – vorsichtiger Wiedereinstieg
  aufbau: '#1d4ed8', // Blau – Grundlagen aufbauen
  spezifik: '#7c3aed', // Violett – kampfspezifisch
  peak: '#a84d04', // Orange – höchste Spezifität
  vortaper: '#4d6b0a', // Olivgrün – Taper, Umfang runter
  taper: '#157a37', // Grün – Frische für den Kampf
  belastung: '#4f46e5', // Indigo – Belastungswochen ohne Kampfdatum
  entlastung: '#a21c8f', // Magenta – Entlastungswoche
};

/** Dieselben Farbtöne, heller für den dunklen Modus. */
export const DARK_PHASE_COLORS: Record<PhaseKey, string> = {
  einstieg: '#6cc5f0',
  aufbau: '#8db4ff',
  spezifik: '#c3a6ff',
  peak: '#ffb066',
  vortaper: '#bfd65c',
  taper: '#74d68f',
  belastung: '#aab0ff',
  entlastung: '#f29be4',
};

/** Farbe einer Phase; unbekannte Schlüssel (alte Daten) bekommen neutrales Grau. */
export const phaseColor = (key: string, table: Record<PhaseKey, string> = PHASE_COLORS): string => table[key as PhaseKey] ?? '#9ca3af';
