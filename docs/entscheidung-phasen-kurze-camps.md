# Entscheidung: Phasen bei kurzfristigen Kämpfen

Stand: 21.12.2026. **Von Ole freigegeben und umgesetzt** (`phaseSplit` in `src/lib/training/phases.ts`, Werte in `TRAINING` in `src/config/training-config.ts`).

## So rechnet die App heute (rückwärts vom Kampftag)

| Zeit bis zum Kampf | Phasen |
|---|---|
| 1 Woche | Kampfwoche |
| 2 Wochen | Taper › Kampfwoche |
| 3 Wochen | Peak (1) › Taper › Kampfwoche |
| 4 Wochen | Peak (2) › Taper › Kampfwoche |
| 5 Wochen | Spezifik (1) › Peak (2) › Taper › Kampfwoche |
| 8 Wochen | Spezifik (4) › Peak (2) › Taper › Kampfwoche |
| 9 Wochen | Aufbau (1) › Spezifik (4) › Peak (2) › Taper › Kampfwoche |
| 12 Wochen | Aufbau (4) › Spezifik (4) › Peak (2) › Taper › Kampfwoche |

Der Aufbau fällt also schon heute bei 8 Wochen oder weniger weg. Das Problem liegt woanders.

## Was die Studien sagen

1. **Ein Taper wirkt, weil vorher viel und hart trainiert wurde.** Die Meta-Analyse zum Taper (Bosquet 2007) beruht auf Sportlern nach langen Trainingsphasen. Bei Rugby-Spielern brachte ein Taper vor allem denen etwas, die vorher richtig ermüdet waren (Vachon et al. 2021, [10.1123/ijspp.2020-0639](https://doi.org/10.1123/ijspp.2020-0639)). Fachleute nennen „wie wirkt das Training davor auf den Taper“ ausdrücklich als Lücke in der Forschung (Pyne, Mujika, Reilly 2009, [10.1080/02640410802509136](https://doi.org/10.1080/02640410802509136)).
2. **Wochenlang weniger zu trainieren kostet Form.** Nach 2–4 Wochen mit wenig Training ist ein Großteil des Zugewinns wieder weg (systematisches Review, Sousa et al. 2019, Int J Sports Med). Schon 5 Tage Pause verschlechtern wiederholte Sprints (Saldanha et al. 2026, BMC Sports Sci Med Rehabil).
3. **Kraft- und Ausdauer-Grundlagen brauchen Wochen**, bis sie sich auszahlen. Schnelligkeit und anaerobe Form gehen dagegen schnell verloren, müssen also nah am Kampf trainiert werden (Issurin 2008, Review zur Blockperiodisierung). Ein Aufbau von 1–2 Wochen bringt deshalb kaum etwas.
4. **Im Kampfsport sind kurze Vorbereitungen normal.** Der Veranstalter legt fest, wie viel Zeit bleibt (Kirk 2022, Befragung von MMA-Trainern). In der Praxis gibt es oft nur eine Woche Taper (Kirk et al. 2021, PLoS ONE).

## Was daraus folgt

- Bei **2–4 Wochen** besteht der Plan heute zur Hälfte oder mehr aus Taper, und es gibt keine Spezifik. Wer 3 Wochen Zeit hat, trainiert 2 davon reduziert. Das passt nicht zur Studienlage (Punkt 1 und 2).
- Bei **5 und 9 Wochen** entstehen Einzel-Wochen (1 Woche Spezifik bzw. 1 Woche Aufbau). Das ist zu kurz für eine eigene Phase (Punkt 3).

## Umgesetzt (Oles OK am 21.12.2026)

1. **Kurzes Camp, 4 Wochen oder weniger: nur 1 Woche Taper.** Also nur die Kampfwoche, ohne die „Taper“-Woche davor. Beispiel 3 Wochen: Spezifik › Peak › Kampfwoche.
2. **Keine Phase kürzer als 2 Wochen** (außer Peak und Taper). Eine einzelne Aufbau- oder Spezifik-Woche wird der Nachbarphase zugeschlagen.
3. **Ab 5 Wochen bleibt alles wie heute** (2 Wochen Taper, wie von Ole am 21.12. entschieden).

Die Sicherheitsgrenzen ändern sich dadurch nicht. Nur in kurzen Camps fällt die reduzierte Taper-Woche weg, dort gelten dann die Grenzen von Peak bzw. Spezifik. Die Schwelle „4 Wochen“ ist App-Standard, eine Studie dazu gibt es nicht.

## Neue Aufteilung

| Wochen bis zum Kampf | Phasen |
|---|---|
| 1 | Kampfwoche |
| 2 | Peak › Kampfwoche |
| 3 | Spezifik (1) › Peak › Kampfwoche |
| 4 | Spezifik (2) › Peak › Kampfwoche |
| 5 | Spezifik (2) › Peak (1) › Taper › Kampfwoche |
| 6–8 | Spezifik (2–4) › Peak (2) › Taper › Kampfwoche |
| 9 | Spezifik (5) › Peak (2) › Taper › Kampfwoche |
| ab 10 | Aufbau (ab 2) › Spezifik (4) › Peak (2) › Taper › Kampfwoche |

Bei 5 Wochen wird eine Peak-Woche zur Spezifik, damit es keine einzelne Spezifik-Woche gibt. Bei 3 Wochen bleibt die eine Spezifik-Woche, wie im Beispiel oben.
