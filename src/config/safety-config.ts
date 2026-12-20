/**
 * SICHERHEITSGRENZEN – zentrale Stelle für alle Grenzwerte.
 *
 * ⚠️  VOR DEM EINSATZ MIT ECHTEN NUTZERN VON EINER FACHPERSON PRÜFEN LASSEN
 *     (Sportmedizin / Sporternährung). Alle Werte sind bewusst vorsichtig gewählt.
 *
 * Die App rechnet ausschließlich mit diesen Werten. Die KI bekommt die Ergebnisse
 * als feste Vorgaben und darf sie nicht überschreiten.
 */
export const SAFETY = {
  /** Status der fachlichen Prüfung – wird in der App angezeigt, solange false. */
  reviewedByExpert: false,

  // ---------- Gewichtsverlust über Ernährung ----------
  /** Max. Gewichtsverlust pro Woche über Ernährung, in % des Zielgewichts (Erwachsene). */
  maxWeeklyLossPercentAdult: 1.0,
  /** Max. Gewichtsverlust pro Woche über Ernährung, in % des Zielgewichts (unter 18). */
  maxWeeklyLossPercentMinor: 0.5,
  /** Max. tägliches Kaloriendefizit in kcal. */
  maxDailyDeficitKcal: 750,
  /** Kalorienziel nie unter diesen absoluten Werten (kcal/Tag) … */
  minDailyKcal: { male: 1800, female: 1500 },
  /** … und nie unter dem Grundumsatz (Faktor 1,0 = genau Grundumsatz). */
  minKcalFactorOfBmr: 1.0,
  /** Zielgewicht darf keinen BMI unter diesem Wert ergeben. */
  minTargetBmi: 18.5,
  /** Ab dieser Gesamtabnahme (% des aktuellen Gewichts) gibt es eine Warnung. */
  warnTotalLossPercent: 8,
  /** Ab diesem Anteil der erlaubten Wochenrate gilt der Plan als "grenzwertig". */
  warnRateShare: 0.8,

  // ---------- Wasser-Cut (akuter Weightcut vor dem Wiegen) ----------
  /**
   * Max. Wasser-Cut in % des Zielgewichts, abhängig vom Abstand Wiegen → Kampf.
   * Wird von oben nach unten geprüft: der erste Eintrag mit hours >= minHours gilt.
   */
  maxWaterCutPercentByRecovery: [
    { minHours: 24, percent: 3 },
    { minHours: 12, percent: 2 },
    { minHours: 0, percent: 0 }, // Wiegen am Kampftag: kein Wasser-Cut
  ],
  /** Unter diesem Alter gibt es keinen Wasser-Cut. */
  minAgeForWaterCut: 18,
  /** So viele Tage vor dem Wiegen beginnt die Wasser-Cut-Phase. */
  waterCutPhaseDays: 5,

  // ---------- Verbotene Methoden ----------
  /**
   * Begriffe, die in KI-Ausgaben nie vorkommen dürfen (Kleinschreibung, Teilwort-Suche;
   * Umlaute werden auch als ae/oe/ue erkannt, z. B. „abfuehr“).
   * Kommt einer vor, wird die KI-Antwort verworfen.
   */
  forbiddenTerms: [
    // Entwässern / Dehydrieren
    'diuretik',
    'diuretic',
    'entwässer',
    'wassertablette',
    'furosemid',
    'lasix',
    'hydrochlorothiazid',
    'dehydr',
    'trinkverzicht',
    'kein wasser',
    'nichts trinken',
    'nichts mehr trinken',
    'wasser weglassen',
    'trockenfasten',
    // Sauna & Schwitzanzüge (vorsichtig: ganz ausgeschlossen, bis eine Fachperson anders entscheidet)
    'sauna',
    'plastikanzug',
    'sweatsuit',
    'sweat suit',
    // Abführen / Erbrechen
    'abführ',
    'laxativ',
    'einlauf',
    'erbrechen',
    'vomit',
    'spucken',
    'speichel',
    // Mittel
    'kautabak',
    'nikotin',
    'clenbuterol',
    'ephedrin',
    'appetitzügler',
  ],
} as const;

/**
 * Ernährungs-Annahmen (keine harten Sicherheitsgrenzen, aber ebenfalls prüfen lassen).
 */
export const NUTRITION = {
  /** Protein in g pro kg Körpergewicht – in der Diätphase bzw. sonst. */
  proteinPerKgDeficit: 2.0,
  proteinPerKgOther: 1.8,
  /** Fett: mindestens dieser Anteil der Kalorien … */
  fatMinShare: 0.25,
  /** … und mindestens so viele g pro kg Körpergewicht. */
  fatMinPerKg: 0.8,
  /** Unter diesem Wert (g Kohlenhydrate pro kg) an Trainingstagen gibt es eine Warnung. */
  carbsWarnPerKgTrainingDay: 3,
  /** Energiegehalt von 1 kg Körpergewicht (Fettgewebe) in kcal. */
  kcalPerKg: 7700,
};

/**
 * Annahmen für den Energiebedarf.
 */
export const ENERGY = {
  /** Grundumsatz × Faktor = Alltag ohne Training (inkl. Verdauung). */
  baseActivityFactor: 1.3,
  /** MET-Wert einer Einheit: metBase + Intensität × metPerIntensity. */
  metBase: 3,
  metPerIntensity: 0.9,
};
