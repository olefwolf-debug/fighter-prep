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

import { msg } from '@/i18n';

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
   * 8/8/5/3 %; ab 24 h seit 22.12.2026 5,4 statt 5,5 %; docs/plan-schritt6-weightcut.md, Abschnitt 4). Innerhalb der ISSN-Spannen (Ricci 2025).
   * recommended = nur Bausteine OHNE Wasserverlust (Stufe 1–3).
   * voluntary = Cut, der nicht nötig wäre: nur Stufe 1–2.
   */
  acuteByRecovery: [
    { minHours: 24, voluntary: 1.5, recommended: 2.4, max: 5.4 },
    { minHours: 12, voluntary: 1.5, recommended: 1.5, max: 4.5 },
    { minHours: 4, voluntary: 1.5, recommended: 1.5, max: 3.5 },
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
    /** Stufe 2: Kohlenhydrate 2–3 g/kg. Nur ab 4 h zum Auffüllen. Etwas vorsichtiger als 1 % (Entscheidung Ole 22.12.2026). */
    carbsModeratePercent: 0.9,
    carbsModerateMinHours: 4,
    /** Stufe 3: unter 50 g/Tag, höchstens 3 Tage. Nur ab 24 h zum Auffüllen. Etwas vorsichtiger als 2 % (Entscheidung Ole 22.12.2026). */
    carbsStrictPercent: 1.8,
    carbsStrictMinHours: 24,
    carbDays: 3,
    /** Stufe 4: am letzten Tag 15–20 ml/kg trinken. APP_STANDARD (unter 300 ml wären es 1,5–2 %, reale2018). */
    drinkLessPercent: 1,
    // Stufe 5: Rest über leichtes Schwitzen, höchstens bis dehydrationByRecovery.
  },
  /**
   * Essen und Trinken in der Kampfwoche (Schritt 6.3, docs/plan-schritt6-weightcut.md, Abschnitt 3).
   * Gilt in den letzten gutDays Tagen vor dem Wiegen und nur, wenn ein Cut geplant ist.
   */
  fightWeekFood: {
    /** Ballaststoffarm: höchstens 10 g/Tag (foo2022). Rein pflanzlich nicht machbar → APP_STANDARD 25 g mit Hinweis. */
    fiberMaxG: 10,
    fiberMaxPlantOnlyG: 25,
    /** Natrium gesamt pro Tag inkl. zugegebenem Salz (etwa 6 g Salz) – nicht mehr, aber auch nicht weniger. */
    sodiumMg: 2300,
    /** 1 g Kochsalz enthält 393 mg Natrium. */
    sodiumMgPerGSalt: 393,
    /** Stufe 2: 2–3 g/kg, geplant wird die Mitte. */
    moderateCarbsPerKg: 2.5,
    moderateCarbsMaxPerKg: 3,
    /** Stufe 3: unter 50 g/Tag; geplant werden 40 g, damit Luft bleibt. */
    strictCarbsTargetG: 40,
    strictCarbsMaxG: 50,
    /** Eiweiß an Stufe-3-Tagen mit Fleisch oder Fisch (ohne beides bleibt es beim normalen Ziel). APP_STANDARD. */
    strictProteinPerKg: 2.5,
    /**
     * Fett an Tagen mit gesenkten Kohlenhydraten höchstens so viel (g/kg), sonst wären es über 240 g am Tag.
     * Die Kalorien sinken dadurch etwas, aber nie unter die festen Untergrenzen. APP_STANDARD.
     */
    maxFatPerKg: 2.2,
    /** Trinken in ml/kg: normal etwa 40, am letzten Tag (nur Stufe 4) 15–20. Nie null. */
    drinkNormalMlPerKg: [35, 40],
    drinkLessMlPerKg: [15, 20],
    /** Höchstens so viel pro Tag planen (ml), APP_STANDARD – sehr viel Wasser senkt das Blut-Natrium. */
    maxDrinkMl: 4000,
    /** Bei gesenkten Kohlenhydraten nur lockeres Training, auch so gerechnet (APP_STANDARD). */
    easyIntensity: 4,
    easyMinutes: 60,
    /** Wirkung der Bausteine ohne Schwitzen schwankt stark: ehrliche Spanne in der App (Anteil der Rechnung). APP_STANDARD, Prüfung 21.12.2026. */
    effectRange: [0.4, 1.2],
    /** Ab so vielen Tagen vor dem Wiegen täglich wiegen und prüfen, ob der Cut noch sicher aufgeht. */
    checkFromDays: 3,
    /** Wie viel der noch offenen Bausteine dabei zählt, 1, 2 und 3 Tage vor dem Wiegen (vorsichtig, APP_STANDARD). */
    checkOpenShare: [0.4, 0.7, 1],
    /** Normale Schwankung beim Wiegen (% vom Gewicht), wenn kein Wasserverlust geplant ist. APP_STANDARD. */
    checkTolerancePercent: 0.5,
    /** Tage vor dem Cut: höchstens so viele Ballaststoffe planen (g), vor dem Training höchstens so viele pro Mahlzeit. APP_STANDARD. */
    fiberBeforeCutG: 35,
    fiberPreTrainingG: 6,
    /** So viele Tage vor Beginn der Kampfwoche zählen Tagebuch-Einträge für das Startgewicht (APP_STANDARD). */
    startWindowDays: 2,
    /** Kürzere, einfachere Woche: weniger verschiedene Lebensmittel nötig (APP_STANDARD). */
    minDifferentFoods: 10,
    /** Ballaststoffwert fehlt in der Nährwerttabelle (steht dort als 0) – an ballaststoffarmen Tagen nicht erlaubt. */
    unknownFiberFoods: ['tempeh'] as readonly string[],
  },
  /**
   * Sauna oder heißes Bad als letzte Stufe (Schritt 6.5, Entscheidung Ole 22.12.2026; docs/plan-schritt6-5-anleitung.md).
   * Milder als in den Studien (connor2020, connor2022, ricci2025), weil sichere Grenzen nicht erforscht sind: alles APP_STANDARD.
   * Wie viel Wasser höchstens weg darf, bestimmt weiter dehydrationByRecovery.
   */
  heat: {
    /** Unter so vielen Stunden zwischen Wiegen und Kampf gar nicht; unter fullRecoveryHours nur roundsShort (Entscheidung Ole). */
    minRecoveryHours: 5,
    fullRecoveryHours: 12,
    /** Fehlt durch Schwitzen weniger als so viel (kg), lohnt sich das Risiko nicht: lockere Bewegung (Prüfung 6.6). */
    minLossKg: 0.3,
    sauna: { maxTempC: 80, minutes: 10, pauseMin: 10, rounds: 3, roundsShort: 2 },
    bad: { tempC: [37, 38], minutes: 15, pauseMin: 20, rounds: 2, roundsShort: 1 },
    /** Beim Wiegen zwischen den Durchgängen nachfragen: mehr als so viel schwerer (kg) oder so viel % leichter. */
    maxGainKg: 0.5,
    implausibleStepPercent: 2,
  },
  /**
   * Auffüllen nach dem Wiegen (Schritt 6.4, docs/plan-schritt6-weightcut.md, Abschnitt 3).
   * Quellen-Kürzel: docs/sources.md, Abschnitt 14 und 15. Der Plan deckt höchstens planHours ab, danach gilt normales Essen und Trinken.
   */
  refuel: {
    /** Erste Portion Elektrolytlösung: 10 ml/kg, 500–750 ml. Vorgabe aus dem Plan (6.4), APP_STANDARD. */
    firstDrinkMlPerKg: 10,
    firstDrinkMl: [500, 750],
    /** Danach alle 30 Minuten 250–350 ml; geplant wird die Mitte. APP_STANDARD. */
    portionMl: [250, 350],
    portionTargetMl: 300,
    portionEveryMin: 30,
    /** Nie mehr in 60 Minuten. ricci2025 nennt 1–1,5 l/h, wir nehmen den unteren Wert. */
    maxDrinkMlPerHour: 1000,
    /** So viel vom verlorenen Wasser ersetzen (ricci2025: 125–150 %). */
    replaceShare: [1.25, 1.5],
    /** Natrium im Getränk, mmol pro LITER (ricci2025 druckt „mmol/dL“, WHO-Lösung: 75 mmol/l). 1 mmol = 23 mg. */
    sodiumMmolPerL: [50, 90],
    sodiumMgPerMmol: 23,
    /** Kohlenhydrate höchstens pro Stunde (ricci2025). Neben der Elektrolytlösung weniger, weil sie selbst Zucker enthält (APP_STANDARD). */
    carbsPerHourG: 60,
    carbsPerHourWithDrinkG: 45,
    /** Kohlenhydrate insgesamt in g/kg nach der Stufe (ricci2025: 4–7 und 8–12, wir höchstens 10). Ohne Senkung: 3–5 wie an leichten Tagen (ricci2025). */
    carbsPerKg: { normal: [3, 5], moderat: [4, 7], streng: [8, 10] },
    /** Höchstens so viele Kohlenhydrate in einer Mahlzeit (g), Abstand der Mahlzeiten (Std.), Eiweiß pro Mahlzeit (g). APP_STANDARD. */
    mealMaxCarbsG: 150,
    mealEveryHours: 2.5,
    mealProteinG: 20,
    /** Die ersten Snacks nach so vielen Stunden, danach Mahlzeiten. APP_STANDARD. */
    snackHours: [0.5, 1.5],
    firstMealHour: 2.5,
    /** Letzte Mahlzeit spätestens so viele Stunden vor dem Kampf, danach nur ein Snack; in der letzten Stunde nur Schlucke. APP_STANDARD. */
    lastMealHoursBefore: 3,
    stopHoursBefore: 1,
    /** Unter so vielen Stunden bis zum Kampf keine große erste Portion. APP_STANDARD. */
    bigFirstDrinkMinHours: 1.5,
    /** Liegt eine Nacht dazwischen: Schlaf, davor höchstens so viele wache Stunden annehmen. APP_STANDARD. */
    sleepHours: 8,
    sleepMinHours: 10,
    minAwakeHours: 4,
    eveningHours: 4,
    /** Ist die Uhrzeit des Wiegens bekannt: Schlafen ab 23 Uhr, bei wenig Zeit früher. Aufstehen spätestens so viele Stunden vor dem Kampf. APP_STANDARD. */
    bedtimeHour: 23,
    wakeHoursBeforeFight: 2,
    sleepMinEvening: 2,
    /** Wiegegewicht mehr als so viel % unter dem Startgewicht: Tippfehler oder gefährlich, die App rechnet nicht damit. APP_STANDARD. */
    implausibleLossPercent: 10,
    awakeHoursPerDay: 16,
    planHours: 24,
    /** 1 g Kohlenhydratspeicher bindet fast 3 g Wasser: Anteil der trockenen Masse. */
    glycogenDryShare: 1 / 3.7,
    /** Nur ballaststoffarme, fettarme Lebensmittel im Beispiel (g pro 100 g). APP_STANDARD. */
    foodMaxFiberG: 5,
    foodMaxFatG: 9,
  },
} as const;

/** Hinweis zu allen Werten im Bereich "maximal". */
export const MAX_RANGE_DISCLAIMER = msg(
  'Allgemeine Richtwerte, keine medizinische Beratung. Ein akuter Cut sollte nur mit qualifizierter Betreuung erfolgen. Die Langzeitfolgen häufiger Weightcuts sind laut ISSN nicht ausreichend erforscht.',
);
