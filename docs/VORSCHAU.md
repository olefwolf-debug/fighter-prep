# Vorschau auf GitHub Pages

Eine Version der App nur zum **Ansehen der Oberfläche** – mit Testdaten, ohne KI und ohne Server.
Gedacht, um Änderungen an der Oberfläche von unterwegs auf dem Handy anzuschauen.

## Stand (seit 19.12.2026)

Die Vorschau wird **direkt aus dem öffentlichen Repository `fighter-prep`** veröffentlicht (OK von Ole):

**https://olefwolf-debug.github.io/fighter-prep/**

Das passiert **automatisch**: Bei jedem Hochladen auf `main` prüft GitHub den Code (jest, tsc, lint), baut die Vorschau und stellt sie online. Dauert ca. 3–5 Minuten. Der PC muss dafür nicht an sein. Ist eine Prüfung rot, bleibt die alte Vorschau online.

- Einstellungen: `.github/workflows/vorschau.yml`
- Fortschritt ansehen: auf github.com im Repository → Reiter „Actions“ → „Vorschau veröffentlichen“
- Von Hand neu starten: dort → „Run workflow“

## Alter Weg (nicht mehr nötig)

`npm run vorschau` würde ein **zweites** öffentliches Repository `fighter-prep-vorschau` anlegen. Das braucht es nicht mehr. Nur mit OK von Ole verwenden.

## Was ist öffentlich?

- Öffentlich: die gebaute Web-App (der daraus erzeugte Code ist für Kundige lesbar) und erfundene Testdaten.
- Nicht enthalten: API-Schlüssel (`.env`) und Server-Funktion.
- Achtung: Weil `fighter-prep` selbst öffentlich ist, ist auch der **gesamte Quellcode** für alle lesbar. Darum nie Schlüssel oder private Daten hochladen.

## Nur bauen, ohne hochzuladen

```
npm run vorschau:bauen
```

## Wieder offline nehmen

Auf github.com im Repository `fighter-prep` → Settings → Pages → „Unpublish site“ (oder Quelle auf „None“ stellen).
