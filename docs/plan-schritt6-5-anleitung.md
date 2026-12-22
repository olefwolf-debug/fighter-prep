# Plan Schritt 6.5: Anleitung, Bildschirme, Sauna und heißes Bad

Stand 22.12.2026, PC-Chat. **Gebaut am 22.12.2026 mit OK von Ole.** Keine Fachperson hat das geprüft.

## 1. Was Ole entschieden hat (22.12.2026)

Sauna und heißes Bad kommen in den Weightcut. Das ersetzt die Entscheidung Nr. 3 vom 21.12.2026.

- Nur als letzte Stufe, statt des leichten Schwitzens, nicht zusätzlich.
- Die Grenzen für den Wasserverlust bleiben: höchstens 3 %, bei 4 bis unter 12 Stunden bis zum Kampf 2 %, darunter 1 %.
- Nur mit bestätigter Fachperson vor Ort, nie allein.
- Nicht für Anfänger, unter 18 oder bei einem „Ja“ in den Gesundheitsfragen.
- Schwitzanzug und Dampfbad bleiben verboten.

## 2. Was die Studien sagen

| Thema | Ergebnis | Wie sicher |
|---|---|---|
| Heißes Bad, 37,8 °C | 2 × (20 min Bad + 40 min eingewickelt): 2,1 % leichter (`connor2020`, 11 Männer) | klein, nur Männer |
| Heißes Bad, bis etwa 39–39,5 °C | gleicher Ablauf: 2,0 % (`connor2020`, 8 Männer). Bei 6 Männern aus beiden Studien 2,6 statt 2,1 %, Unterschied nicht gesichert | klein |
| Heißes Bad, 40,3 °C | gleicher Ablauf: 2,7 % (`connor2022`, 13 Männer). Puls im Schnitt bis 128, Blutplasma 14 % weniger | klein |
| Salz im Bad | bringt nichts extra | in allen 3 Studien gleich |
| Trockene Sauna, etwa 90 °C | 2 × 10 min mit 5 min Pause: 0,5–0,9 % (`ricci2025`, 674 junge Erwachsene) | mittel |
| Sauna 80 und 120 °C, 20 min | 80 °C wurde vertragen, bei 120 °C wurden einige Frauen ohnmächtig (`podstawski2024`, 22 Frauen) | klein |
| Dampfbad | weniger Verlust, aber heißerer Körper | ISSN rät eher ab |
| Todesfälle in der Sauna | 77 in Schweden: fast alle in der Sauna Gefundenen waren allein, bei 71 % der Getesteten war Alkohol im Blut (`rodhe2008`) | Fallsammlung |

**Was das für uns heißt**
- **Die Studien-Teilnehmer waren erfahren.** In einer Bad-Studie hatte jeder schon mindestens 10-mal Gewicht gemacht. Für den ersten Cut gibt es keine Belege.
- **Der Verlust im Bad schließt 2 × 40 Minuten Einwickeln ein.** Ohne Einwickeln ist er kleiner. Wie viel kleiner, wurde nicht gemessen.
- **Sichere Grenzen sind nicht erforscht.** Das schreiben die Autoren selbst. Unsere Werte sind deshalb App-Standard und vorsichtiger als die Studien.
- **Die ISSN-Leitlinie ist nicht eindeutig:** Sie nennt Sauna und Bad „mit passender Betreuung“ wirksam. An anderer Stelle zählt sie Saunen zu den Methoden, die sie nicht empfiehlt.
- **Körpertemperatur:** Die Leitlinie nennt 40 °C im Körperinneren als Gefahr. Stirn- und Ohrthermometer messen das nicht zuverlässig. Darum sagt die App nie „Temperatur ist ok, mach weiter“.

## 3. Werte für die App (ab 12 Stunden; bei 5 bis unter 12 weniger, siehe Abschnitt 5)

| | Trockene Sauna | Heißes Bad |
|---|---|---|
| Temperatur | höchstens 80 °C | 37–38 °C, mit Thermometer gemessen, nie heißer nachfüllen |
| Pro Durchgang | höchstens 10 Minuten | höchstens 15 Minuten |
| Pause danach | mindestens 10 Minuten, raus aus der Wärme | mindestens 20 Minuten, raus aus der Wärme |
| Durchgänge | höchstens 3 | höchstens 2 |
| Einwickeln | nein | nein, nur abtrocknen und bequeme Kleidung |

**Für beides gilt**
- Nur eins von beiden, und nur am letzten Tag vor dem Wiegen.
- Nicht nach hartem Training und nicht direkt vor dem Schlafen.
- Die Trinkmenge für den Tag bleibt (15–20 ml/kg). Kleine Schlucke in den Pausen sind richtig.
- Nach jedem Durchgang abtrocknen und wiegen.
- **Aufhören**, sobald das Gewicht stimmt, die erlaubte Menge weg ist oder die Durchgänge verbraucht sind. Fehlt dann noch etwas, ist der Cut vorbei.
- Kein Alkohol am selben Tag und am Tag davor. Tür nicht abschließen. Langsam aufstehen, die Fachperson hilft aus der Wanne.
- Die Fachperson bleibt die ganze Zeit im Raum oder direkt an der Tür und hat ein Telefon dabei.

