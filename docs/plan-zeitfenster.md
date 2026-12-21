# Zeitfenster fürs Zusatztraining (21.12.2026)

Ole hat am 21.12.2026 zugestimmt. Umgesetzt im PC-Chat.

## Was der Nutzer sieht
- Im Formular unter „Zusatztraining“ gibt es das freiwillige Feld **„Ich möchte angeben, wann ich Zeit für Zusatztraining habe“**.
- Ist es angehakt, gilt pro Wochentag entweder „keine Zeit“ oder 1–2 Zeitfenster (von–bis), z. B. „Di 06:30–08:00“.
- Ohne Haken bleibt alles wie bisher: Der Plan wählt Tage und Uhrzeiten selbst, zwischen 06:00 und 22:00.
- Passen in die Fenster weniger Zusatzeinheiten als empfohlen, sagt die App das ehrlich, direkt im Formular und beim Trainingsplan, z. B. „Mit deinen Zeiten passen höchstens 2 Zusatzeinheiten pro Woche“.
- Jede Zusatzeinheit hat jetzt eine **Uhrzeit**. Sie steht in der Planansicht, im Kalender (Woche und Tag) und in der Anweisung an die Ernährungs-KI, damit die Mahlzeiten vor und nach dem Training passen.

## Was der Code prüft (`src/lib/training/availability.ts`)
- Die Einheit liegt **komplett** in einem freien Fenster. Ohne Angabe gilt 06:00–22:00.
- An Tagen mit „keine Zeit“ gibt es keine Zusatzeinheit.
- **Abstand am selben Tag**, zum Vereinstraining und zwischen zwei Zusatzeinheiten:
  - mindestens 3 Stunden,
  - nur 1 Stunde, wenn beide Einheiten leicht sind (Intensität bis 4).
- Verstößt die KI dagegen, wird der Plan abgelehnt und die KI bessert nach. Das ist dieselbe Korrekturschleife wie bei allen anderen Regeln.
- Grenzen stehen in `TRAINING` (`src/config/training-config.ts`): `maxWindowsPerDay`, `minWindowMin`, `minGapSameDayMin`, `minGapLightMin`, `lightMaxIntensity`, `earliestStart`, `latestEnd`.

## Alte Daten
- **Alte Profile:** keine Zeitfenster, also wie bisher.
- **Alte Pläne:** Zusatzeinheiten ohne Uhrzeit. Die Anzeige lässt die Uhrzeit weg, der Kalender zeigt „Uhrzeit frei wählbar“. Alte Pläne gelten nicht als veraltet.
- **Neue Zeitfenster eingetragen:** Der Trainingsplan gilt als veraltet und wird neu erstellt.

## Offene Frage an Ole
- **Mindestabstand 3 Stunden:** Die Studien sprechen eher für mehr Abstand. Nach Ausdauer- oder Intervalltraining ist die Kraft bis zu 8 Stunden gemindert (`sporer2003`). Für volle Anpassung empfehlen `robineau2016` mindestens 6 Stunden zwischen gegensätzlichen Einheiten.
- 3 Stunden ist ein App-Standard, damit Doppeltage (z. B. morgens Kraft, abends Verein) überhaupt möglich bleiben.
- Soll es bei 3 Stunden bleiben, oder auf 6 Stunden steigen? Dann wären Doppeltage seltener, und es passen weniger Zusatzeinheiten.

## Test mit der echten KI (21.12.2026)

Testperson MMA-Profi (5 Vereinseinheiten Mo–Fr 18:30) mit wenig Zeit: Di 07:00–08:30, Do 12:00–13:00, Sa 10:00–12:00, sonst keine Zeit. Die KI hat alle Zusatzeinheiten in die Fenster gelegt (Di 07:00, Do 12:00, Sa 10:00), mit mindestens 5 Stunden Abstand zum Vereinstraining. Code-Prüfung bestanden. Bericht: `docs/eval/testplaene-2026-12-21-zeitfenster.md`.
