# Prüfbericht Kampfwoche (Schritt 6.3), 21.12.2026

Geprüft: zwei echte KI-Pläne (`docs/eval/ernaehrungsplan-2026-12-21-kampfwoche-mann.md` und `-frau.md`), vom PC-Chat und unabhängig vom Agenten `ernaehrungs-pruefer`. Kein Ersatz für eine Fachperson.

## Urteil

| | Mann 78,5 → 75 kg, Wiegen 24 h vorher | Frau 60 → 58,5 kg, vegetarisch, Wiegen 12 h vorher |
|---|---|---|
| Wirkung | unsicher, ohne Schwitzen unwahrscheinlich | knapp |
| Sicherheit | Essen in Ordnung, Wasserteil war nicht genug abgesichert | Essen gut, Wiegetag war unklar |
| Grenzen | eingehalten | eingehalten |
| Alltag | machbar, aber fettig | machbar, aber sehr viel Ei |

Geschätztes Gewicht ohne Schwitzen (günstig / mittel / ungünstig): Mann 74,8 / 76,25 / 77,5 kg, Frau 58,0 / 58,8 / 59,7 kg. Von Hand nachgerechnet wurden vier Tage (zwei je Plan), alle stimmen.

## Befunde und was daraus wurde

| Nr. | Befund | Stand |
|---|---|---|
| 1 | Wiegetag konnte bei z. B. 12 oder 36 Std. um einen Tag falsch sein | behoben: Formular fragt nach dem Tag, ohne ihn kein Kampfwochen-Plan |
| 2 | Keine Anleitung am Wiegetag | kurzer fester Text; der richtige Plan kommt mit 6.4 |
| 3 | Schwitzen eingerechnet, aber nicht erklärt | Menge in kg, Verbote und „nur mit Fachperson“ stehen da; Anleitung kommt mit 6.5 |
| 4 | Keine Gewichtskontrolle während der Woche | behoben: in den letzten 3 Tagen meldet die App „Weightcut abbrechen“ (`zu-schwer`) |
| 5 | Wirkung weniger Kohlenhydrate zu optimistisch (2 % / 1 %) | entschieden (Ole, 22.12.2026): nur etwas vorsichtiger, 1,8 % / 0,9 %. Das liegt weiter über dem Vorschlag des Prüfers (1,3–1,5 % / 0,5–0,7 %); die Spanne in der App und die Abbruch-Meldung fangen einen Teil davon auf |
| 6 | Unsicherheit nicht gezeigt | behoben: Spanne in kg, „nicht garantiert“ |
| 7 | Hinweis auf lockeres Training nur oben | behoben: steht auf jeder betroffenen Tageskarte. Der Trainingsplan selbst wird nicht angeglichen (offen) |
| 8 | Gesundheitsfragen und Warnzeichen unvollständig | ergänzt, zweite Person muss bestätigt werden, Hinweis am letzten Tag |
| 9 | Falscher Rat bei Zittern nach dem Zucker-Snack | behoben |
| 10 | Hinweis zur Periode fehlte | behoben |
| 11 | Zu viele Ballaststoffe vor dem Cut und vor dem Training | Vorgabe an die KI (höchstens etwa 35 g am Tag bzw. 6 g vor dem Training), keine harte Prüfung |
| 12 | Griechischer Joghurt in Deutschland oft anders | Name mit „5 % Fett, mindestens 8 g Eiweiß“ |
| 13 | Viel Eiweiß am Tag mit wenig Trinken (2,5 g/kg) | offen, klein |
| 14, 15 | Sehr viel Ei, Öl ungleich verteilt, Küchenhygiene | Vorgabe an die KI |
| 16 | Trinkangabe unklar | behoben |
| 17 | Zucker-Snack auch vor lockeren langen Einheiten | behoben: ab 75 Min. nur bei Intensität ab 5 |

## Schneller Zucker vor dem Training
20–35 g, 15–30 Minuten vor harten oder langen Einheiten, zählt zu den Tageszielen (`NUTRITION_PLAN.quickCarbs`). Beleg: `jeukendrup2010`, vor allem Ausdauer; Menge und Auslöser sind App-Standard. Nicht an Tagen mit gesenkten Kohlenhydraten.

## Fragen für eine Fachperson
1. Wie viel bringen 3 Tage mit sehr wenig Kohlenhydraten bei nur lockerem Training?
2. Ist ein Cut mit Wasserverlust bei 12 h Erholung vertretbar, besonders bei Frauen?
3. Soll die App Schwitzen überhaupt einplanen?
4. Sind die Gesundheitsfragen vollständig?

## Nachtest mit den neuen Vorgaben
Ein weiterer echter Plan für den Mann (`docs/eval/ernaehrungsplan-2026-12-21-kampfwoche-mann-nach-pruefung.md`): besteht die Prüfung im Code. Ballaststoffe vor dem Cut 31–35 statt 47–60 g am Tag, höchstens 220 g Ei am Tag, höchstens 25 g Öl pro Zutat. Der Prüfer-Agent hat diesen Plan nicht noch einmal geprüft. Limit: 9 von 25.