**Was als Fachperson zählt:** jemand mit medizinischer Ausbildung oder eine Ernährungsfachkraft, die Weightcuts betreut. Ein Trainingspartner allein reicht nicht.

**Die App erlaubt Hitze nur, wenn alles stimmt**
1. Mindestens 18, kein Anfänger, alle Gesundheitsfragen „nichts davon“.
2. Der Code hat wirklich Schwitzen eingeplant (Stufe 5).
3. Fachperson vor Ort ist bestätigt.
4. Am selben Tag bestätigt: gesund, kein Alkohol, kein Schwindel, schon einmal Gewicht gemacht.
5. Das Tagebuch-Gewicht von heute liegt im Plan (sonst „Cut abbrechen“, wie jetzt).

Fehlt etwas davon, zeigt die App keinen Ablauf, sondern den Grund und den Rat: mit dem Trainer über eine höhere Klasse sprechen.

## 4. Was gebaut wird

### 6.5a: Anleitung (neue Seite „Weightcut-Anleitung“)
- Fester Text aus dem Code, nie von der KI. Grundlage ist der Entwurf in `docs/plan-schritt6-weightcut.md`, Abschnitt 5, dazu Sauna und Bad mit den Gefahren.
- Nur ab 18 sichtbar. Erreichbar über Übersicht und Kampfwoche.
- Stopp-Zeichen und Notruf 112 stehen oben und noch einmal beim Schwitzen.

### 6.5b: Sauna oder Bad am letzten Tag
- Bestätigungen aus Abschnitt 3, dann Auswahl Sauna oder Bad.
- **Runden-Zettel:** Nach jedem Durchgang trägt man das Gewicht ein. Der Code sagt „Pause, dann noch ein Durchgang“ oder „Fertig, aufhören“.
- Großer Knopf „Mir geht es nicht gut“: zeigt sofort, was zu tun ist (raus, kühlen, trinken, wann 112), und beendet den Cut. Er lässt sich an diesem Tag nicht zurücknehmen.
- Kein Countdown, der zum Durchhalten anspornt.

### 6.5c: Aufräumen und Tests
- Alte Sätze ändern, die Sauna und Bad ausschließen (`src/lib/nutrition/fight-week.ts`).
- Die KI darf weiter nichts zu Sauna oder Schwitzen schreiben (Sperrliste bleibt).
- Tests für alle Personen in `CUT_PERSONAS`: Anfänger, Jugendliche und Personen ohne Stufe 5 sehen nie einen Ablauf. Die Grenzen werden nie überschritten.

### So ist es umgesetzt
- Regeln und Rechnung: `src/lib/nutrition/heat.ts`, Werte `WEIGHT_LOSS.heat`, Texte `src/lib/nutrition/cut-guide.ts`, Seiten `src/app/weightcut.tsx` und `src/app/sauna-bad.tsx`.
- Freigegeben wird nur die geplante Schwitzmenge (`sweatPercent`, gleiche Zahl wie im Ernährungsplan). Die Wassergrenze bleibt zusätzlich die harte Obergrenze.
- Vorzeitig Schluss ist auch, wenn ein weiterer Durchgang wie der letzte über die Wassergrenze ginge.
- „Mir geht es nicht gut“ gilt für den ganzen Kampf, nicht nur für den Tag. Zurücknehmen geht in der App nicht.

Danach folgt 6.6: Prüfung mit Testpersonen und dem Ernährungs-Prüfer.

## 5. Entscheidung von Ole (22.12.2026): ab wie vielen Stunden?

Vorgeschlagen waren 12 Stunden (`ceylan2022`: nach 5 % Cut in 48 Stunden waren Judoka nach 15 Stunden noch nicht wieder aufgefüllt). **Ole: ab 5 Stunden, aber weniger als ab 12 Stunden.** Umgesetzt so:

| Wiegen → Kampf | Sauna | Heißes Bad | Wasserverlust insgesamt |
|---|---|---|---|
| ab 12 Std. | höchstens 3 Durchgänge | höchstens 2 | höchstens 3 % |
| 5 bis unter 12 Std. | höchstens 2 Durchgänge | höchstens 1 | höchstens 2 % |
| unter 5 Std. | nein | nein | wie bisher (4 Std.: 2 %, darunter 1 %) |

## 6. Was offen bleibt

- Vor einer Veröffentlichung muss eine echte Fachperson (Sportmedizin) diesen Teil prüfen.
- Für Frauen gibt es zum heißen Bad beim Weightcut keine der drei Studien. Die App sagt das offen.
- Unsere Werte sind milder als in den Studien. Der Verlust kann deshalb kleiner sein als geplant. Dann gilt: aufhören, nicht verlängern.
