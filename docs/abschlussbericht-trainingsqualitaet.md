# Abschlussbericht: Trainingspläne fachlich fundiert und sportartspezifisch

Stand: 21.12.2026. Alle Quellen mit DOI stehen in `docs/sources.md`.

## 1. Was umgesetzt wurde, in dieser Reihenfolge

| Schritt | Inhalt | Commit |
|---|---|---|
| Paket 1 | Quellenliste und Sportprofile für Boxen, MMA, Kickboxen, Muay Thai, Ringen, Judo, BJJ (`src/config/sport-profiles.ts`) | `cad2e15` |
| Zwischendurch | Eigenes Kampfformat (Runden × Minuten) im Formular | `a3ece8e` |
| Paket 2 | Trainingsmethoden mit Parameterbereichen (`training-methods.ts`), Belastungs-, Regenerations- und Taper-Regeln (`LOAD_RULES`, `TAPER_EVIDENCE`) | `73e2564` |
| Taper | 2 Wochen Taper nach Studienlage: Vortaper mit gehaltener Intensität, leichte Kampfwoche | `47e4b8c` |
| Änderung | Sportart „Andere“ entfernt (Entscheidung Ole) | `e26f213` |
| Ergänzung | Kraft-Schwerpunkt je Sportart, Reserve-Regel (kein Muskelversagen) mit Quellen | `e788f91` |
| Paket 3 | Übungsbibliothek mit 185 Übungen, Belegs-Gruppen, Filter, neue Ausrüstung | `2e9a5d9`, Übersicht `313dc3f` |
| Paket 4 | Bibliothek an die KI angeschlossen: neues Antwortformat, Leitfaden mit Prompt-Caching, neue Prüfungen, Migration alter Pläne; Kalender-Gesamtansicht | `933a84a`, `eb8add3`, `dfc0e2a` |
| Regel | Schwach belegte Übungen nur ohne besser belegte Alternative, Griff nur bei Grappling (Entscheidung Ole) | `58dc889` |
| Paket 5 | Testpersonen, automatische Qualitätsprüfung und Unterscheidbarkeit, `npm run eval:plans`, Bewertungsbogen, dieser Bericht | dieser Commit |

## 2. Profil je Sportart (Kurzfassung)

Gewichtung 0–3 ist eine App-Skala. Aufgeführt sind die Qualitäten mit Gewichtung 3 (Pflicht-Schwerpunkt im Plan).

| Sportart | Format (Regelwerk) | Pflicht-Schwerpunkte | Kraft-Schwerpunkt | Wichtigste Quellen |
|---|---|---|---|---|
| Boxen | 3 × 3 Min. (IBA), Profi bis 12 × 3 | Schnellkraft Ober- und Unterkörper, anaerobe Kapazität, aerobe Grundlage | Maximalkraft für Beine und Hüfte, Oberkörper explosiv | `chaabene2015`, `beattie2022`, `dunn2022`, `iba2026` |
| MMA | 3 × 5 Min., Titel 5 × 5 (ABC) | Maximalkraft, Schnellkraft, anaerobe Kapazität | Maximalkraft für Beine, Hüfte und Zug | `james2016`, `coswig2016`, `abc2026` |
| Kickboxen | 3 × 2 Min. (WAKO) | Schnellkraft, anaerobe Kapazität | wie Boxen (übertragen) | `slimani2017kb`, `slimani2017lk`, `wako2022` |
| Muay Thai | 3 × 3 Min. (IFMA) | Schnellkraft, anaerobe Kapazität | wie Boxen, plus Zug und Halten für den Clinch | `crisafulli2009`, `slimani2017kb`, `ifma2026` (kein eigenes Review) |
| Ringen | 2 × 3 Min. (UWW), bis 5 Kämpfe am Tag | Maximalkraft, Schnellkraft Unterkörper, anaerobe Kapazität, Halten/Kraftausdauer, Griff | Maximalkraft am ganzen Körper, besonders Beine, Hüfte und Zug | `chaabene2017`, `james2016`, `uww2026` |
| Judo | 4 Min. (IJF), bis 6 Kämpfe am Tag | Maximalkraft, anaerobe Kapazität, Griff | Maximalkraft für Zug, Beine und Hüfte | `franchini2011`, `torresluque2016`, `ijf2023` |
| BJJ | 5–10 Min. je Gurt (IBJJF), 4–6 Kämpfe | Halten/Kraftausdauer, Griff | Maximalkraft für Zug und Hüfte, Griff-Kraftausdauer | `andreato2017`, `andreato2015`, `ibjjf2024` |

Methoden und Parameter (Teil C): Maximalkraft, Kraft-Grundlage, Schnellkraft/Kontrast, Sprünge, Medizinball, Rotation, Runden-Intervalle, Sprints, Grundlagenausdauer, lange Intervalle, Halten, Zirkel, Griff, Nacken, Rumpf, Mobilität. Quellen siehe `docs/sources.md` Abschnitt 6.

## 3. Was belegt ist und was App-Standard bleibt

