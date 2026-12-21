/**
 * GRENZEN FÜR DEN MAXIMAL SICHEREN GEWICHTSVERLUST (Diät + akuter Cut) – nach Studienlage.
 *
 * ⚠️  VOR DEM EINSATZ MIT ECHTEN NUTZERN VON EINER FACHPERSON PRÜFEN LASSEN.
 *
 * Modell: Gesamt = chronischer Anteil (Fett/Gewebe, Wochen vor der Kampfwoche)
 *                + akuter Anteil (Kampfwoche: Darminhalt, Glykogen, Wasser).
 * Jeweils zwei Stufen: "empfohlen" und "maximal" (= Grenze nach Studienlage, nur mit Betreuung).
 *
 * Quellen (Kurzform, vollständig in docs/GEWICHTSLIMIT.md):
 *  - Ricci et al. 2025, ISSN Position Stand (JISSN 22:2467909)
 *  - Reale 2018, GSSI SSE #183; Reale et al. 2017 (IJSPP); Reale et al. 2018 (Water loading)
 *  - Burke et al. 2021, ACSM Expert Consensus
 *  - Garthe et al. 2011 (0,7 % vs. 1,4 %/Woche); Helms et al. 2014
 *  - Alpert 2005 (max. Energiefluss aus dem Fettspeicher, 69 kcal/kg Fett/Tag)
 *  - IOC-Konsens REDs 2023 (Energieverfügbarkeit < 30 kcal/kg FFM = niedrig)
 *  - NCAA/NFHS/AAP (1,5 %/Woche; Mindest-Körperfett)
 */
export const WEIGHT_LOSS = {
  /** Abnehm- und Weightcut-Pläne erst ab diesem Alter (Entscheidung Ole, 20.12.2026). */
  minAgeForWeightLoss: 18,
  /** Unter diesem Alter: zusätzlicher Hinweis an Eltern und Trainer (AAP). */
  childAge: 14,

  // ---------- A) chronische Phase ----------
  /** Die letzten 7 Tage vor dem Wiegen sind die Kampfwoche (akute Phase). */
  fightWeekDays: 7,
  /** Empfohlene Rate in % des aktuellen Gewichts pro Woche (Garthe 2011). */
  recommendedWeeklyPercent: 0.7,
  /** Maximale Rate in % pro Woche mit gemessenem Körperfett (NCAA/AAP) … */
  maxWeeklyPercentMeasured: 1.5,
  /** … und ohne gemessenes Körperfett (Schätzung überschätzt KF bei Athleten). */
  maxWeeklyPercentEstimated: 1.0,
  /** Alpert 2005: höchstens so viele kcal pro kg Fettmasse und Tag aus dem Fettspeicher. */
  alpertKcalPerKgFatPerDay: 69,
  /** Energiegehalt von 1 kg Körpergewebe in kcal. */
  kcalPerKg: 7700,
  /** Mindest-Körperfett (Anteil) – daraus folgt das Mindestgewicht BM_min = FFM / (1 − KF_min). */
  minBodyFat: { male: 0.05, female: 0.12 },
  /** Energieverfügbarkeit (Zufuhr − Trainingsverbrauch) / FFM nie darunter (IOC REDs 2023). */
  minEnergyAvailabilityKcalPerKgFfm: 30,
  /**
   * Ohne gemessenes Körperfett: Für die Energie-Untergrenzen (Energieverfügbarkeit, Cunningham) mindestens
   * diese Magermasse annehmen = Gewicht × (1 − Wert). Die BMI-Schätzung (Deurenberg) überschätzt das Körperfett
   * muskulöser Athleten und macht die Untergrenzen sonst zu locker (Prüfbericht 5.6, F3).
   * Entscheidung Ole 21.12.2026: „ein bisschen“ vorsichtiger – Prüfer schlug 15 %/22 % vor, wir nehmen 18 %/26 %.
   */
  cautiousBodyFatForFloors: { male: 0.18, female: 0.26 },
  /** Erlaubter Bereich für eingegebenes Körperfett in %. */
  bodyFatInputRange: { min: 2, max: 75 },

  // ---------- B) akute Phase (in % vom Gewicht zu Beginn der Kampfwoche) ----------
  /**
   * Gesamtgrenze akut nach Stunden zwischen Wiegen und Kampf (R). Erste Zeile mit R >= minHours gilt.
   * max = Darm + Kohlenhydrate + Wassergrenze, abgerundet (Entscheidung Ole 21.12.2026, strenger als vorher
   * 8/8/5/3 %; docs/plan-schritt6-weightcut.md, Abschnitt 4). Innerhalb der ISSN-Spannen (Ricci 2025).
   * recommended = nur Bausteine OHNE Wasserverlust (Stufe 1–3).
   * voluntary = Cut, der nicht nötig wäre: nur Stufe 1–2.
   */
  acuteByRecovery: [
    { minHours: 24, voluntary: 1.6, recommended: 2.6, max: 5.5 },
    { minHours: 12, voluntary: 1.6, recommended: 1.6, max: 4.5 },
    { minHours: 4, voluntary: 1.6, recommended: 1.6, max: 3.5 },
    { minHours: 0, voluntary: 0, recommended: 0.6, max: 1.5 },
  ],
  /** Obergrenze nur für Dehydrierung nach R (Teil des akuten Anteils). Vorher 4/4/3/2 %. */
  dehydrationByRecovery: [
    { minHours: 12, max: 3 },
    { minHours: 4, max: 2 },
    { minHours: 0, max: 1 },
  ],
  /**
   * Wenn bis zum Wiegen weniger als 7 Tage bleiben: Grenze nach verbleibender Zeit (ISSN).
   * Zwischenwerte linear interpoliert.
   */
  acuteByTimeLeft: [
    { hours: 0, percent: 0 },
    { hours: 24, percent: 4.4 },
    { hours: 48, percent: 5.7 },
    { hours: 72, percent: 6.7 },
  ],
  /**
   * Bausteine des akuten Anteils, vorsichtig gerechnet (lieber zu wenig Wirkung ohne Wasser annehmen,
   * sonst wird der Wasserverlust unterschätzt). Ohne Water Loading (Entscheidung Ole 21.12.2026).
   */
  cutSteps: {
    /** Stufe 1: ballaststoffarm. Gemessen 0,5–0,7 % (foo2022); volle Wirkung nach etwa 4 Tagen. */
    gutPercent: 0.6,
    gutDays: 4,
    /** Stufe 2: Kohlenhydrate 2–3 g/kg. Nur ab 4 h zum Auffüllen. */
    carbsModeratePercent: 1,
    carbsModerateMinHours: 4,
    /** Stufe 3: unter 50 g/Tag, höchstens 3 Tage. Nur ab 24 h zum Auffüllen. */
    carbsStrictPercent: 2,
    carbsStrictMinHours: 24,
    carbDays: 3,
    /** Stufe 4: am letzten Tag 15–20 ml/kg trinken. APP_STANDARD (unter 300 ml wären es 1,5–2 %, reale2018). */
    drinkLessPercent: 1,
    // Stufe 5: Rest über leichtes Schwitzen, höchstens bis dehydrationByRecovery.
  },
} as const;

/** Hinweis zu allen Werten im Bereich "maximal". */
export const MAX_RANGE_DISCLAIMER =
  'Allgemeine Richtwerte, keine medizinische Beratung. Ein akuter Cut sollte nur mit qualifizierter Betreuung erfolgen. Die Langzeitfolgen häufiger Weightcuts sind laut ISSN nicht ausreichend erforscht.';
