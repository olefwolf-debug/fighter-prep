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

  // Gewichtsverlust (Diät + akuter Cut): Grenzen nach Studienlage in weight-loss-config.ts.

  /** Zielgewicht darf keinen BMI unter diesem Wert ergeben (zusätzlich zum Mindestgewicht aus dem Körperfett). */
  minTargetBmi: 18.5,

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
    'appetitzuegler',
    'infusion',
    'blutabnahme',
    'blut abnehmen',
    'blut spenden',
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
  /** Unter diesem Wert (g Kohlenhydrate pro kg) an Trainingstagen gibt es eine Warnung (ISSN 2025: ≥ 3 g/kg). */
  carbsWarnPerKgTrainingDay: 3,
};

/**
 * Annahmen für den Energiebedarf.
 */
export const ENERGY = {
  /**
   * Grundumsatz × Faktor = Alltag ohne Training (inkl. Verdauung).
   * 1,4 = aktiver Alltag (Entscheidung Ole 20.12.2026; vorher 1,3 – bremste die Diät über die
   * Energieverfügbarkeit auf ca. 0,25 kg/Woche). Fachperson soll den Wert prüfen.
   */
  baseActivityFactor: 1.4,
  /** MET-Wert einer Einheit: metBase + Intensität × metPerIntensity. */
  metBase: 3,
  metPerIntensity: 0.9,
};
