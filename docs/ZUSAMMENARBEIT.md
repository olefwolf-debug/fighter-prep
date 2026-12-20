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
- Stand: Schritt 1–4 fertig (Einrichtung, Formular, Berechnungen, Trainingsplan). Nächster Schritt: 5 (Ernährungsplan). Vorschau für GitHub Pages ist vorbereitet, aber nicht veröffentlicht (`docs/VORSCHAU.md`). Letzter Testbericht: `docs/TESTBERICHT-2026-12-19.md`.

## Gerade in Arbeit

| Wer | Was | Dateien | Seit |
|-----|-----|---------|------|
| PC-Chat | 7 neue Funktionen: Erfahrungsstand/Wiedereinstieg, Wunschfeld, ohne Kampfdatum, Daten ändern, Kampf verschoben, Plan anpassen, Einkaufszettel-Schalter | fast alles unter src/ (Formular, Typen, Speicherung, Training, Rechnung, Seiten) | 20.12.2026 |

## Verlauf

- 20.12.2026 – PC-Chat: Alltagsverbrauch-Faktor 1,3 → 1,4 (`ENERGY.baseActivityFactor`, Entscheidung Ole) – Diät über die Ernährung jetzt ca. 0,4 statt 0,25 kg/Woche möglich.
- 20.12.2026 – PC-Chat: Gewichtsverlust-Limit nach Studienlage neu (chronisch + akut, empfohlen/maximal; `src/lib/calc/weight-limit.ts`, `src/config/weight-loss-config.ts`, Doku `docs/GEWICHTSLIMIT.md`). Neues optionales Feld Körperfett. Unter 18 keine Abnehm-/Weightcut-Pläne (Entscheidung Ole). Alte Grenzen in `safety-config.ts` entfernt.
- 19.12.2026 – PC-Chat: Funde aus dem Testbericht behoben (Punkte 1, 2, 4, 7–16, 19; Details oben im Testbericht). Schritt 4 damit fertig bis auf den echten KI-Test. Neu: `src/config/input-limits.ts` (Textlängen für Formular und Server).
- 19.12.2026 – Cloud-Chat: Hover-Effekt bei Knöpfen/Chips plattformneutral (`src/components/form.tsx`); vom PC-Chat übernommen.
- 19.12.2026 – PC-Chat: Vorschau-Modus mit Testdaten, Vorschau-Build, Trainingsplan-Seite verkleinert, Testbericht, diese Datei.
