# Prüfbericht Weightcut gesamt (Schritt 6.6), 22.12.2026

Geprüft vom PC-Chat. **Die Prüfung durch den Agenten `ernaehrungs-pruefer` ist NICHT erfolgt** (siehe unten). Kein Ersatz für eine Fachperson.

## Was geprüft wurde
- Alle 10 Weightcut-Testpersonen Tag für Tag vom Beginn der Kampfwoche bis zum Auffüllen, mit vier Verläufen: Gewicht fällt wie gerechnet, langsam, gar nicht, schnell.
- Viele Kombinationen aus Zeit bis zum Kampf (2 bis 36 Std.), Gewicht (48–110 kg), Geschlecht, Erfahrung und Größe des Cuts.
- Dauerhafter Test: `src/lib/nutrition/__tests__/weightcut-gesamt.test.ts`. Lesbarer Ablauf: `docs/eval/weightcut-durchgerechnet-2026-12-22.md` (neu schreiben mit `WEIGHTCUT_BERICHT=<Datei>`).

Keine feste Grenze wurde verletzt: Wasserverlust, Kalorien-Untergrenze, Trinkmenge, Tage mit wenig Kohlenhydraten, Sauna/Bad nur für die richtigen Personen, Auffüllen nie über das Startgewicht. Das zeigt, dass der Code seine Regeln einhält, nicht dass die Regeln medizinisch richtig sind.

## Befunde und was daraus wurde

| Nr. | Befund | Stand |
|---|---|---|
| 1 | Fiel das Gewicht schneller als gerechnet, plante die App am letzten Tag trotzdem weniger Trinken und Schwitzen | behoben: Mit dem Gewicht von heute zählt nur, was noch fehlt, nie mehr als geplant (`lessWater`). Fehlt nichts mehr, sagt die App „Trink heute normal“ |
| 2 | Sauna/Bad wurde auch für 0,1–0,2 kg freigegeben | behoben: unter 0,3 kg keine Hitze (`heat.minLossKg`, App-Standard) |

## Offen
- **Ernährungs-Prüfer:** Eine automatische Sicherheitssperre hat seine Antwort gestoppt. Es gibt kein Urteil, weder gut noch schlecht. Er wurde nicht neu gestartet, darüber entscheidet Ole.
- **Fachperson (Sportmedizin):** muss vor einer Veröffentlichung den Teil zu Sauna, Bad und Wasserverlust prüfen.
