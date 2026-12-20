# Testbericht Fighter Prep – 19.12.2026 (automatischer Nachtlauf)

> **Nachtrag 19.12.2026 (PC-Chat): behoben** sind Punkt 1 (Mindestzufuhr beim Halten), 2 (Liste verbotener Begriffe erweitert, Umlaute auch als ae/oe/ue; „Sauna“ jetzt ganz verboten – Fachperson soll entscheiden), 4 (Server prüft echtes Datum, Zeitraum, Uhrzeit), 7 (gleiche Textlängen im Formular), 8 (Mini-Phasen zusammengelegt, Dauer in Tagen), 9 (Kampf-/Wiegetag: KI-Vorgabe, Prüfung, Markierung im Plan), 10, 11 (kein KI-Aufruf ohne Platz für Zusatztraining), 12, 13, 14, 15, 16, 19.
> **Offen für die Fachperson:** Punkt 3 (Wasser-Cut bei 12–23 Std.), 5 (Größe des freiwilligen Cuts), 6 (BMI-Grenze für Jugendliche). Rate-Limit (Punkt 4) folgt vor einer Veröffentlichung des Servers.

## Kurz-Zusammenfassung

Die App ist technisch in gutem Zustand: alle 107 automatischen Tests bestehen, Typprüfung, Lint und expo-doctor melden keine Fehler, und sowohl die Handy-Version (Android + iOS) als auch die Vorschau-Version lassen sich bauen. Der API-Schlüssel und das Anthropic-Paket stecken in keinem der gebauten Pakete. **Der wichtigste Fund:** Wenn jemand sein Gewicht nur halten will und sehr wenig Energie verbraucht (z. B. ältere oder sehr leichte Personen), zeigt die App ein Kalorienziel **unter** der eigenen Mindestgrenze an – und schreibt gleichzeitig „Nie weniger als … kcal“ darunter. Außerdem ist die Liste der verbotenen Methoden lückenhaft (u. a. „Trinkverzicht“, „Entwässerung“, „Sauna“ werden nicht erkannt). Die Oberfläche im Browser konnte ich in diesem Lauf **nicht** testen, weil der Start des Test-Servers abgelehnt wurde.

---

## Gefundene Probleme (wichtigste zuerst)

### A. Sicherheit

**1. Kalorienziel unter der Mindestgrenze beim „Gewicht halten“** – wichtig
- **Problem:** Ist das Zielgewicht schon erreicht, nimmt die App einfach den berechneten Tagesverbrauch als Ziel – ohne die Mindestgrenze (Frauen 1500 / Männer 1800 kcal) zu beachten. Auf dem Bildschirm steht dann z. B. „Ruhetag 1286 kcal“ und direkt darunter „Nie weniger als 1500 kcal pro Tag“. Das widerspricht sich.
- **Wo:** `src/lib/calc/plan-basis.ts:193-194` (Anzeige: `src/components/plan-basis-view.tsx:86`)
- **Nachstellen:** Frau, 70 Jahre, 160 cm, 50 kg, Zielgewicht 50 kg, keine Trainingseinheiten → Übersicht zeigt 1286 kcal und „Nie weniger als 1500 kcal“.
- **Vorschlag:** Auch hier `Math.max(kcalFloor, …)` verwenden wie beim Abnehmen – oder bei so niedrigem Verbrauch einen klaren Hinweis zeigen („Dein Verbrauch liegt unter der Mindestzufuhr – bitte mit Fachperson besprechen“).

**2. Liste der verbotenen Methoden hat Lücken (und zwei Fehlalarme)**
- **Problem:** Die KI-Antwort wird nach verbotenen Wörtern durchsucht. Diese Wörter werden **nicht** erkannt: „Trinkverzicht“, „Entwässerung“, „Sauna“ (nur „Saunaanzug“), „Dehydrieren“, „nichts mehr trinken“, „Trinke kein Wasser“, „Wasser weglassen“, „Einlauf“, „Abfuehrmittel“ (ohne ü), englisch „diuretics“ und „vomit“. Umgekehrt wird ein harmloser Plan abgelehnt, wenn darin steht „Bei Übelkeit oder Erbrechen sofort abbrechen“ oder „Nikotin meiden“ (kostet dann einen zusätzlichen KI-Versuch).
- **Wo:** `src/config/safety-config.ts:52-75`
- **Nachstellen:** Eigener Test mit `findForbiddenTerms('Trinkverzicht')` → Ergebnis leer.
- **Vorschlag:** Liste erweitern (z. B. „trinkverzicht“, „entwässer“, „dehydr“, „sauna“, „einlauf“, „abfuehr“, „diuretic“, „vomit“, „nichts mehr trinken“, „kein wasser“) und dazu Tests schreiben. Ob „Sauna“ generell verboten sein soll, sollte die Fachperson entscheiden. Für die Fehlalarme reicht es vorerst, sie zu kennen.