**Mit Quelle belegt (Auswahl):** Rundenformate (Regelwerke), Leistungsprofile der Sportarten (Reviews), Parameterbereiche der Kraft-, Schnellkraft- und Intervall-Methoden, Reserve statt Muskelversagen, Abstand zwischen Ausdauer und Schnellkraft, Taper-Regeln (Umfang senken, Intensität halten), Nordic, Kopenhagen und Gleichgewichtstraining zur Verletzungsvorbeugung, Nutzen der Übungsgruppen (Abschnitt 10).

**App-Standard (vorsichtig festgelegt, keine passende Studie):**
- Gewichtung 0–3 für Griff, Nacken und Beweglichkeit in den Schlagsportarten; Muay-Thai-Clinch.
- Zuordnung „welche Methode zu welcher Qualität“, Parameter von Griff-, Rumpf-, Rotations- und Mobilitätsmethoden.
- Häufigkeit pro Woche im Zusatztraining (bewusst niedrig, weil das Vereinstraining mitzählt), Kraftsätze pro Woche.
- Relevanz 0–2 je Übung und Sportart, Schwierigkeit, Jugend-Eignung, Höchstschwierigkeit bei Anfängern und Wiedereinstieg.
- Sport-Passung in der Prüfung: Pflicht-Schwerpunkte (Gewichtung 3), mindestens 40 % sehr passende Übungen, „gleicher Zweck“ = gleiche Methode und Körperregion.
- Kennzahlen der Unterscheidbarkeit (Grappling- und Schlag/Tritt-Anteil, Ähnlichkeit höchstens 0,5).

Vollständige Liste: `docs/sources.md`, Abschnitte 8, 10 und 11.

## 4. Änderungen am Antwortformat und Migration

- **Vorher:** Jede Übung war freier Text (`name`, `dose`).
- **Jetzt:** Jede Übung ist `exercise_id` (aus der Bibliothek) + `methode` + Zahlen (`saetze`, `wdh`, `halten_s`, `belastung_s`, `pause_s`, `dauer_min`, `last_prozent_1rm`, `rir`, `intensitaet`). Name, Anleitung und Technik-Tipps zeigt die App aus der Bibliothek.
- **Prüfung lehnt ab:** unbekannte Übung, Übung nicht freigegeben, Methode passt nicht zur Übung oder zur Phase, Zahlen außerhalb der Methode, Schnellkraft und harte Intervalle in derselben Einheit, harte Einheit vor Sparring, fehlende Sport-Passung. Danach folgt wie bisher ein Korrekturversuch, sonst eine Fehlermeldung.
- **Migration:** Alte gespeicherte Pläne stürzen nicht ab. Sie werden angezeigt und als „Alter Plan – neu erstellen“ gekennzeichnet.
- **Prompt:** Fester Teil plus Leitfaden (`src/ai/training-guide.md`, ca. 2.200 Wörter) mit Prompt-Caching; danach die Datenblöcke der Anfrage (gefilterte Übungen, Sportprofil, erlaubte Methoden je Phase, Pflicht-Schwerpunkte).

## 5. Testergebnis

- Automatische Tests: 735 von 735 grün (17 Testdateien), dazu Typprüfung, Lint und Handy-Export ohne API-Schlüssel.
- Alle 14 Testpersonen laufen mit einer nachgebauten KI-Antwort durch und bestehen Schema, Sicherheitsregeln und Sport-Passung.
- Unterscheidbarkeit: Für dieselbe Person sind die Pläne von Schlag- und Grappling-Sportarten klar verschieden, und der Plan der einen Sportart wird für die andere abgelehnt.
- Fund aus Paket 5: Die Beschwerden-Erkennung kannte „Ellbogen“ (ohne „en“) und „Hüftschmerzen“ nicht. Beides wird jetzt erkannt.
- Echte KI: Ein Testplan (Boxen, Knieproblem, Kurzhanteln) wurde erstellt und hat alle Prüfungen bestanden. Die Testpläne für alle Personen (`npm run eval:plans -- --bestaetigt`) sind noch nicht erstellt, weil sie Guthaben kosten.

## 6. Was eine Fachperson zuerst prüfen sollte

1. Die Gewichtung 0–3 in den Sportprofilen, besonders Maximalkraft im Schlagsport, Griff und Nacken im Muay Thai.
2. Die wichtigsten App-Standard-Werte: Häufigkeit pro Woche, Parameter von Griff, Rumpf und Rotation, Höchstschwierigkeit bei Anfängern und Jugendlichen.
3. Die Übungsbibliothek: Relevanz je Sportart, Jugend-Eignung, Gegenanzeigen. Übersicht: `docs/Uebungsbibliothek.pdf`.
4. Die Testpläne aus `npm run eval:plans` mit dem Bewertungsbogen `docs/plan-review-rubric.md`.
5. Offener Punkt: Das Muay-Thai-Profil gewichtet Griff mit 2, nach Oles Regel werden Griff-Übungen bei Muay Thai aber nicht vorgeschlagen. Bitte fachlich klären, ob Clinch-Griff dort trainiert werden soll.
