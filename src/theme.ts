// Stil „Waage“: Farben (hell und dunkel) und Rundungen an einer Stelle.
// Bildschirme holen sich die Farben mit useColors() bzw. über themed() – nie feste Farbwerte in die Bildschirme schreiben.

import { DARK_PHASE_COLORS, PHASE_COLORS, phaseColor } from '@/config/phase-colors';
import { useScheme } from '@/lib/use-scheme';

export const lightColors = {
  background: '#f6f9f8',
  /** Gleich wie der Hintergrund: Bereiche werden durch Linien getrennt, nicht durch Karten. */
  card: '#f6f9f8',
  /** Eingabefelder, Dialoge und Aufklapp-Fenster. */
  field: '#ffffff',
  /** Leicht getönte Fläche, z. B. dein reguläres Training oder kurze Hinweise. */
  cardInset: '#e6eeec',
  text: '#10302f',
  textMuted: '#456260',
  textFaint: '#4c6664',
  textOutside: '#94a8a5',
  border: '#8fa8a4',
  line: '#c3d3d0',
  lineFaint: '#dde7e5',
  track: '#dde7e5',
  markMuted: '#7d9895',
  primary: '#0c5f5a',
  primaryText: '#ffffff',
  overlay: 'rgba(16,48,47,0.55)',
  error: '#b3261e',
  errorBg: '#fbeae8',
  errorText: '#8c1d18',
  // Hinweise: Warnung (gelb), alles gut (grün), Info (blau)
  warnBg: '#fbefc2',
  warnBgStrong: '#f7e08a',
  warnBorder: '#d9b93a',
  warnBorderStrong: '#a98500',
  warnText: '#4a3d00',
  warnTitle: '#3d3200',
  okBg: '#dff0e6',
  okBorder: '#2f8a5b',
  okText: '#0f4a2c',
  infoBg: '#e1ecf5',
  infoBorder: '#7ba6c9',
  infoText: '#17405f',
  /** Dunkle Fläche oben auf der Startseite („Kampfplakat“) – in beiden Fassungen dunkel. */
  poster: '#0e2524',
  posterTile: '#1b3a38',
  posterText: '#e6f1ef',
  posterMuted: '#adc7c3',
  posterAccent: '#7fd1c4',
  posterAccentText: '#0e2524',
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  background: '#0e2524',
  card: '#0e2524',
  field: '#17312f',
  cardInset: '#1b3836',
  text: '#e6f1ef',
  textMuted: '#adc7c3',
  textFaint: '#9dbab6',
  textOutside: '#5d7a77',
  border: '#5f807c',
  line: '#2c4b49',
  lineFaint: '#203e3c',
  track: '#203e3c',
  markMuted: '#7d9b97',
  primary: '#7fd1c4',
  primaryText: '#0e2524',
  overlay: 'rgba(0,0,0,0.65)',
  error: '#ffa79d',
  errorBg: '#4a1f1c',
  errorText: '#ffd5d0',
  warnBg: '#40360d',
  warnBgStrong: '#5a4a08',
  warnBorder: '#8a7320',
  warnBorderStrong: '#d1b03a',
  warnText: '#fbeaa6',
  warnTitle: '#fbeaa6',
  okBg: '#173f2b',
  okBorder: '#58b988',
  okText: '#c5efd8',
  infoBg: '#17374f',
  infoBorder: '#5b8db3',
  infoText: '#cfe5f6',
  poster: '#17312f',
  posterTile: '#244643',
  posterText: '#e6f1ef',
  posterMuted: '#adc7c3',
  posterAccent: '#7fd1c4',
  posterAccentText: '#0e2524',
};

export const useColors = (): Colors => (useScheme() === 'dark' ? darkColors : lightColors);

/** Farbe einer Trainingsphase, passend zu hell oder dunkel. */
export const usePhaseColor = () => {
  const table = useScheme() === 'dark' ? DARK_PHASE_COLORS : PHASE_COLORS;
  return (key: string) => phaseColor(key, table);
};

/**
 * Macht aus einer Style-Funktion einen Hook: `const useStyles = themed((colors) => StyleSheet.create({ … }))`.
 * Beide Fassungen werden nur einmal gebaut.
 */
export function themed<T>(make: (colors: Colors) => T): () => T {
  const light = make(lightColors);
  const dark = make(darkColors);
  return function useThemedStyles() {
    return useScheme() === 'dark' ? dark : light;
  };
}

/** Schmale, kräftige Schrift für Logo und große Zahlen (geladen in app/_layout.tsx). */
export const DISPLAY_FONT = 'BarlowCondensed_700Bold';

/** Rundung für Felder und Hinweise; Knöpfe sind ganz rund. */
export const radius = 8;
