# Zusammenarbeit mehrerer Claude-Chats

An diesem Projekt arbeiten mehrere Chats: einer **am PC** (lokal, mit Testserver und API-Schlüssel) und einer oder mehrere **in der Cloud** (direkt auf GitHub, auch von unterwegs). Damit sich niemand gegenseitig Arbeit überschreibt, gelten diese Regeln für **jeden** Chat.

## Regeln

1. **Vor jeder Änderung den neuesten Stand holen.**
   `git fetch origin` und nachsehen, ob es auf `main` oder in anderen Arbeitszweigen (`claude/...`) neue Commits gibt (`git log --oneline HEAD..origin/main`, `git branch -r`). Neuen Stand zuerst übernehmen, dann ändern.
2. **Hier eintragen, woran du arbeitest** – in der Tabelle „Gerade in Arbeit“ unten (wer, was, welche Dateien, seit wann). Vorher prüfen, ob schon jemand an denselben Dateien sitzt. Wenn ja: andere Aufgabe wählen oder nachfragen.
3. **Kleine Schritte, oft hochladen.** Nach jeder abgeschlossenen Änderung committen und auf GitHub hochladen, mit einer kurzen deutschen Beschreibung.
4. **Cloud-Chats arbeiten in eigenen Arbeitszweigen** (`claude/...`). Der Chat am PC prüft diese und übernimmt sie nach `main` – nur mit OK von Ole (oder der Person, die gerade am PC ist).
5. **Vor dem Hochladen immer prüfen:** `npx jest`, `npx tsc --noEmit`, `npx expo lint`. Nichts hochladen, was rot ist.
6. **Fertig? Eintrag aus „Gerade in Arbeit“ entfernen** und unten im „Verlauf“ eine Zeile ergänzen.
7. **Nie** den API-Schlüssel (`.env`) hochladen, nie etwas veröffentlichen oder ein öffentliches Repository anlegen (z. B. `npm run vorschau`) ohne ausdrückliches OK von Ole.

## Wofür welcher Chat da ist

- **Chat am PC:** Hauptarbeit, Tests im Browser und mit Expo Go, echter KI-Test (hat den API-Schlüssel), Übernehmen der Cloud-Arbeitszweige, Vorschau bauen.
- **Cloud-Chat:** Änderungen zwischendurch und von unterwegs, vor allem an der Oberfläche. Kein API-Schlüssel, also keine echten KI-Aufrufe.

## Projekt in Kürze (für neue Chats)

- „Fighter Prep“: App-Prototyp (Expo/React Native, TypeScript, Expo Router) für Kampfsportler. Formular → Berechnungen (Kalorien, Makros, Gewichtskurve, Weightcut) → KI-Trainingsplan. Siehe auch `AGENTS.md`.
- Ole kann nicht programmieren: alles auf Deutsch, einfach, in kleinen Schritten erklären; bei größeren Änderungen erst kurz einen Plan vorschlagen; Fehler selbst finden und beheben.
- Handy zuerst.
- „Code rechnet, KI plant“: Sicherheitsgrenzen in `src/config/safety-config.ts`, `src/config/weight-loss-config.ts` und `src/config/training-config.ts` nie ohne Rückfrage lockern. Nie Diuretika, Abführmittel, Erbrechen oder extremes Entwässern empfehlen.
- Stand: Schritt 1–4 fertig (Einrichtung, Formular, Berechnungen, Trainingsplan – echter KI-Test am 20.12.2026 erfolgreich) plus 7 Zusatzfunktionen (siehe Verlauf 20.12.). Nächster Schritt: 5 (Ernährungsplan, inkl. Einkaufszettel-Logik und Ernährungs-Teile der Zusatzfunktionen).
- Freitext (Wünsche, Wiedereinstieg, Rückmeldung) geht nur bereinigt (`src/lib/free-text.ts`) und als Datenblock an die KI; Ergebnis wird immer vom Code geprüft (`validate-plan.ts`). Gespeicherte alte Daten werden beim Laden ergänzt (`src/lib/migrate.ts`). Vorschau für GitHub Pages ist vorbereitet, aber nicht veröffentlicht (`docs/VORSCHAU.md`). Letzter Testbericht: `docs/TESTBERICHT-2026-12-19.md`.

## Gerade in Arbeit

