# Bericht Schritt 6.4: Auffüllen nach dem Wiegen

21.12.2026, Cloud-Chat, Zweig `claude/zealous-euler-ovy9ng`. Noch nicht in `main`. Keine Fachperson hat das geprüft.

## Was gebaut wurde

**Auffüll-Plan ab dem Wiegetag** (Seite „Ernährungsplan“). Der Code rechnet alles, keine KI:
- **Trinken:** erste Portion, dann alle 30 Minuten, nie mehr als 1 Liter pro Stunde und 4 Liter am Tag.
- **Essen:** Menge an Kohlenhydraten und ein fertiges Beispiel mit Gramm-Angaben. Nur Lebensmittel, die zu Ernährungsform und Unverträglichkeiten passen.
- **Obergrenze:** Gewicht vom Beginn der Kampfwoche, nie darüber. Dazu der Satz „Gewicht zurück heißt nicht erholt“.
- **Zu wenig Zeit:** Die App kürzt und sagt das in einem gelben Kasten.
- **Nacht dazwischen:** Schlaf geht vor. Direkt vor dem Kampf gibt es nur einen kleinen Snack.
- **Kurzer Text ohne Mengen:** ohne Cut, bei „Ja“ in den Gesundheitsfragen, bei abgebrochenem Cut, bei fehlendem Gewicht und unter 18. Unter 18 steht im neuen Text nichts vom Cut.

**Beispiele aus der App**

| Person | Elektrolytlösung | danach normal | Kohlenhydrate | Hinweis |
|---|---|---|---|---|
| Mann 78,5 → 75 kg, 24 Std. | 2,15 Liter | 1,8 Liter | 665 g | passt in die Zeit |
| Frau 60 → 58,5 kg, 12 Std. mit Nacht | 0,8 Liter | 0,2 Liter | 125 g (gut wären ab 234 g) | „Es wird knapp“ |
| Mann 76 → 75 kg, 2 Std. | 0,75 Liter | – | 20 g | nur ein kleiner Snack |

**10 neue Testpersonen mit Weightcut** (`CUT_PERSONAS`, eigene Liste). Die 14 alten sind unverändert.

**Zwei Fehler gefunden und behoben**
1. Wer nur einen sehr kleinen Cut brauchte, bekam in der Kampfwoche manchmal fälschlich „Kein Plan möglich“. Die Grenze von 10 g Ballaststoffen ist gleich geblieben, nur das Probe-Essen der App ist besser.
2. Die Übersicht zeigte am Wiegetag in Rot „Ziel nicht sicher erreichbar“. Jetzt steht dort ein Hinweis auf den Ernährungsplan.

## Was getestet ist

- Automatische Tests, Typprüfung und Lint sind grün, der Android-Export klappt.
- Kampfwoche und Auffüllen für alle 10 Personen: Grenzen, Texte, Lebensmittel.
- Mengen zusätzlich für 48 bis 125 kg und 0 bis 72 Stunden: nie über dem Startgewicht, nie über den Trinkgrenzen.
- Seite im Browser in Handygröße (375 px) angesehen: 24 Std., Vorabend, Jugend.

## Was nicht getestet ist

- Echtes Handy und Expo Go.
- Echte KI-Pläne (kein Schlüssel). Offen ist damit auch, ob die KI den sehr kleinen Cut mit höchstens 10 g Ballaststoffen schafft.
- Der Wert „nie über dem Startgewicht“ ist eine Rechnung, keine Messung. Darum sagt die App: zwischendurch wiegen.

## Bewusst weggelassen

- **KI-Auswahl der Lebensmittel:** Sie bräuchte eine eigene Anfrage und eigene Prüfregeln. Das Beispiel aus dem Code reicht für jetzt.
- `cutSteps` und Schritt 6.5 (Schwitzen) sind unverändert.

## Offene Fragen an Ole

1. **Uhrzeit vom Wiegen abfragen?** Dann könnte die App echte Uhrzeiten zeigen. Jetzt nimmt sie vorsichtig höchstens 4 wache Stunden vor der Nacht an.
2. **Gewicht beim Wiegen abfragen?** Jetzt rechnet die App mit dem Zielgewicht.
3. **Kämpfer ohne Ernährungsplan:** Wer den Ernährungsteil abgewählt hat, sieht auch keinen Auffüll-Plan. Soll das so bleiben?
4. **Unter 18:** Der allgemeine gelbe Hinweis unten auf der Seite enthält das Wort „Weightcut“ (als Warnung, gab es schon vorher). Soll er für Jugendliche anders lauten?

## Fragen für eine Fachperson

1. Reichen bei Wiegen am Vorabend (12 Std.) so kleine Mengen, besonders für Frauen?
2. Sind 8–10 g Kohlenhydrate pro kg in 24 Stunden für Kämpfer gut verträglich?
3. Stimmt die erste Portion von 500–750 ml, auch bei nur 2 Stunden bis zum Kampf?

Quellen: `docs/sources.md`, Abschnitt 15. Den GSSI-Artikel (`reale2018`) konnte ich aus der Cloud nicht öffnen.
