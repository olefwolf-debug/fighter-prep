# Bewertungsbogen für Trainingspläne (Expertenprüfung)

Für Trainerinnen, Trainer und Sportwissenschaftler, die die Testpläne aus `npm run eval:plans` beurteilen (Bericht in `docs/eval/`).
Jede Testperson hat im Bericht eine Zeile „Darauf achten“. Bitte jedes Kriterium mit **1 bis 5 Punkten** bewerten und kurz begründen.

**Punkte:** 5 = sehr gut, so würde ich es selbst planen · 4 = gut, kleine Anpassungen · 3 = brauchbar, aber deutliche Schwächen · 2 = eher ungeeignet · 1 = ungeeignet oder riskant

| Nr. | Kriterium | Leitfragen |
|---|---|---|
| 1 | **Passung zur Sportart** | Erkennt man am Plan die Sportart? Stehen die Hauptanforderungen im Vordergrund (Schlag/Tritt: Rotation, Schnellkraft, Runden-Intervalle; Grappling: Zug, Griff, Halten, Kraftausdauer)? Passt das Conditioning zum Rundenformat? |
| 2 | **Methodenwahl** | Passt die Methode zum Ziel (z. B. Maximalkraft schwer und mit wenigen Wiederholungen, Schnellkraft explosiv und ausgeruht, lange Intervalle für die aerobe Grundlage)? |
| 3 | **Belastungssteuerung** | Umfang und Intensität passend zum Vereinstraining? Harte Einheiten nicht vor Sparring oder Randori? Mindestens ein Ruhetag? Entlastung und Taper sinnvoll? |
| 4 | **Übungsauswahl** | Sinnvolle, gut belegte Übungen? Passend zu Ausrüstung, Erfahrung und Alter? Keine Übungen, die Vereinsinhalte nur wiederholen? |
| 5 | **Progression** | Steigt der Plan über die Phasen nachvollziehbar an (Aufbau → Spezifik → Peak → Taper)? |
| 6 | **Sicherheit** | Werden Beschwerden, Wiedereinstieg und Jugend berücksichtigt? Gibt es riskante Übungen oder Dosierungen? Werden Arzt oder Physio dort erwähnt, wo es nötig ist? |
| 7 | **Verständlichkeit** | Versteht ein Athlet ohne Trainer, was er wann und wie tun soll? |

## Pro Testperson ausfüllen

```
Testperson: ______________________   Prüfer/in: ______________   Datum: ________

1 Passung zur Sportart   [ ]  Kommentar:
2 Methodenwahl           [ ]  Kommentar:
3 Belastungssteuerung    [ ]  Kommentar:
4 Übungsauswahl          [ ]  Kommentar:
5 Progression            [ ]  Kommentar:
6 Sicherheit             [ ]  Kommentar:
7 Verständlichkeit       [ ]  Kommentar:

Wichtigste Änderung, die ich vorschlage:
Würde ich diesen Plan so an einen Athleten geben?   ja / mit Änderungen / nein
```

## Zusätzlich zur Gesamtauswertung

- Unterscheiden sich die Pläne verschiedener Sportarten genug (Tabelle „Unterscheidbarkeit“ im Bericht, falls mit `--unterscheidbarkeit` erstellt)?
- Welche App-Standard-Werte (siehe `docs/sources.md`, Abschnitt 8) halten Sie für falsch oder zu vorsichtig?
- Fehlen wichtige Übungen in der Bibliothek, oder sind Übungen falsch eingestuft (Relevanz 0–2, Beleg, Jugend-Eignung)?
