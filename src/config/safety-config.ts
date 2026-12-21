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
 * Mahlzeiten pro Tag (im Formular wählbar).
 * Mindestens 4: Protein auf mindestens 4 Mahlzeiten mit je ca. 0,4 g/kg (höchstens ca. 0,55 g/kg) verteilen,
 * alle 3–4 Stunden (schoenfeld2018, jaeger2017). Bei 1,8–2,0 g/kg Protein am Tag ergeben 3 Mahlzeiten
 * 0,6–0,67 g/kg pro Mahlzeit – über der sinnvollen Menge. 4 Mahlzeiten lassen an Trainingstagen auch eine
 * Mahlzeit vor und eine nach dem Training zu. Höchstens 6 (Entscheidung Ole, 21.12.2026).
 * Mikronährstoffe hängen von der Vielfalt der Lebensmittel ab, nicht von der Zahl der Mahlzeiten.
 */
export const MEALS = {
  min: 4,
  max: 6,
  default: 4,
  ref: ['schoenfeld2018', 'jaeger2017'],
} as const;

/** Gültige Mahlzeitenzahl, sonst der Standard (für alte Profile und fremde Eingaben). */
export function validMeals(n: unknown): number {
  return typeof n === 'number' && Number.isInteger(n) && n >= MEALS.min && n <= MEALS.max ? n : MEALS.default;
}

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
