# Plan Schritt 5: Ernährungsplan

Stand: 21.12.2026. Entwurf, wartet auf Oles OK. Grundsatz wie beim Training: **Der Code rechnet, die KI plant.**

## Was es schon gibt

- Bedarf (Grundumsatz × 1,4 plus Trainingsverbrauch), Kalorien-Untergrenzen, Gewichtsverlust-Limits, Diät-Wochenplan und Makros je Trainings- und Ruhetag (`src/lib/calc/*`, Schritt 3).
- Im Formular: Ernährungsplan ja/nein, Ernährungsform, Unverträglichkeiten, Abneigungen, Einkaufszettel ja/nein, Wünsche.
- Unter 18: kein Abnehmen, nur „Gewicht halten“.

## Was Schritt 5 baut (in kleinen Teilen, jeweils geprüft)

**5.1 Rechnen im Code**
- Der Verbrauch der Zusatzeinheiten aus dem Trainingsplan kommt zum Tagesbedarf dazu. Bisher zählt nur das Vereinstraining.
- Ziele je Tagesart: Ruhetag, Trainingstag, Tag mit harter Einheit. Kohlenhydrate richten sich nach der Belastung, sind aber an Trainingstagen nie unter 3 g/kg (ISSN 2025). Protein 1,8–2,0 g/kg, im Defizit eher mehr. Fett mindestens 0,8 g/kg.
- Protein verteilt auf 4–5 Mahlzeiten mit je ca. 0,3–0,4 g/kg. Kohlenhydrate vor und nach intensiven Einheiten.
- Die Werte gelten bis zum Beginn der Kampfwoche. Kampfwoche und die Zeit nach dem Wiegen gehören zu Schritt 6 (Weightcut).

**5.2 Lebensmittel-Liste** (wie die Übungsbibliothek)
- Ca. 150 übliche Lebensmittel mit Nährwerten pro 100 g. Quelle: öffentliche Nährwertdatenbank, z. B. USDA FoodData Central (frei nutzbar).
- Je Lebensmittel ist hinterlegt:
  - die 14 EU-Hauptallergene (z. B. Gluten, Milch, Nüsse)
  - für welche Ernährungsform es passt (vegan, vegetarisch, pescetarisch, halal)
  - grob der Preis (günstig, mittel, teuer)
- Der Code filtert vorher. Die KI sieht nur Lebensmittel, die zu Ernährungsform und Unverträglichkeiten passen.

**5.3 KI-Plan**
- Die KI wählt Lebensmittel aus der Liste plus Grammzahl und stellt daraus Mahlzeiten und Rezepte zusammen.
- **Der Code rechnet die Nährwerte selbst nach.** Weicht ein Tag mehr als ca. 5 % von den Zielen ab, wird der Plan abgelehnt und die KI bekommt einen Korrekturversuch, wie beim Training.
- Auch abgelehnt werden: Abneigungen, verbotene Methoden und Begriffe (bestehende Liste), unbekannte Lebensmittel.
- Umfang: ein Wochenplan (7 Tage) für die aktuelle Diätwoche, angepasst an die Trainingstage. Für die folgenden Wochen passt der Code die Mengen an das neue Kalorienziel an, ohne neuen KI-Aufruf.

**5.4 Einkaufszettel** (wenn gewünscht)
- Der Code zählt die Mengen der Woche zusammen, sortiert nach Abteilung (Obst und Gemüse, Kühlregal …), mit Abhaken. Nochmal Allergen-Prüfung.

**5.5 Anzeige und Zusatzfunktionen**
- Neuer Bildschirm „Ernährungsplan“ mit Tag, Mahlzeiten und Zutaten, Zielen je Tag und Einkaufszettel.
- Eigener Knopf „Ernährungsplan anpassen“: ändert nur den Ernährungsplan. Auswahl (andere Gerichte, weniger Kochaufwand, günstiger, Vorlieben/Allergien geändert, andere Anzahl Mahlzeiten – `NUTRITION_FEEDBACK` in `src/lib/training/feedback.ts`) plus kurzer Freitext. Die KI bekommt den bisherigen Plan und ändert gezielt; der Code prüft wieder alles.
- Nach Änderung der Ernährungsdaten unter „Meine Daten bearbeiten“: Angebot „Nur den Ernährungsplan neu erstellen“.
- Ohne Kampfdatum: Plan zum Gewicht halten.

**5.6 Prüfen**
- Tests mit den Testpersonen (Allergien, vegan, halal, Jugendliche).
- Danach den Ernährungs-Prüfer-Agenten drüberschauen lassen.
- Echte KI-Pläne nur aus Oles Freikontingent (Stand 21.12.: 23 frei).

## Entscheidungen von Ole (21.12.2026)

1. Lebensmittel-Liste mit festen Nährwerten: ja.
2. Unter 18: Ernährungsplan zum Gewicht halten, Hinweis „Wachstum hat Vorrang“.
3. Nahrungsergänzung: vorerst weglassen.
4. Mahlzeiten pro Tag im Formular wählbar: 4–6. Die Mindestzahl 4 folgt aus der Eiweißverteilung (`schoenfeld2018`, `jaeger2017`, siehe `docs/sources.md` Abschnitt 13).

5. „Keine Resultate“ (Gewicht sinkt nicht wie geplant) läuft **über den Code, nicht über die KI**: Gewicht eintragen → der Code vergleicht mit der geplanten Kurve und passt die Kalorienziele innerhalb der Sicherheitsgrenzen an. Ist die Untergrenze erreicht, keine weitere Senkung, sondern ein Hinweis (z. B. Zielgewicht nicht sicher erreichbar). Danach erstellt die KI nur passende Mahlzeiten. Eigener Baustein „Gewichts-Tagebuch“, gehört zu Schritt 6 (Weightcut).

