# Maximal sicherer Gewichtsverlust – so rechnet die App

Stand 21.12.2026 (Cut-Grenzen verschärft). Code: `src/lib/calc/weight-limit.ts`, Grenzwerte: `src/config/weight-loss-config.ts`, Einbau in die Übersicht: `src/lib/calc/plan-basis.ts`. **Noch nicht von einer Fachperson geprüft.**

## Grundsatz

Das Limit wird **im Code** berechnet (immer gleiches Ergebnis für gleiche Eingaben). Eine KI darf es nie selbst festlegen. Plant eine KI später Ernährung oder Weightcut (Schritt 5/6), wird ihre Antwort mit `checkPlannedLoss()` gegen das Limit und gegen verbotene Methoden geprüft.

## Eingaben

Geschlecht, Alter, Größe, aktuelles Gewicht (gut hydriert, morgens), Körperfett (optional), Tage bis zum Wiegen, Stunden zwischen Wiegen und Kampf, Zielgewicht, Trainingseinheiten.

Ohne gemessenes Körperfett: Schätzung nach Deurenberg (1991) – überschätzt Körperfett bei muskulösen Athleten, darum dann höchstens **1,0 %** statt 1,5 % pro Woche.

## Modell

**Gesamt = chronisch (Diät, Wochen vor der Kampfwoche) + akut (Kampfwoche).** Jeweils „empfohlen“ und „maximal“ (= Grenze nach Studienlage, nur mit Betreuung, mit Warnhinweis).

### Chronisch (Woche für Woche simuliert)

- Wochen = ⌊(Tage bis Wiegen − 7) / 7⌋
- empfohlen 0,7 % des Gewichts pro Woche (Garthe 2011)
- maximal = kleinster Wert aus: 1,5 % (bzw. 1,0 % geschätzt), Fettverlust-Grenze nach Alpert 2005 (69 kcal/kg Fett/Tag), Abstand zum Mindestgewicht, Energie-Untergrenzen
- Mindestgewicht = Magermasse ÷ (1 − Mindest-Körperfett); Mindest-Körperfett 5 % (Männer) / 12 % (Frauen)
- Energie-Untergrenzen: Zufuhr nie unter Grundumsatz (Mifflin-St-Jeor oder Cunningham, der höhere) und Energieverfügbarkeit ≥ 30 kcal/kg Magermasse (IOC REDs 2023)

### Akut (in % vom Gewicht zu Beginn der Kampfwoche)

| Stunden Wiegen → Kampf | freiwillig bis | empfohlen bis (ohne Wasserverlust) | maximal | davon Wasser max. |
|---|---|---|---|---|
| unter 4 | 0 % | 0,6 % | 1,5 % | 1 % |
| 4 bis unter 12 | 1,5 % | 1,5 % | 3,5 % | 2 % |
| 12 bis unter 24 | 1,5 % | 1,5 % | 4,5 % | 3 % |
| ab 24 | 1,5 % | 2,4 % | 5,4 % | 3 % |

Kohlenhydrat-Stufen seit 22.12.2026 etwas vorsichtiger gerechnet (0,9 und 1,8 statt 1 und 2 %, Entscheidung Ole). Dadurch sanken „freiwillig“, „empfohlen“ und der Höchstwert ab 24 h leicht.

Maximal- und Wassergrenzen: Entscheidung Ole, 21.12.2026 (vorher 3/5/8/8 % und 2/3/4/4 %). „Empfohlen“ und „freiwillig“ mussten mitgeändert werden, weil die alten Werte zum Teil über den neuen Höchstwerten lagen: Sie enthalten jetzt nur Bausteine ohne Wasserverlust (noch von Ole zu bestätigen).

**Wer darf wie viel** (Entscheidung Ole, 21.12.2026): Anfänger nur bis „empfohlen“, mit Betreuung und mit Hinweis samt Begründung. Erfahrene Wiedereinsteiger bekommen einen regulären Cut bis „maximal“; ihre Diät bleibt im empfohlenen Tempo. Ohne ärztliche Freigabe nach Verletzung oder Krankheit gilt weiter der kleine Cut (Vorsicht im Code, nicht ausdrücklich von Ole entschieden).

**Stufen** (`src/lib/calc/cut-stages.ts`), mildeste zuerst: 1 ballaststoffarm 0,6 % · 2 Kohlenhydrate 2–3 g/kg 0,9 % (ab 4 h) · 3 unter 50 g/Tag 1,8 % statt 0,9 % (ab 24 h) · 4 weniger trinken bis 1 % (App-Standard) · 5 leichtes Schwitzen, Rest bis zur Wassergrenze. Bei unter 4 bzw. 3 Tagen bis zum Wiegen zählen Darm und Kohlenhydrate nur anteilig.

Weniger als 7 Tage bis zum Wiegen: zusätzlich Grenze nach verbleibender Zeit (24 h → 4,4 %, 48 h → 5,7 %, ab 72 h → 6,7 %, dazwischen linear).

## Entscheidungen von Ole (20.12.2026)

- **Unter 18: keine Abnehm- und Weightcut-Pläne.** Der Trainingsplan bleibt für Jugendliche möglich. Unter 14 zusätzlich Hinweis an Eltern und Trainer.
- **Nur die neuen Kalorien-Untergrenzen** (Grundumsatz + Energieverfügbarkeit); die alten festen 1800/1500 kcal entfallen.
- **Alltagsverbrauch Faktor 1,4** statt 1,3 (mehr Diät pro Woche möglich, ca. 0,4 statt 0,25 kg bei 75 kg).
- **BMI 18,5 bleibt zusätzlich** als Untergrenze fürs Zielgewicht; die strengere Grenze gilt.

## Plan innerhalb des Limits

So wenig akuter Cut wie nötig: erst „empfohlen“, dann „maximal“. Über „maximal“ entsteht nie ein Plan – stattdessen Vorschlag für mehr Vorlauf (Wochen) oder eine höhere Gewichtsklasse. Muss es mehr als „empfohlen“ sein, wird zuerst die Diät ausgeschöpft und erst danach Wasser. Freiwilliger Cut (Ziel wäre ohne erreichbar): nur Stufe 1–2.

## Offene Punkte für die Fachperson

- **Alltagsverbrauch:** Die App schätzt den Verbrauch außerhalb des Trainings als Grundumsatz × 1,4 (Ole, 20.12.2026; vorher 1,3). Mit 1,3 erlaubte die Energie-Untergrenze (30 kcal/kg Magermasse) oft nur ca. 0,25 kg Diät pro Woche, mit 1,4 ca. 0,4 kg. Passt der Faktor für Kämpfer?
- Geschätztes Körperfett erlaubt bei der Energie-Grenze teils **mehr** Abnahme als ein gemessener niedriger Wert (weniger Magermasse → niedrigere Untergrenze).
- Wirkung der einzelnen Stufen, vor allem „weniger trinken“ (1 % ist eine vorsichtige Schätzung).

## Quellen

Ricci et al. 2025 (ISSN Position Stand, JISSN 22:2467909); Reale 2018 (GSSI SSE #183); Reale et al. 2017 (IJSPP); Reale et al. 2018 (Water loading, IJSNEM); Burke et al. 2021 (ACSM Expert Consensus); Garthe et al. 2011 (IJSNEM); Helms et al. 2014 (JISSN); Alpert 2005 (J Theor Biol); IOC REDs Konsens 2023 (BJSM); NCAA/NFHS Weight Management; AAP; Foo et al. 2022 (Ballaststoffe). Weitere Quellen: docs/sources.md, Abschnitt 14.
