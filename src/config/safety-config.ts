/**
 * SICHERHEITSGRENZEN – zentrale Stelle für alle Grenzwerte.
 *
 * ⚠️  VOR DEM EINSATZ MIT ECHTEN NUTZERN VON EINER FACHPERSON PRÜFEN LASSEN
 *     (Sportmedizin / Sporternährung). Alle Werte sind bewusst vorsichtig gewählt.
 *
 * Die App rechnet ausschließlich mit diesen Werten. Die KI bekommt die Ergebnisse
 * als feste Vorgaben und darf sie nicht überschreiten.
 */

import { msg } from '@/i18n';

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
    // Englisch und Spanisch: Die KI schreibt Pläne auch in diesen Sprachen (Akzente werden vorher entfernt)
    'water pill', 'water tablet', 'stop drinking', 'no drinking', 'no water', 'drink nothing', 'without drinking', 'water restriction', 'restrict water', 'water cutting', 'cut out water', 'dry fast', 'plastic suit', 'rubber suit', 'steam room',
    'enema', 'throw up', 'throwing up', 'spitting', ' spit ', 'saliva', 'chewing tobacco', 'nicotine', 'appetite suppressant', 'diet pill', 'intravenous', 'iv drip', 'blood draw', 'drawing blood', 'donate blood', 'blood donation',
    'deshidrat', 'pastillas de agua', 'dejar de beber', 'deja de beber', 'sin beber', 'no beber', 'no bebas nada', 'no bebas agua', 'restringir el agua', 'restriccion de agua', 'ayuno seco', 'traje de plastico', 'traje de sudoracion', 'bano de vapor', 'bano turco',
    'laxante', 'purgante', 'lavativa', 'escupir', 'escupe', 'tabaco de mascar', 'nicotina', 'efedrina', 'hidroclorotiazida', 'supresor del apetito', 'inhibidor del apetito', 'quitahambre', 'intravenos', 'extraccion de sangre', 'sacar sangre', 'sacarte sangre', 'donar sangre', 'donacion de sangre',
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

/**
 * Prüfregeln für den KI-Ernährungsplan (Schritt 5.3). Alles App-Standard (vorsichtig, von einer Fachperson prüfen lassen).
 * Die KI wählt Lebensmittel und Mengen; der Code rechnet die Nährwerte selbst nach und gleicht die Mengen
 * eines Tages an das Kalorienziel an (Faktor innerhalb von scaleRange). Danach müssen die Makros passen.
 */
export const NUTRITION_PLAN = {
  /** Mengen eines Tages darf der Code höchstens so weit anpassen (0,85 = −15 %, 1,15 = +15 %). */
  scaleRange: [0.85, 1.15] as const,
  /** Erlaubte Abweichung nach dem Angleichen (Anteil vom Tagesziel). Protein darf etwas höher sein. */
  proteinTolerance: [-0.1, 0.25] as const,
  carbsTolerance: [-0.15, 0.15] as const,
  fatTolerance: [-0.1, 0.25] as const,
  /** Mindestens so viel Eiweiß in jeder Mahlzeit (g/kg) – knapp unter den 0,25 g/kg der ISSN (jaeger2017). */
  minProteinPerMealPerKg: 0.2,
  /** Plausible Mengen je Zutat (g); fettreiche Lebensmittel (≥ 50 g Fett/100 g) höchstens fatRichMaxGrams. */
  maxGramsPerItem: 800,
  fatRichMaxGrams: 60,
  /**
   * Eigene Höchstmengen pro Tag und Zutat (g). Paranüsse: sehr viel Selen (~1.900 µg/100 g) –
   * die EFSA-Tageshöchstmenge liegt bei 255 µg (efsa2023selen), also höchstens etwa 2 Nüsse.
   */
  perFoodMaxGrams: { paranuesse: 10 } as Readonly<Record<string, number>>,
  maxItemsPerMeal: 8,
  /** Abwechslung: so viele verschiedene Lebensmittel pro Woche mindestens; Gemüse an jedem Tag. */
  minDifferentFoodsPerWeek: 20,
  /**
   * Kleiner Zucker-Snack kurz vor harten oder langen Einheiten (Idee Ole, 21.12.2026). Zählt zu den Tageszielen, aber nicht als
   * Mahlzeit. Kohlenhydrate in der Stunde vor dem Training schaden fast nie und helfen manchmal (jeukendrup2010, vor allem
   * Ausdauerstudien). Menge und Auslöser sind APP_STANDARD. Nicht an Tagen mit gesenkten Kohlenhydraten.
   */
  quickCarbs: {
    mealName: msg('Kurz vor dem Training'),
    minutesBefore: [15, 30] as const,
    planG: [20, 35] as const,
    /** Nach dem Angleichen der Mengen noch erlaubt. */
    checkG: [15, 42] as const,
    maxFatG: 4,
    maxFiberG: 5,
    minSessionMinutes: 75,
    /** Lange, aber sehr lockere Einheiten brauchen keinen Snack. */
    minLongIntensity: 5,
  },
  /** Mengen werden auf diese Schritte gerundet (g). */
  roundToGrams: 5,
  /**
   * Calcium und Eisen im Wochenschnitt (mg/Tag), Referenzwerte der EFSA (efsa2015calcium, efsa2015iron).
   * Entscheidung Ole 21.12.2026: vom Code prüfen. Liegt der Schnitt darunter, muss die KI nachbessern;
   * gelingt das auch im letzten Versuch nicht, gilt der Plan mit einem Hinweis (kein Abbruch).
   */
  calciumMg: { under18: 1150, under25: 1000, adult: 950 },
  ironMg: { male: 11, maleUnder18: 11, femaleUnder18: 13, femaleUnder50: 16, female50plus: 11 },
  /** Toleranz wegen ungenauer Nährwertdaten (USDA, ohne Salz und Gewürze): Schnitt ≥ 90 % des Ziels. */
  microMinShare: 0.9,
} as const;
