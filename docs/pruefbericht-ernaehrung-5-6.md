# Prüfbericht Ernährung – Schritt 5.6 (21.12.2026)

Geprüft vom Projekt-Agenten `ernaehrungs-pruefer`, Stand Schritt 5.5. Der Agent ändert keinen Code. Die Spalte „Stand“ zeigt, was danach im Code passiert ist.
Ergänzt um Tests mit allen Testpersonen und 3 echte KI-Pläne (siehe unten).

## Zusammenfassung des Prüfers

Der Grundaufbau ist fachlich solide. Der Code rechnet die Ziele selbst und rechnet die KI-Pläne nach, prüft die Energieverfügbarkeit pro Tag, plant für unter 18 nur Gewicht halten und ohne Kampfdatum nur Erhaltung. Die Ziele des Beispielprofils `mma-profi-8w` hat der Prüfer auf die kcal genau nachgerechnet. Der echte Beispielplan ist plausibel und alltagstauglich.

## Fehler und was daraus wurde

| Nr. | Schwere | Befund | Stand |
|---|---|---|---|
| F1 | hoch | Allergien im Freitext oft nicht erkannt: „Erdnuss“, „Haselnuss“, „Nussallergie“, „Laktoseintoleranz“, „Zöliakie“, „Schalentiere“, „Eier“ (`src/data/foods/index.ts`) | **Behoben:** Umlaute werden angeglichen, Stichwortliste je Allergen, „Ei“ nur als eigenes Wort. Tests für alle genannten Schreibweisen. |
| F2 | hoch | Eiernudeln galten als pflanzlich, also auch für Veganer erlaubt | **Behoben:** Herkunft jetzt „ei“. Zusätzlich gilt: vegan nie mit Ei, Milch, Fisch oder Meeresfrüchten, vegetarisch nie mit Fisch oder Meeresfrüchten. |
| F3 | hoch | Magermasse aus BMI geschätzt (Deurenberg): Bei muskulösen Kämpfern zu niedrig, die Untergrenze für die Energieverfügbarkeit (30 kcal/kg Magermasse) wird dadurch zu locker. Im Beispiel liegt sie mit realistischer Magermasse eher bei 28. | **Umgesetzt (Ole: „ja, ein bisschen“):** Ohne gemessenes Körperfett rechnen die Untergrenzen mit mindestens Gewicht × 0,82 (Männer) bzw. × 0,74 (Frauen) Magermasse (`WEIGHT_LOSS.cautiousBodyFatForFloors`). Der Prüfer hatte 15 %/22 % vorgeschlagen. Folge: Im Beispiel (80 kg, 8 Wochen) sind jetzt höchstens 2,7 kg sicher statt 2,9 kg. Frage 2 bleibt offen. |
| F4 | hoch | Vegan ohne Hinweis auf Vitamin B12 (Nahrungsergänzung ist ausgeschlossen) | **Umgesetzt (Ole: ja):** fester Hinweis vom Code auf der Plan-Seite, B12 mit Ärztin/Arzt oder Ernährungsfachkraft abzuklären (`src/lib/nutrition/diet-hints.ts`). |
| F5 | mittel | In der Kampfwoche oder wenn kein Plan mehr möglich ist, wurde der alte Diätplan weiter angezeigt | **Behoben:** Ab Beginn der Kampfwoche erscheint der Hinweis „Kampfwoche“. Ohne gültige Ziele werden alter Plan, Einkaufszettel und „Anpassen“ ausgeblendet. |
| F6 | mittel | In Folgewochen werden die Mengen ohne KI angeglichen und danach nicht neu geprüft. Das Eiweiß kann dabei bis 23 % unter das Ziel fallen. | **Behoben:** Nach dem Angleichen prüft der Code wieder Eiweiß pro Mahlzeit, Makros und Höchstmengen. Bei einem Verstoß heißt es „neu erstellen“. |
| F7 | mittel | „Kohlenhydrate“ aus USDA enthalten Ballaststoffe | **Offen – Frage an Ole (6)** |
| F8 | mittel | Die Untergrenze von 3 g/kg Kohlenhydraten an Trainingstagen ist nur eine Warnung, weil Fett auf mindestens 25 % festgelegt ist | **Offen – Frage an Ole (5)**, das wäre eine Lockerung beim Fett |
| F9 | mittel | Trainingsverbrauch (MET-Formel) wahrscheinlich zu hoch, weil Pausen und Technik nicht berücksichtigt sind | **Offen – Frage an Ole (6)** |
| F10 | mittel | Tage, die wegen der Energieverfügbarkeit angehoben werden, fließen nicht in die Gewichtskurve ein | **Behoben im Gewichts-Tagebuch** (Schritt 6.1): Die Vergleichskurve rechnet angehobene Tage ein, ein Hinweis nennt das realistische Endgewicht. Die Kurve in der Übersicht zeigt weiter den reinen Plan. |
| F11 | mittel | Calcium und Eisen werden nicht geprüft. Der echte Halal-Plan ohne Laktose hat nur etwa 880 mg Calcium pro Tag. | **Umgesetzt (Ole: ja):** Die KI bekommt Calcium- und Eisenwerte jedes Lebensmittels und die Ziele (EFSA). Der Code prüft den Wochenschnitt (mindestens 90 % des Ziels). Liegt er darunter, muss die KI nachbessern. Klappt das auch im letzten Versuch nicht, gilt der Plan trotzdem, und die Plan-Seite zeigt einen Hinweis. |
| F12 | mittel | Eiweiß pro kg Körpergewicht ist bei hohem Körperfett zu viel | **Offen – Frage an Ole (8)** |
| F13 | mittel | Die Gemüse-Regel ist schon mit 1 g Knoblauch erfüllt | **Offen – Frage an Ole (9)** |
| F14 | niedrig | Höchstmengen werden vor dem Angleichen geprüft, so werden aus 60 g Öl bis zu 69 g | **Behoben:** Die Mengen werden auch nach dem Angleichen geprüft. |
| F15 | niedrig | Paranüsse: 60 g liegen weit über der Selen-Höchstmenge der EFSA (255 µg) | **Behoben:** Paranüsse höchstens 10 g (etwa 2 Stück). Quelle `efsa2023selen`. |
| F16 | niedrig | Hinweis auf Lab bzw. Gelatine unvollständig | **Behoben:** Hüttenkäse, Frischkäse und Ricotta haben jetzt den Lab-Hinweis. Joghurt und Frischkäse bekommen bei Halal oder vegetarisch den Hinweis „Ohne Gelatine kaufen“. |
| F17 | niedrig | Zutaten, die nur in der Zubereitung stehen (z. B. „in Rapsöl braten“), prüft der Code nicht | Offen (Verbesserung, später) |
| F18 | niedrig | Uhrzeiten des Zusatztrainings fehlen in der Anweisung an die KI | **Erledigt im Paket „Zeitfenster fürs Training“** |
| F19 | niedrig | Teilen durch 0, wenn ein Ziel 0 g ist; der Begriff `dehydr` löst unnötige Korrekturen aus; doppelte Makro-Untergrenzen | Teilen durch 0 **behoben**. Der Rest ist offen: Der Begriff bleibt bewusst gesperrt, die ungenutzten doppelten Untergrenzen sind seit Schritt 6.1 entfernt. |