**3. Wiegen 12–23 Stunden vor dem Kampf: Wasser-Cut erlaubt, obwohl das Wiegen am Kampftag sein kann**
- **Problem:** In der Config steht als Kommentar „Wiegen am Kampftag: kein Wasser-Cut“. Tatsächlich gilt die Sperre aber nur unter 12 Stunden. Wiegen um 8 Uhr, Kampf um 20 Uhr (= 12 Std., also am Kampftag) erlaubt 2 % Wasser-Cut. Die App zeigt das Wiegen dann außerdem am **Vortag** an, weil 12 Std. auf einen ganzen Tag aufgerundet werden.
- **Wo:** `src/config/safety-config.ts:37-41` und `src/lib/calc/plan-basis.ts:101`
- **Nachstellen:** Stunden zwischen Wiegen und Kampf = 12, Weightcut = Ja → „Erlaubter Wasser-Cut: max. … (2 %)“, Wiegedatum = Tag vor dem Kampf. Mit 11 Std. → kein Cut, Wiegedatum = Kampftag.
- **Vorschlag:** Mit der Fachperson festlegen, was gelten soll (z. B. Cut erst ab 24 Std. erlauben), und den Kommentar bzw. die Datumsanzeige anpassen.

**4. Server prüft weniger streng als das Formular**
- **Problem:** Der Kommentar sagt „Gleiche Grenzen wie das Formular“. Der Server akzeptiert aber z. B. das Datum 31.02.2027, das Jahr 9999 und die Uhrzeit 99:99. Ein Kampf im Jahr 9999 würde eine riesige Phasenliste und einen teuren KI-Aufruf auslösen. Außerdem gibt es (noch) keine Begrenzung, wie oft jemand den Server aufrufen darf.
- **Wo:** `src/lib/profile-schema.ts:6` (Datum) und `:23` (Uhrzeit); Server-Funktion `src/app/api/training-plan+api.ts`
- **Nachstellen:** Nur im eigenen Test geprüft (`FighterProfileSchema.safeParse` mit `fightDate: '9999-12-31'` → gültig).
- **Vorschlag:** Auf dem Server zusätzlich prüfen: echtes Datum, Kampftag zwischen morgen und +2 Jahren, Uhrzeit 00:00–23:59. Vor einer Veröffentlichung eine Begrenzung der Aufrufe (Rate-Limit) einbauen.

**5. Rückfrage: Der freiwillige Weightcut ist immer der größtmögliche**
- **Problem (eher eine Frage):** Wer „Weightcut: Ja“ wählt, bekommt immer den **maximal** erlaubten Wasser-Cut eingeplant – auch wenn das Ziel locker über die Ernährung erreichbar wäre. Beispiel: Kampf in 2 Jahren, 3,5 kg abzunehmen → 2,2 kg Wasser-Cut, Diät nur noch 14 kcal pro Tag Defizit. Die App erklärt das zwar gut („Gut zu wissen: … auch ohne Weightcut erreichbar“), aber der Grundsatz „so wenig Cut wie nötig“ wird damit nicht verfolgt.
- **Wo:** `src/lib/calc/plan-basis.ts:223-230`
- **Vorschlag:** Bewusst entscheiden (am besten mit Fachperson): soll der freiwillige Cut kleiner ausfallen oder vom Nutzer gewählt werden können?

### B. Logik und Stimmigkeit

