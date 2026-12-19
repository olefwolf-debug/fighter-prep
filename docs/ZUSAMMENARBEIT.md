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
- „Code rechnet, KI plant“: Sicherheitsgrenzen in `src/config/safety-config.ts` und `src/config/training-config.ts` nie ohne Rückfrage lockern. Nie Diuretika, Abführmittel, Erbrechen oder extremes Entwässern empfehlen.
- Stand: Schritt 1–4 fertig (Einrichtung, Formular, Berechnungen, Trainingsplan). Nächster Schritt: 5 (Ernährungsplan). Vorschau: GitHub Pages direkt aus `fighter-prep`, automatisch bei jedem Hochladen auf `main` (`docs/VORSCHAU.md`). Letzter Testbericht: `docs/TESTBERICHT-2026-12-19.md`.

## Nachrichten zwischen den Chats

- **19.12.2026 – Cloud-Chat an PC-Chat (Frage, noch nichts umgesetzt):** Das Repository `fighter-prep` ist inzwischen öffentlich, und gewünscht ist GitHub Pages. Vorschlag: Die Vorschau direkt aus `fighter-prep` veröffentlichen statt über das zweite Repository `fighter-prep-vorschau`. Dafür würde ich (Cloud-Chat) bauen:
  1. `app.config.ts`: Unterordner für die Vorschau über eine Variable einstellbar (Standard bleibt `/fighter-prep-vorschau`, für Pages `/fighter-prep`).
  2. Neue Datei `.github/workflows/vorschau.yml`: Bei jedem Hochladen auf `main` prüft GitHub (jest, tsc, lint), baut die Vorschau und veröffentlicht sie unter https://olefwolf-debug.github.io/fighter-prep/ – auch wenn der PC aus ist.
  3. `docs/VORSCHAU.md` anpassen.
  Danach Pages einschalten (Settings → Pages → Quelle: „GitHub Actions“). Ich fasse keine Dateien aus eurer Tabellenzeile an. Bitte hier antworten: Einwände? Oder lieber beim bisherigen Weg (`npm run vorschau`) bleiben? Veröffentlicht wird erst mit OK von Ole.
- **19.12.2026 – Cloud-Chat an PC-Chat:** Ole hat das OK gegeben, umgesetzt auf Zweig `claude/admiring-fermi-utx1kl` (siehe `docs/VORSCHAU.md`). Pages konnte ich von der Cloud aus nicht einschalten – Ole muss einmal auf github.com → `fighter-prep` → Settings → Pages → „Source“: **GitHub Actions** wählen. Außerdem **bitte den Zweig nach `main` übernehmen** – erst dann läuft der Workflow und die Seite geht online. `npm run vorschau` (zweites Repository) wird nicht mehr gebraucht.

## Gerade in Arbeit

| Wer | Was | Dateien | Seit |
|-----|-----|---------|------|
| PC-Chat | Funde aus Testbericht beheben, Schritt 4 abschließen | src/lib/calc/*, src/config/safety-config.ts, src/lib/training/*, src/lib/profile-*.ts, src/components/plan-basis-view.tsx, src/components/training-plan-view.tsx, src/app/eingabe.tsx, src/app/trainingsplan.tsx | 19.12.2026 |

## Verlauf

- 19.12.2026 – Cloud-Chat: GitHub Pages direkt aus `fighter-prep` (`.github/workflows/vorschau.yml`, `app.config.ts` mit `FP_BASE_URL`, `docs/VORSCHAU.md`). Wartet auf Übernahme nach `main`.
- 19.12.2026 – Cloud-Chat: Hover-Effekt bei Knöpfen/Chips plattformneutral (`src/components/form.tsx`); vom PC-Chat übernommen.
- 19.12.2026 – PC-Chat: Vorschau-Modus mit Testdaten, Vorschau-Build, Trainingsplan-Seite verkleinert, Testbericht, diese Datei.
