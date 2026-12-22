# Bericht Schritt 6.4: Auffüllen nach dem Wiegen

21.12.2026, Cloud-Chat, Zweig `claude/zealous-euler-ovy9ng`. Vom PC-Chat geprüft, seit 22.12.2026 in `main`. Keine Fachperson hat das geprüft.

## Was gebaut wurde

**Auffüll-Plan ab dem Wiegetag** (Seite „Ernährungsplan“). Der Code rechnet alles, keine KI:
- **Trinken:** erste Portion, dann alle 30 Minuten, nie mehr als 1 Liter pro Stunde und 4 Liter am Tag.
- **Essen:** Menge an Kohlenhydraten und ein fertiges Beispiel mit Gramm-Angaben. Nur Lebensmittel, die zu Ernährungsform und Unverträglichkeiten passen.
- **Obergrenze:** Gewicht vom Beginn der Kampfwoche, nie darüber. Dazu der Satz „Gewicht zurück heißt nicht erholt“.
- **Zu wenig Zeit:** Die App kürzt und sagt das in einem gelben Kasten.
- **Nacht dazwischen:** Schlaf geht vor. Direkt vor dem Kampf gibt es nur einen kleinen Snack.
- **Uhrzeit vom Wiegen (freiwillig, ergänzt am 22.12.2026):** Mit ihr zeigt der Plan echte Uhrzeiten und legt den Schlaf auf etwa 23 bis 7 Uhr, bei wenig Zeit früher. Passt sie nicht zum Wiegetag, sagt die App das und rechnet ohne sie.
- **Gewicht beim Wiegen (freiwillig, ergänzt am 22.12.2026):** Mit ihm passen die Mengen zum echten Verlust. Der Teil, der nicht durch weniger Darminhalt und Kohlenhydrate erklärt ist, zählt vorsichtig als Wasser. Ist mehr Wasser weg, als für die Person sicher ist, steht oben eine Warnung: erst ärztlich ansehen lassen, dann kämpfen. Unglaubwürdige Zahlen meldet die App und rechnet nicht damit. Der Wert kommt nicht ins Gewichts-Tagebuch.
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

Keine mehr.

## Entscheidungen von Ole (22.12.2026)

- Uhrzeit vom Wiegen: ja, freiwillig. Eingebaut.
- Gewicht beim Wiegen: ja, freiwillig. Eingebaut.
- Wer keinen Ernährungsplan gewählt hat, sieht auch keinen Auffüll-Plan: bleibt so.
- Der allgemeine gelbe Hinweis bleibt auch für Jugendliche, wie er ist.

## Fragen für eine Fachperson

1. Reichen bei Wiegen am Vorabend (12 Std.) so kleine Mengen, besonders für Frauen?
2. Sind 8–10 g Kohlenhydrate pro kg in 24 Stunden für Kämpfer gut verträglich?
3. Stimmt die erste Portion von 500–750 ml, auch bei nur 2 Stunden bis zum Kampf?

Quellen: `docs/sources.md`, Abschnitt 15. Den GSSI-Artikel (`reale2018`) konnte ich aus der Cloud nicht öffnen.