## Weitere Verbesserungsvorschläge des Prüfers (noch nicht umgesetzt)

- **Ballaststoffe:** mindestens 30 g pro Tag. An harten Tagen und vor dem Training eher wenig, denn 65 g am Sparring-Tag können den Magen belasten.
- **Mahlzeiten um das Training:** Kohlenhydrate vorher und Eiweiß danach vom Code prüfen lassen. Dafür braucht jede Mahlzeit eine feste Markierung „vor“ bzw. „nach dem Training“.
- **Trinken und Natrium:** feste Hinweise vom Code, nur außerhalb der Kampfwoche. Natrium für Schritt 6 vorbereiten.
- **Nährwerte:** stichprobenartig mit deutschen Produkten vergleichen (Brot, Wraps, Granola), weil die USDA-Werte für US-Produkte gelten.
- **Viele Einschränkungen gleichzeitig:** z. B. vegan + Soja + Gluten. Vorher prüfen, ob das Eiweißziel mit den erlaubten Lebensmitteln überhaupt erreichbar ist.
- **„Andere Ernährungsform“:** bekannte Begriffe (koscher, ohne Schwein) auf feste Filter abbilden.
- **Kein Kampfplan möglich:** dann einen Erhaltungsplan anbieten statt gar keinen.
- **Frauen:** Hinweis auf Warnzeichen für Energiemangel (REDs), z. B. ausbleibende Periode, mit Verweis an eine Ärztin oder einen Arzt.
- **Ruhetag gegenüber hartem Tag:** großer Unterschied (1.941 zu 3.153 kcal). Das Defizit eventuell gleichmäßiger verteilen.

