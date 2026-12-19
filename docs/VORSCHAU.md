# Vorschau auf GitHub Pages

Eine Version der App nur zum **Ansehen der Oberfläche** – mit Testdaten, ohne KI und ohne Server.
Gedacht, um Änderungen an der Oberfläche von unterwegs auf dem Handy anzuschauen.

## Stand

- Alles ist eingerichtet und lokal getestet.
- **Noch nicht veröffentlicht.** Das öffentliche Repository `fighter-prep-vorschau` existiert noch nicht.

## Veröffentlichen (ein Befehl)

Im Projektordner:

```
npm run vorschau
```

Oder Claude sagen: **„Vorschau öffentlich machen“** (später: „Vorschau aktualisieren“).

Der Befehl:
1. baut die Vorschau-Version (Ordner `dist-vorschau`),
2. prüft automatisch, dass kein API-Schlüssel und keine Server-Funktion enthalten sind (sonst Abbruch),
3. legt beim ersten Mal das **öffentliche** Repository `olefwolf-debug/fighter-prep-vorschau` an,
4. lädt die Vorschau hoch und schaltet GitHub Pages ein.

Danach erreichbar unter: https://olefwolf-debug.github.io/fighter-prep-vorschau/ (nach 1–2 Minuten)

## Was ist öffentlich?

- Öffentlich: die gebaute Web-App (der daraus erzeugte Code ist für Kundige lesbar) und erfundene Testdaten.
- Nicht enthalten: API-Schlüssel (`.env`), Server-Funktion, Quelldateien – diese bleiben im privaten Repository `fighter-prep`.

## Nur bauen, ohne hochzuladen

```
npm run vorschau:bauen
```

## Wieder offline nehmen

Auf github.com im Repository `fighter-prep-vorschau` → Settings → Pages ausschalten, oder das Repository löschen.
