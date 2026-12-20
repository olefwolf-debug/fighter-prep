// Farben der Trainingsphasen – an EINER Stelle, damit sie leicht geändert werden können.
// Sie werden nur als Umrandung benutzt (Phasen-Karten, Phasen-Chips, Kalender-Zeiträume),
// nie als Füllung: Grau (reguläres Training) und Rot (Zusatzeinheit) bleiben für die Einheiten reserviert.
// Deshalb bewusst kein Rot-Ton hier.

import type { PhaseKey } from '@/config/training-config';

export const PHASE_COLORS: Record<PhaseKey, string> = {
  einstieg: '#0891b2', // Türkis – vorsichtiger Wiedereinstieg
  aufbau: '#2563eb', // Blau – Grundlagen aufbauen
  spezifik: '#7c3aed', // Violett – kampfspezifisch
  peak: '#d97706', // Orange – höchste Spezifität
  vortaper: '#65a30d', // Olivgrün – Taper, Umfang runter
  taper: '#16a34a', // Grün – Frische für den Kampf
  belastung: '#4f46e5', // Indigo – Belastungswochen ohne Kampfdatum
  entlastung: '#0d9488', // Petrol – Entlastungswoche
};

/** Farbe einer Phase; unbekannte Schlüssel (alte Daten) bekommen neutrales Grau. */
export const phaseColor = (key: string): string => PHASE_COLORS[key as PhaseKey] ?? '#9ca3af';