## Fragen an Ole

1. ✅ *Ole 21.12.: ja, ein bisschen – umgesetzt.* **Magermasse für die Untergrenzen (F3):** Ohne gemessenes Körperfett vorsichtiger rechnen? Dann wird schneller abgenommen und trotzdem sicher, im Beispiel etwa 130 kcal mehr am Ruhetag. Oder Körperfett als Pflichtangabe beim Abnehmen?
2. **Energieverfügbarkeit bei langen Diäten:** Bei mehr als 4 Wochen über 30 anheben, z. B. auf 35? Für Frauen eventuell grundsätzlich höher? Das sollte eine Fachperson festlegen.
3. ✅ *Ole 21.12.: ja – umgesetzt.* **Vitamin B12 bei veganer Ernährung (F4):** Darf trotz „keine Nahrungsergänzung“ ein fester Hinweis kommen, das mit Ärztin/Arzt abzuklären? Empfehlung: ja.
4. **Mindesteiweiß pro Mahlzeit:** von 0,2 auf 0,25 g/kg anheben (ISSN)? Das ist strenger, die KI muss dann häufiger nachbessern.
5. **Fettanteil (F8):** Darf er von mindestens 25 % auf mindestens 20 % sinken, wenn sonst die Kohlenhydrate an Trainingstagen unter 3 g/kg fallen? Das ist eine Lockerung, deshalb nur mit deinem OK.
6. **Kohlenhydrate ohne Ballaststoffe zählen (F7) und Trainingsverbrauch flacher rechnen (F9):** Beides ändert die Ziele aller Nutzer. Am besten von einer Fachperson festlegen lassen.
7. ✅ *Ole 21.12.: ja – umgesetzt (KI muss nachbessern, sonst Hinweis).* **Calcium und Eisen prüfen (F11):** nur warnen, oder die KI zur Korrektur zwingen?
8. **Eiweiß nach Magermasse statt Körpergewicht (F12)?**
9. **Gemüse-Regel (F13):** z. B. mindestens 200 g Gemüse pro Tag?
10. **Fachliche Gesamtprüfung:** Alle Ernährungswerte sind App-Standard und sollten vor echten Nutzern von einer Sporternährungsfachkraft geprüft werden (`SAFETY.reviewedByExpert` steht auf `false`).

## Tests mit Testpersonen (neu)

`src/lib/nutrition/__tests__/personas-nutrition.test.ts` prüft alle 14 Testpersonen mit je 13 Varianten: alles, vegan, vegetarisch, pescetarisch, halal, Laktose, Nüsse, Gluten, vegan + Soja + Gluten, Abneigungen, 5 Mahlzeiten, 6 Mahlzeiten, ohne Kampfdatum.

- Ziele sind stimmig: Makros ergeben die kcal, Eiweiß mindestens 1,6 g/kg, Fett mindestens 20 %.
- Unter 18 immer „Gewicht halten“.
- Es gibt genug erlaubte Lebensmittel.
- Beispielplan und Einkaufszettel enthalten nie verbotene Lebensmittel.

**Dabei gefundener Fehler:** Der Vorschau-Beispielplan nahm bei vegan + Soja ein verbotenes Lebensmittel, weil keine seiner bevorzugten Eiweißquellen erlaubt war. Behoben, der Plan nimmt jetzt immer etwas Erlaubtes.

## Echte KI-Pläne (3 aus dem Freikontingent, jetzt 5 von 25 verbraucht)