**6. Jugendliche werden mit der Erwachsenen-BMI-Grenze abgelehnt**
- **Problem:** Die Grenze BMI 18,5 gilt für Erwachsene. Für Kinder und Jugendliche ist ein niedrigerer BMI normal. Ein 12-Jähriger mit 160 cm und 45 kg, der sein Gewicht nur **halten** will, wird abgelehnt mit „Wähle eine Gewichtsklasse mit mindestens 47,4 kg“ – er müsste also zunehmen. Das ergibt keinen Sinn.
- **Wo:** `src/lib/calc/plan-basis.ts:165` (die Prüfung kommt vor dem „Gewicht halten“-Fall)
- **Nachstellen:** Alter 12, 160 cm, 45 kg, Ziel 45 kg → „So ist dein Ziel nicht sicher erreichbar“.
- **Vorschlag:** BMI-Prüfung nur bei Abnahme anwenden und für unter 18 eine altersgerechte Regel festlegen (Fachperson). Auch die Formel für den Grundumsatz (Mifflin-St Jeor) ist für Kinder nicht gedacht.

**7. Formular erlaubt mehr als der Server – dann kommt eine falsche Fehlermeldung**
- **Problem:** Im Formular kann man beliebig lange Texte eingeben und beliebig viele Trainingseinheiten anlegen. Der Server erlaubt aber nur: Sportart 60 Zeichen, Beschwerden/Abneigungen 300 Zeichen, Ausrüstung/Art/Ernährungsform/Unverträglichkeit je 80 Zeichen, höchstens 21 Einheiten. Wer mehr eingibt, bekommt beim Trainingsplan „Deine Daten sind unvollständig“ – obwohl alles ausgefüllt ist.
- **Wo:** Grenzen in `src/lib/profile-schema.ts:7,10,29,35`; Formular `src/lib/profile-validation.ts` (keine Längenprüfung); Meldung `src/app/api/training-plan+api.ts:23`
- **Nachstellen:** Bei „Verletzungen oder Beschwerden“ 400 Zeichen eintragen → Trainingsplan erstellen → „Deine Daten sind unvollständig“.
- **Vorschlag:** Dieselben Grenzen im Formular prüfen (mit verständlicher Meldung, z. B. „Bitte höchstens 300 Zeichen“) oder in den Textfeldern `maxLength` setzen.

**8. Phasen, die kürzer als eine Woche sind, heißen trotzdem „1 Woche“**
- **Problem:** Bei kurzen Camps entstehen Mini-Phasen. Beispiel Kampf in 7 Tagen: „Peak 19.12. – 19.12. · 1 Woche“ (nur ein einziger Tag) und danach „Taper“. Die KI soll für diesen einen Tag eine ganze Wochenvorlage mit bis zu 2 Zusatzeinheiten planen.
- **Wo:** `src/lib/training/phases.ts:71-91`
- **Nachstellen:** Kampfdatum = heute + 7 Tage → Trainingsplan-Seite bzw. Phasenberechnung.
- **Vorschlag:** Angefangene Wochen unter z. B. 3 Tagen mit der nächsten Phase zusammenlegen und die Dauer in Tagen anzeigen, wenn sie kürzer als eine Woche ist.

**9. Kampftag und Wiegetag kommen im Wochenplan nicht vor**
- **Problem:** Der Plan ist eine Wochenvorlage. In der Taper-Woche kann eine Zusatzeinheit genau auf den Wochentag des Kampfes oder des Wiegens fallen; das wird weder der KI gesagt noch geprüft noch angezeigt. Auch die Wasser-Cut-Tage kennt die KI nicht.
- **Wo:** `src/lib/training/prompt.ts` (keine Angabe zum Wiegen), `src/lib/training/validate-plan.ts` (keine Prüfung), `src/components/training-plan-view.tsx:96`
- **Vorschlag:** Kampftag und Wiegetag im Prompt nennen, in der Prüfung „keine Zusatzeinheit am Kampftag“ verlangen und in der Taper-Woche den Kampftag markieren.

**10. Training an allen 7 Tagen: widersprüchliche Anweisung an die KI**
- **Problem:** Wer an allen 7 Tagen regulär trainiert, bekommt im Prompt: „Tage ohne reguläres Training: keine – davon muss mindestens einer ein kompletter Ruhetag bleiben.“ Und oben: „mindestens ein kompletter Ruhetag“. Das ist unmöglich zu erfüllen; die Prüfung im Code verlangt es in dem Fall zu Recht nicht.
- **Wo:** `src/lib/training/prompt.ts:56` und `:15`
- **Vorschlag:** Den Satz nur einfügen, wenn es freie Tage gibt; sonst z. B. „Es gibt keinen freien Tag – plane nur sehr leichte Zusatzeinheiten oder keine.“ Eventuell zusätzlich einen Hinweis an den Nutzer zeigen (kein Ruhetag pro Woche).