| Wer | Was | Dateien | Seit |
|-----|-----|---------|------|
| Cloud-Chat (Zweig `claude/paket4-kalender`) | Paket 4 (Übungsbibliothek an KI) + Kalender: Gesamtansicht, Zurück-Button | `src/lib/training/*`, `src/ai/*`, `src/components/training-plan-view.tsx`, `src/components/calendar/*`, `src/app/kalender.tsx`, `src/app/trainingsplan.tsx`, `src/lib/plan-calendar.ts`, `src/lib/migrate.ts`, `src/lib/demo.ts`, `docs/sources.md` | 21.12.2026 |

## Verlauf

- 21.12.2026 – PC-Chat: Trainingsqualität Paket 3 – Übungsbibliothek (185 Übungen) in `src/data/exercises/` mit Methoden, Ausrüstung, Gegenanzeigen, Schwierigkeit, Regression/Progression, Relevanz je Sportart und Belegs-Gruppen (30 neue Quellen, docs/sources.md Abschnitt 10). Filter `src/lib/training/exercise-filter.ts` (Sportart, Ausrüstung, Beschwerden, Erfahrung, Wiedereinstieg, Jugend). Neue Ausrüstung im Formular: Medizinball, Widerstandsband, Seil / Handtuch, Rudergerät, Assault Bike. Noch nicht an die KI angeschlossen (Paket 4).
- 21.12.2026 – PC-Chat: Maximalkraft und Reserve-Regel geprüft (Frage von Ole). Regel „1–3 Wdh. in Reserve“ bleibt (robinson2024, grgic2022, jukic2023 – Versagen bringt keinen Kraftvorteil und schadet der Schnellkraft). Neu: `strengthEmphasis` je Sportprofil (Schlagsport: Beine schwer, Oberkörper explosiv – beattie2022, dunn2022), geht jetzt als Zeile „Kraft-Schwerpunkt der Sportart“ in den KI-Auftrag; Systemprompt-Regel zu schweren Lasten mit Reserve. 506 Tests grün.
- 21.12.2026 – PC-Chat: Sportart „Andere“ entfernt (Entscheidung Ole). `SPORTS` nur noch die 7 Sportarten mit Sportprofil (`isKnownSport` in `src/types/profile.ts`); Formular ohne Freitextfeld, `sportOther` aus dem Entwurf entfernt; Server-Schema nimmt nur Sportarten aus der Liste. Alte Profile mit eigener Sportart: Trainingsplan und Übersicht zeigen „Sportart wählen“, das Formular startet ohne Auswahl. Generische Profile in sport-profiles.ts bleiben als Sicherheitsnetz, ungenutzt. Paket 4 braucht die „Andere“-Typfrage nicht mehr.
- 21.12.2026 – PC-Chat: Taper nach Studienlage (Ole hat zugestimmt). Taper jetzt 2 Wochen: neue Phase `vortaper` (Anzeige „Taper“, vorletzte Woche: Intensität wie Peak gehalten, Einheiten höchstens 30 Min., KI soll Umfang um 40–60 % senken) + `taper` (Anzeige jetzt „Kampfwoche“, leicht wie bisher). Neuer PhaseKey → Schema, Farben, Demo, Methoden angepasst. Gespeicherte alte Pläne behalten ihre Phasen bis zum Neu-Erstellen. 499 Tests grün.
- 21.12.2026 – PC-Chat: Trainingsqualität Paket 2 (Methoden + Belastungsregeln). Neu `src/config/training-methods.ts` (16 Methoden mit Ziel, Parametern, Erfahrung/Mindestalter, Phasen, Quelle, Evidenzstufe; `methodFor`/`methodsForPhase`), `src/config/sources.ts` (Quellen-Kürzel, von sport-profiles ausgelagert), `LOAD_RULES`/`TAPER_EVIDENCE`/`MONITORING` in `training-config.ts`, `src/lib/training/monitoring.ts` (Session-RPE). docs/sources.md Abschnitte 6+7. Noch NICHT in Prompt/Prüfung eingebaut (Paket 4). Taper unverändert (1 Woche) – Entscheidung von Ole offen. 496 Tests grün.
- 21.12.2026 – PC-Chat: Eigenes Kampfformat. Im Formular (Abschnitt Kampf) freiwillig Runden und Minuten pro Runde; leer = Standard laut Regelwerk (als Platzhalter gezeigt). Neues Profilfeld `fightFormat` (alte Profile: null, ihr Plan gilt nicht als veraltet). Code wählt das nächste Regelwerk-Format und passt die Runden-Intervalle an (`fightFormatPlan` in `src/config/sport-profiles.ts`, nie mehr Durchgänge als im Profil); bei >25 % längerer/kürzerer Kampfzeit Hinweis zur Intensität. Die KI bekommt das Kampfformat jetzt in den Eckdaten. 19 neue Tests, 467 grün.
- 20.12.2026 – PC-Chat: Trainingsqualität Paket 1 (Quellen + Sportprofile). `docs/sources.md` mit geprüften Quellen: 9 Regelwerke (IBA, WBC, ABC/MMA, WAKO, IFMA, UWW, IJF, British Judo, IBJJF), Reviews und Verletzungsstudien je Sportart; für Muay Thai gibt es keinen Review (nur Einzelstudien). `src/config/sport-profiles.ts`: 7 Profile (Format, Qualitäten 0–3, Methoden-Kennungen für Teil C, Conditioning, Verletzungen/Prehab, Vereinstraining, Phasen), jeder Wert mit Quelle oder APP_STANDARD; „Andere“ mit Typ Schlag/Grappling/Gemischt/Ähnlich wie (ohne Typ → Gemischt) und bereinigtem Freitext. Noch NICHT im Prompt oder Formular eingebaut (kommt mit Paket 4). 23 neue Tests, 448 grün.
- 20.12.2026 – PC-Chat: Kalenderansicht. Quadratischer Kalender-Button rechts neben den Phasen-Chips (Trainingsplan) → Seite dreht sich um → Kalender der ganzen Vorbereitung (`src/app/kalender.tsx`, `src/components/calendar/*`). Monat/Woche/Tag per Umschalter, Antippen eines Tages, Titel antippen zum Herauszoomen oder mit zwei Fingern zoomen. Grau = reguläres Training, Rot = Zusatzeinheit, Kampftag schwarz gefüllt, Wiegen als Ring. Phasenfarben zentral in `src/config/phase-colors.ts` (nur Umrandung, kein Rot); auch Phasen-Chips und Phasen-Karten umrandet. Datenlogik `src/lib/plan-calendar.ts` mit 17 Tests. 425 Tests grün.
- 20.12.2026 – PC-Chat: 7 neue Funktionen. (1) Einkaufszettel-Schalter (Logik folgt in Schritt 5). (2) Feld „Deine Wünsche & Hinweise“ (500 Zeichen, Schutz gegen Manipulation, Liste „umgesetzt/nicht umgesetzt“). (3) „Plan anpassen“ mit Rückmeldung, neuer Plan erst nach „Übernehmen“; max. 5 neue Pläne pro Tag und Gerät (`src/config/app-limits.ts`, `src/lib/rate-limit.ts`). (4) „Meine Daten bearbeiten“ vorausgefüllt, Plan „veraltet“ + Rückfrage. (5) „Kampfdatum hat sich geändert“ mit zwei Bestätigungen (LÖSCHEN), alter Plan erst gelöscht, wenn der neue gespeichert ist. (6) „Ich habe noch kein Kampfdatum“: 4-Wochen-Zyklus, Ernährung zum Halten bzw. nur empfohlenes Tempo. (7) Erfahrungsstand + Wiedereinstieg: weniger Umfang, keine Maximaltests, Körperregion-Prüfung (`src/config/injury-regions.ts`, `src/lib/training/rules.ts`), Gewichtsverlust nur bis „empfohlen“; Anfänger-Cut nur mit Betreuung. 408 Tests grün.
- 20.12.2026 – PC-Chat: Alltagsverbrauch-Faktor 1,3 → 1,4 (`ENERGY.baseActivityFactor`, Entscheidung Ole) – Diät über die Ernährung jetzt ca. 0,4 statt 0,25 kg/Woche möglich.
- 20.12.2026 – PC-Chat: Gewichtsverlust-Limit nach Studienlage neu (chronisch + akut, empfohlen/maximal; `src/lib/calc/weight-limit.ts`, `src/config/weight-loss-config.ts`, Doku `docs/GEWICHTSLIMIT.md`). Neues optionales Feld Körperfett. Unter 18 keine Abnehm-/Weightcut-Pläne (Entscheidung Ole). Alte Grenzen in `safety-config.ts` entfernt.
- 19.12.2026 – PC-Chat: Funde aus dem Testbericht behoben (Punkte 1, 2, 4, 7–16, 19; Details oben im Testbericht). Schritt 4 damit fertig bis auf den echten KI-Test. Neu: `src/config/input-limits.ts` (Textlängen für Formular und Server).
- 19.12.2026 – Cloud-Chat: Hover-Effekt bei Knöpfen/Chips plattformneutral (`src/components/form.tsx`); vom PC-Chat übernommen.
- 19.12.2026 – PC-Chat: Vorschau-Modus mit Testdaten, Vorschau-Build, Trainingsplan-Seite verkleinert, Testbericht, diese Datei.