| Plan | Ergebnis |
|---|---|
| `docs/eval/ernaehrungsplan-2026-12-21-bjj-athletin-2x-vegan-5-mahlzeiten.md`: Frau, 58 kg, vegan, 5 Mahlzeiten | Alle Tage innerhalb von 2 % der kcal, Eiweiß 108–115 g (Ziel 104), Calcium 1.350–2.800 mg, Eisen 24–28 mg. Keine tierischen Produkte. |
| `docs/eval/ernaehrungsplan-2026-12-21-kickboxen-wettkampf-10w-halal-laktose.md`: Mann, 73 kg, halal, ohne Laktose | kcal innerhalb von 1–2 %, keine Milchprodukte, kein Schwein. **Calcium nur 550–1.130 mg** (siehe F11). |
| `docs/eval/ernaehrungsplan-2026-12-21-ringen-jugend-16.md`: 16 Jahre, 60 kg | Gewicht halten (kein Defizit), kcal innerhalb von 1–2 %, Calcium 900–1.350 mg (Ziel unter 18: 1.150 mg, an einigen Tagen darunter). |

## Quellen (Auswahl des Prüfers)

- Ricci AA et al. (2025): ISSN position stand, MMA and combat sports. J Int Soc Sports Nutr 22:2467909. doi:10.1080/15502783.2025.2467909
- Mountjoy M et al. (2023): IOC consensus statement on REDs. Br J Sports Med 57:1073–1097. doi:10.1136/bjsports-2023-106994
- Burke LM et al. (2021): ACSM Expert Consensus Statement on Weight Loss in Weight-Category Sports. Curr Sports Med Rep 20(4):199–217. doi:10.1249/JSR.0000000000000831
- Thomas DT, Erdman KA, Burke LM (2016): ACSM Joint Position Statement. Nutrition and Athletic Performance. Med Sci Sports Exerc 48(3):543–568. doi:10.1249/MSS.0000000000000852
- Jäger R et al. (2017): ISSN Position Stand: protein and exercise. doi:10.1186/s12970-017-0177-8
- Kerksick CM et al. (2017): ISSN position stand: nutrient timing. doi:10.1186/s12970-017-0189-4
- Helms ER et al. (2014): Natural bodybuilding contest preparation. doi:10.1186/1550-2783-11-20
- Melina V et al. (2016): Position of the Academy of Nutrition and Dietetics: Vegetarian Diets. doi:10.1016/j.jand.2016.09.025
- EFSA NDA Panel (2023): Tolerable upper intake level for selenium. EFSA Journal 21(1):e07704. doi:10.2903/j.efsa.2023.7704
- EFSA NDA Panel (2015): Dietary Reference Values for calcium. doi:10.2903/j.efsa.2015.4101; for iron. doi:10.2903/j.efsa.2015.4254
- Herrmann SD et al. (2024): 2024 Adult Compendium of Physical Activities. doi:10.1016/j.jshs.2023.10.010
- Deurenberg P et al. (1991): BMI as a measure of body fatness. Br J Nutr 65(2):105–114. doi:10.1079/BJN19910073
- Verordnung (EU) 1169/2011, Anhang II (14 Hauptallergene)

## Nachtest Calcium/Eisen mit der echten KI (21.12.2026)

Gleiche Person wie oben (Kickboxen, halal, ohne Laktose), jetzt mit Calcium- und Eisenprüfung. Bericht: `docs/eval/ernaehrungsplan-2026-12-21-kickboxen-wettkampf-10w-halal-laktose-mit-calciumpruefung.md`.

| | Calcium (Wochenschnitt) | Eisen (Wochenschnitt) |
|---|---|---|
| vorher | etwa 880 mg | etwa 23 mg |
| jetzt | etwa 1.270 mg (Ziel 950) | etwa 23 mg (Ziel 11) |

Kalorien weiter auf etwa 1–2 % genau. Hinweis: Die Tage sind ungleich (734 bis 2.134 mg). Die hohen Tage kommen vor allem von Tofu. Die Nährwerte stammen von USDA-Tofu „mit Calciumsulfat“; Tofu mit Nigari hat deutlich weniger Calcium. Die Tageshöchstmenge der EFSA (2.500 mg) wird nicht erreicht.