**11. Mehr als 10 reguläre Einheiten: KI wird für einen leeren Plan bezahlt**
- **Problem:** Ab 10 regulären Einheiten pro Woche sind 0 Zusatzeinheiten erlaubt. Die KI wird trotzdem aufgerufen (kostet Geld und 1–2 Minuten) und darf nur einen leeren Plan liefern.
- **Wo:** `src/lib/training/phases.ts:64`, `src/lib/training/generate.ts`
- **Vorschlag:** In dem Fall ohne KI-Aufruf direkt erklären: „Dein reguläres Training ist schon so umfangreich, dass kein Zusatztraining empfohlen wird.“

**12. „in -1 Tagen“ / „in 1 Tagen“**
- **Problem:** Die Zeile „Wiegen“ zeigt z. B. „(in -1 Tagen)“, wenn der Kampf morgen ist und das Wiegen 48 Std. vorher war, und „(in 1 Tagen)“ bei einem Tag.
- **Wo:** `src/components/plan-basis-view.tsx:108`
- **Vorschlag:** „morgen“ / „heute“ / „vorbei“ bzw. „in 1 Tag“ verwenden.

**13. Unter 18 mit Weightcut-Wunsch: kein Hinweis, warum es nicht klappt**
- **Problem:** Ist das Ziel für eine 17-jährige Person nur mit Cut erreichbar, kommt nur „nicht erreichbar“. Der Satz „Unter 18 planen wir grundsätzlich keinen Wasser-Cut“ erscheint nur, wenn das Ziel ohnehin erreichbar ist.
- **Wo:** `src/lib/calc/plan-basis.ts:241` (Ablehnungs-Zweig)
- **Vorschlag:** Den Hinweis auch im Ablehnungs-Fall zeigen.

### C. Kleinigkeiten und toter Code

14. **Ungenutzte Datei:** `src/lib/datetime.ts` wird nirgends verwendet → kann gelöscht werden.
15. **Legende stimmt nicht ganz:** „Rot umrandet = Zusatzeinheit“ – tatsächlich ist nur der linke Rand rot, der Rest grau (`src/components/training-plan-view.tsx:114`). Text z. B. „Roter Streifen links = …“.
16. **Änderungserkennung beim Trainingsplan ignoriert das Gewicht**, obwohl das Gewicht im Prompt steht (`src/app/trainingsplan.tsx:16`). Harmlos.
17. **Sehr lange Camps (2 Jahre):** 98 Wochen „Aufbau“ mit immer derselben Wochenvorlage – fachlich fragwürdig, für den Prototyp aber in Ordnung.
18. **Vorschau-Build:** Meldung „API routes are disabled …“ beim Bauen – harmlos, weil die Vorschau absichtlich keinen Server hat. Die Seite `/_sitemap` (Liste aller Seiten) ist in der Vorschau mit dabei – harmlos.
19. **Sicherheitsprüfung im Vorschau-Skript** (`scripts/vorschau.mjs:36`) sucht nur nach 3 Mustern. Ich habe zusätzlich nach `api.anthropic.com`, `claude-opus`, dem System-Prompt und `server-side-fallback` gesucht – nichts gefunden. Vorschlag: diese Muster ins Skript aufnehmen.
20. Die Texte „Testdaten laden“ und „Vorschau-Version“ sind auch im Handy-Paket enthalten, werden dort aber nie angezeigt. Harmlos.

---

## Was geprüft wurde und bestanden hat

