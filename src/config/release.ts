// Was in einer veröffentlichten App oder auf einem Server im Internet freigegeben ist.

/**
 * Weightcut (Kampfwochen-Cut, Anleitung, Sauna/Bad, Auffüllen).
 * In jeder veröffentlichten Version AUS, bis eine Fachperson (Sportmedizin) ihn geprüft hat – siehe docs/ROADMAP.md.
 * Beim Entwickeln am eigenen PC an. EXPO_PUBLIC_WEIGHTCUT=1 schaltet ihn auch veröffentlicht frei (nur mit OK von Ole),
 * EXPO_PUBLIC_WEIGHTCUT=0 schaltet ihn am PC ab, um die Testversion auszuprobieren.
 */
export const weightcutAvailable = (setting: string | undefined, nodeEnv: string | undefined) =>
  setting === '1' || (setting !== '0' && (nodeEnv === 'development' || nodeEnv === 'test'));

export const WEIGHTCUT_AVAILABLE = weightcutAvailable(process.env.EXPO_PUBLIC_WEIGHTCUT, process.env.NODE_ENV);