## Stand

- **5.1 erledigt:** Mahlzeiten-Auswahl im Formular; Ziele je Wochentag (`src/lib/nutrition/day-targets.ts`) mit Vereins- und Zusatztraining; Energieverfügbarkeit ≥ 30 kcal/kg Magermasse wird jetzt pro Tag nach Abzug des Trainingsverbrauchs geprüft (strenger als vorher).
- **5.2 erledigt:** Lebensmittel-Liste mit 165 Lebensmitteln (USDA, heruntergeladen mit Oles OK), Filter für Ernährungsform, Unverträglichkeiten, Abneigungen.
- **5.3 erledigt (Technik, noch ohne Bildschirm):** Server-Schnittstelle `/api/nutrition-plan`. Die KI wählt nur Lebensmittel-IDs und Gramm (`src/lib/nutrition/plan-schema.ts`), der Code rechnet alles nach (`validate-plan.ts`):
  - Mengen eines Tages werden um höchstens ±15 % an das Kalorienziel angeglichen (die KI kann nicht perfekt rechnen). Danach müssen Eiweiß (−10 % bis +25 %), Kohlenhydrate (±15 %) und Fett (−10 % bis +25 %) passen. Die Kalorien liegen dadurch fast genau auf dem Ziel (statt „ca. 5 %“ wie oben geplant: genauer bei kcal, etwas Spielraum bei den Makros).
  - Abgelehnt werden außerdem: unbekannte oder nicht erlaubte Lebensmittel, falsche Mahlzeitenzahl, weniger als 0,2 g/kg Eiweiß in einer Mahlzeit, ein Tag ohne Gemüse, weniger als 20 verschiedene Lebensmittel pro Woche, unplausible Mengen, verbotene Begriffe. 1 Korrekturversuch.
  - Unter 18: immer Ziele zum Gewicht halten.
  - Alle Werte in `NUTRITION_PLAN` (`src/config/safety-config.ts`), App-Standard.
  - Offen für 5.5: Bildschirm, Aufruf vom Handy, Mengen für die folgenden Wochen ohne neuen KI-Aufruf anpassen.
- **5.4 erledigt (Technik, noch ohne Bildschirm):** `src/lib/nutrition/shopping-list.ts`. Mengen der Woche zusammengezählt und aufgerundet (unter 1 kg auf 10 g, darüber auf 50 g; Eier in Stück, Milch und Säfte in ml), sortiert nach Abteilung in Supermarkt-Reihenfolge. Erneute Prüfung gegen die aktuellen Angaben (Ernährungsform, Unverträglichkeiten, Abneigungen): Treffer stehen nicht auf dem Zettel, sondern als Konflikt mit Hinweis „Plan anpassen“. Hinweise: Halal-Kennzeichnung bei Fleisch, Lab bei Käse (halal, vegetarisch, pescetarisch), „Zutatenliste prüfen“ bei verpackten Lebensmitteln, wenn Unverträglichkeiten oder eine besondere Ernährungsform angegeben sind. Abhaken wird gespeichert und gilt nur für denselben Zettel.
- **5.5 erledigt:** Bildschirme `ernaehrungsplan.tsx` (Tage, Mahlzeiten, Ziel vs. Plan, Tipps, Wünsche), `einkaufszettel.tsx` (Abhaken), `ernaehrung-anpassen.tsx` (Gründe aus `src/lib/nutrition/feedback.ts` + Freitext, ändert nur den Ernährungsplan). Knopf in der Übersicht.
  - Veraltet-Erkennung nur für Ernährungs-Angaben (`nutritionPlanKey`): z. B. neue Abneigung → „Ernährungsplan neu erstellen“, Trainingsplan bleibt.
  - Folgewochen: Ändern sich die Tagesziele, passt der Code die Mengen ohne KI an (höchstens ±15 %, `current-week.ts`), sonst Hinweis „neu erstellen“.
  - Vorschau-Seite (ohne Server): Beispielplan vom Code (`example-plan.ts`).
  - Gründe „Vorlieben/Allergien geändert“ und „Andere Anzahl Mahlzeiten“ laufen über „Meine Daten bearbeiten“, nicht über die KI.
- **5.6 Prüfen – erledigt (21.12.2026):** Tests mit allen Testpersonen × 13 Varianten, Prüfbericht `docs/pruefbericht-ernaehrung-5-6.md`, 3 echte KI-Pläne (vegan, halal + Laktose, 16 Jahre). Behoben: Allergien im Freitext, Eiernudeln vegan, Kampfwoche blendet alten Plan aus, Folgewochen neu geprüft, Höchstmengen nach dem Angleichen, Paranüsse ≤ 10 g, Lab/Gelatine-Hinweise. Offene Fachfragen an Ole stehen im Prüfbericht.
- **Entscheidungen Ole zum Prüfbericht (21.12.2026):** Magermasse ohne Messung „ein bisschen“ vorsichtiger (18 %/26 % Körperfett als Obergrenze für die Untergrenzen); fester B12-Hinweis bei vegan; Calcium und Eisen vom Code prüfen (nachbessern lassen, sonst Hinweis).
- **Schritt 5 ist damit fertig.** Weiter mit dem Paket „Zeitfenster fürs Training“, danach Schritt 6.