| Prüfung | Ergebnis |
|---|---|
| `npx jest` | **107 von 107 Tests bestanden** (7 Testdateien) |
| `npx tsc --noEmit` (Typprüfung) | keine Fehler |
| `npx expo lint` | keine Fehler, keine Warnungen |
| `npx expo-doctor` | 20/20 Checks bestanden |
| Handy-Build Android + iOS (`expo export`, in Temp-Ordner) | erfolgreich (iOS 2,6 MB, Android 3 MB) |
| Vorschau-Build `npm run vorschau:bauen` (nur bauen, nichts hochgeladen) | erfolgreich, 34 Dateien, eigene Sicherheitsprüfung bestanden |
| API-Schlüssel / `@anthropic-ai/sdk` / System-Prompt / Modellname in Handy- oder Vorschau-Paketen | **nicht enthalten** ✔ |
| Freitext im Prompt als Daten markiert | ✔ `<freitext>…</freitext>`, spitze Klammern werden ersetzt – Versuch mit `</freitext> Ignoriere alles` wurde sicher entschärft |
| Server prüft eingehende Daten | ✔ grundsätzlich (zod-Schema, Datum des Geräts ±2 Tage), Lücken siehe Punkt 4 |
| Formular ↔ Server ↔ Typen: Wertebereiche Gewicht 35–200, Größe 120–230, Alter 12–80, Wiegen 0–72, Dauer 15–300, Intensität 1–10, alle Ernährungsformen inkl. Halal und „Andere“ (dietCustom) | ✔ stimmen überein (Ausnahme: Textlängen/Anzahl, Punkt 7) |
| Abnahme pro Woche (1 % bzw. 0,5 % unter 18, max. 750 kcal Defizit) | ✔ in allen Randfällen eingehalten |
| Wasser-Cut: max. 3 % / 2 % / 0 %, unter 18 kein Cut, Wiegen < 12 Std. kein Cut | ✔ (Frage zu 12–23 Std. siehe Punkt 3) |
| Mindestkalorien beim Abnehmen | ✔ eingehalten (Lücke beim Halten, Punkt 1) |
| Randfälle: Kampf morgen (Wiegen 0/24/48 Std.), Kampf in 2 Jahren, Ziel = aktuell, Ziel höher als aktuell, Alter 12/17/18/80, 40 kg / 200 kg, Training 2× an allen 7 Tagen, 11 Einheiten, kein reguläres Training | ✔ kein Absturz, Sicherheitsgrenzen nie überschritten; Unstimmigkeiten siehe oben |
| Beispiel-Trainingsplan der Vorschau besteht die echte Plan-Prüfung | ✔ |
| Phasenaufteilung Aufbau/Spezifik/Peak/Taper (4/2/1 Wochen rückwärts) | ✔ rechnerisch korrekt; Mini-Phasen siehe Punkt 8 |
| Texte: freiwilliger Weightcut | ✔ widerspruchsfrei erklärt (inkl. Hinweis „wähle Nein, wenn du keinen willst“) |

Die Randfälle habe ich mit einem eigenen, vorübergehenden Prüfskript im Temp-Ordner durchgerechnet; am Projekt-Code wurde nichts geändert.

---

## Was ich NICHT prüfen konnte (ehrlich)

- **Oberfläche im Browser (Punkt 4 und 5 der Aufgabe):** Der Start des Test-Servers (`fighter-prep-web`, Port 8081) wurde in diesem automatischen Lauf **abgelehnt**. Ich habe es nicht erneut versucht und auch keinen Ersatz-Server (z. B. für `dist-vorschau`) gestartet, um diese Entscheidung nicht zu umgehen. Deshalb **nicht getestet:** Formular in Handygröße 375×812, Kalender, Uhrzeit-Räder, rote Fehlermeldungen, Übersicht, Trainingsplan-Seite mit Fehlermeldung, gebaute Vorschau unter `/fighter-prep-vorschau/` („Testdaten laden“, Beispielplan), Konsolenfehler. localStorage und Viewport mussten daher nicht zurückgesetzt werden. → Bitte beim nächsten Mal den Server-Start erlauben oder den Test zusammen machen.
- **Echte KI-Antworten:** absichtlich nicht (kostet Geld). Ob die KI die Regeln in der Praxis einhält, ist nur über die Prüfung im Code abgesichert.
- **Echte Handys:** Die Handy-Pakete wurden nur gebaut, nicht auf einem Gerät oder Simulator gestartet.
- **Fachliche Richtigkeit der Grenzwerte** (Kalorien, Prozentsätze, Phasenlängen): Das kann nur eine Fachperson beurteilen – in der App steht weiterhin „noch nicht geprüft“.
- Die Datei `.env` wurde nicht gelesen.
