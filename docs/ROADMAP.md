# Fahrplan Fighter Prep

Grundsatz: Der Code rechnet, die KI plant. Stand: 21.12.2026.

| Schritt | Inhalt | Stand |
|---|---|---|
| 1 | Projekt einrichten | erledigt |
| 2 | Eingabe-Formular | erledigt |
| 3 | Berechnungen und Sicherheitsgrenzen (Planbasis) | erledigt |
| 4 | Trainingsplan (Phasen, Grenzen, KI-Plan, Kalender, Trainingsqualität) | erledigt |
| 5 | Ernährungsplan (Ziele je Tag, Lebensmittel-Liste, KI-Plan, Einkaufszettel, Bildschirme, Prüfung) | erledigt (21.12.2026) – offene Fachfragen in `docs/pruefbericht-ernaehrung-5-6.md` |
| 5b | Zeitfenster fürs Zusatztraining (Tage + Uhrzeiten, Prüfung im Code, Kalender, Essenszeiten) | erledigt (21.12.2026) – siehe `docs/plan-zeitfenster.md` |
| 6 | Weightcut, dazu Gewichts-Tagebuch („keine Resultate“ passt der Code an, nie die KI) | in Arbeit (6.1 Gewichts-Tagebuch, 6.2 neue Grenzen, 6.3 Ernährung in der Kampfwoche, 6.4 Auffüllen und 6.5 Anleitung mit Sauna und Bad fertig; 6.6 vom PC-Chat geprüft, Prüfung durch den Ernährungs-Prüfer offen) – siehe `docs/plan-schritt6-weightcut.md` |
| 6b | Design: Stilrichtung wählen, Farben/Schrift/Knöpfe/Karten zentral festlegen, alle Bildschirme umstellen (hell und dunkel) | vorbereitet (Farben zentral, 3 Entwürfe), wartet auf die Stil-Auswahl von Ole |
| 7 | Plan-Ansicht, PDF/Teilen, Veröffentlichen (Hosting, damit Tester-Handys den Server erreichen) | offen |
| 8 | Erinnerungen aufs Handy | offen |

## Schritt 6b: Design (Entscheidung Ole, 21.12.2026)

Kommt nach dem Weightcut, weil Schritt 6 noch neue Bildschirme bringt, und vor Schritt 7, damit Plan-Ansicht, PDF und Test-Version gleich im fertigen Design entstehen.

1. 2–3 Stilrichtungen an einem echten Bildschirm in Handygröße zeigen, Ole wählt aus. **Stand 22.12.2026:** Entwürfe „Ringecke“, „Waage“ und „Matte“ in `docs/design/stil-entwuerfe.html`, Auswahl offen.
2. Farben, Schrift, Knöpfe und Karten zentral festlegen. **Farben erledigt** (`src/theme.ts`, Werte unverändert); Schrift, Knöpfe und Karten nach der Auswahl.
3. Alle Bildschirme umstellen und in Handygröße prüfen, hell und dunkel.

## Schritt 8: Erinnerungen aufs Handy (Entscheidung Ole, 21.12.2026)

Kommt ganz am Ende, weil
- die Erinnerungen fertige Trainings-, Ernährungs- und Weightcut-Pläne brauchen (Schritt 4–6) und
- Mitteilungen nur in der installierten App funktionieren, nicht auf der Vorschau-Seite im Browser (Schritt 7).

Geplant:
- Lokale Erinnerungen, die das Handy selbst aus dem gespeicherten Plan plant – ohne Server, ohne KI, ohne Konto.
- In den Einstellungen einzeln an- und ausschaltbar: Training, Mahlzeiten, Wiegen.
- Keine Erinnerungen nachts; fester Vorlauf (z. B. 30 Minuten).
- Ändert sich ein Plan, werden die Erinnerungen automatisch neu gesetzt.
- Beim Weightcut zusätzlich Trinken und Wiegen – ebenfalls innerhalb der Sicherheitsgrenzen aus dem Code.
- Technik: `expo-notifications` (braucht eine Entwicklungs-App, nicht Expo Go) – vor dem Bau die passende Expo-Dokumentation lesen.
