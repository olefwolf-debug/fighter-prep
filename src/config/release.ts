// Was in einer veröffentlichten App oder auf einem Server im Internet freigegeben ist.

/**
 * In jeder veröffentlichten Version AUS, beim Entwickeln am eigenen PC an.
 * Einstellung „1“ schaltet auch veröffentlicht frei (nur mit OK von Ole), „0“ schaltet am PC ab, um die Testversion auszuprobieren.
 */
export const released = (setting: string | undefined, nodeEnv: string | undefined) =>
  setting === '1' || (setting !== '0' && (nodeEnv === 'development' || nodeEnv === 'test'));

/** Weightcut (Kampfwochen-Cut, Anleitung, Sauna/Bad, Auffüllen): aus, bis eine Fachperson (Sportmedizin) ihn geprüft hat – siehe docs/ROADMAP.md. */
export const WEIGHTCUT_AVAILABLE = released(process.env.EXPO_PUBLIC_WEIGHTCUT, process.env.NODE_ENV);

/** Nutzer unter 18: aus, bis Altersprüfung und Regeln für Minderjährige geklärt sind (Entscheidung Ole, 22.12.2026; docs/plan-schritt7.md). */
export const MINORS_ALLOWED = released(process.env.EXPO_PUBLIC_MINORS, process.env.NODE_ENV);

/** Jüngstes erlaubtes Alter in Formular und Server. */
export const MIN_AGE = MINORS_ALLOWED ? 12 : 18;
