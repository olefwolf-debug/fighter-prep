/** Grenzen für Eingaben – gelten im Formular UND auf dem Server (eine Stelle für beide). */
export const INPUT_LIMITS = {
  /** Name der Kampfsportart. */
  sport: 60,
  /** Kurze Texte: Art des Trainings, Ausrüstung, Ernährungsform, Unverträglichkeit. */
  short: 80,
  /** Längere Texte: Verletzungen/Beschwerden, Abneigungen. */
  long: 300,
  /** Höchstens so viele Trainingseinheiten pro Woche (3 pro Tag). */
  sessions: 21,
  /** Höchstens so viele Einträge in Listen (Ausrüstung, Unverträglichkeiten). */
  listItems: 20,
  /** „Deine Wünsche & Hinweise“. */
  wishes: 500,
  /** Freitext beim Wiedereinstieg und beim „Plan anpassen“. */
  note: 300,
  /** Höchstens so viele Zeilenumbrüche in einem Freitext. */
  maxLineBreaks: 10,
  /** Eigenes Kampfformat: Runden und Minuten pro Runde (App-Standard, deckt alle bekannten Formate ab). */
  fightRounds: { min: 1, max: 15 },
  roundMinutes: { min: 0.5, max: 15 },
} as const;
