# Plan Schritt 7: PDF, Teilen und Veröffentlichen

Stand: 22.12.2026. Grundsatz: Veröffentlicht wird nur mit ausdrücklichem OK von Ole.

## 7.1 PDF und Teilen (ohne Server, ohne KI)

- Das Handy baut das PDF selbst. Es gehen keine Daten an einen Server; geteilt wird nur, was der Nutzer selbst auswählt.
- **Trainingsplan:** alle Phasen mit Wochenplan, Übungen und Dosierung, hinten die Anleitung zu jeder Übung.
- **Ernährungsplan:** alle Tage mit Mahlzeiten und Nährwerten, Hinweise und Einkaufszettel.
- **Einkaufszettel:** auch einzeln.
- Nicht im PDF: Körpergewicht, Tagebuch, Beschwerden, Wünsche. Das PDF ist zum Weitergeben gedacht, das sind private Gesundheitsdaten. (Von der KI geschriebene Texte im Plan können trotzdem etwas davon erwähnen.)
- Kein PDF für veraltete Pläne und keins für den Ernährungsplan der Kampfwoche: Die Mengen dort gelten nur für diese Person und ändern sich nach dem Wiegen.
- In jedem PDF stehen der Sicherheitshinweis und „Nur für dich erstellt“.
- Technik: `expo-print`, `expo-sharing`, `expo-file-system` (alle in Expo Go enthalten); im Browser öffnet sich das Druckfenster.

## 7.2 Server im Internet

**Stand 22.12.2026:** Ole hat den Empfehlungen zugestimmt: Expo Hosting, Einladungscode plus Ausgabenlimit, Testversion ohne Weightcut, zuerst Android. Veröffentlicht ist noch nichts.

- Fertig: Einladungscode je Tester (Server und App). `TESTER_CODES` bei Expo als Einstellung mit Sichtbarkeit „sensitive“ anlegen; „secret“ funktioniert mit Expo Hosting nicht (gilt auch für den API-Schlüssel). Nach jeder Änderung neu veröffentlichen.
- Fertig: Weightcut ist in jeder veröffentlichten Version aus (`src/config/release.ts`), auch auf dem Server.
- Fertig: Expo-Projekt `fighter-prep` angelegt und verbunden (23.12.2026). Einstellungen für den Test-Server in der Umgebung `preview`: `ANTHROPIC_API_KEY` und `TESTER_CODES` (beide „sensitive“), `EXPO_PUBLIC_CONTACT` („plain text“).
- Fertig: Datenschutz-Seite mit Zustimmung und Löschen (Entwurf). Vor dem Start: Name und Kontakt als `EXPO_PUBLIC_CONTACT` setzen und den Text rechtlich prüfen lassen.
- Entschieden (Ole, 22.12.2026): Testversion erst ab 18, erzwungen in `src/config/release.ts`. Vor einer Freigabe für Jüngere klären: Anthropic verlangt für Apps mit Minderjährigen unter anderem eine Altersprüfung (support.claude.com, Artikel 9307344).
- Offen: dauerhafter Zähler (Expo Hosting bringt laut den gelesenen Doku-Seiten keine Datenbank mit), Test mit 1–3 Minuten langer Verbindung, Server-Adresse in der App, Fehlertext „Läuft npx expo start …“ für Tester anpassen.

Heute läuft der Server nur auf Oles PC. Damit Tester Pläne erstellen können, muss er ins Internet.

- **Vorschlag: Expo Hosting.** Passt zu den vorhandenen Server-Funktionen. Der API-Schlüssel liegt dort nur auf dem Server, nie im Handy. Ole legt das Konto an und trägt den Schlüssel selbst ein.
- **Vorher nötig – Kostenschutz:** Das heutige Tageslimit zählt nur im Speicher des Servers und nach einer Kennung, die das Handy selbst mitschickt. Expo Hosting läuft auf Cloudflare Workers; dort ist dieser Speicher nicht verlässlich. Wer die Adresse kennt, könnte also auf Oles Kosten Pläne erstellen.
  - Vorschlag: Einladungscode je Tester, den der Server prüft, Zähler in einer dauerhaften Datenbank, dazu ein festes Ausgabenlimit in der Claude Console.
- **Vorher testen:** Ein Plan braucht 1–3 Minuten. Ob die Verbindung so lange offen bleibt, muss mit einem Test-Aufruf auf dem echten Server geprüft werden. Sonst: Auftrag starten und das Ergebnis später abholen.
- Die App braucht die Server-Adresse (`origin` im Expo-Router-Plugin in `app.json`).
- **Datenschutz:** Tester schicken Gesundheitsdaten (Gewicht, Beschwerden) an den Server und an die KI. Dafür sind eine Datenschutzerklärung und eine Einwilligung in der App nötig.

## 7.3 App auf Tester-Handys (zuerst Android)

- Android: Installationsdatei über Expo Build, ohne Store möglich.
- iPhone: TestFlight, braucht ein kostenpflichtiges Apple-Entwicklerkonto.
- App-Symbol und Startbild: fertig (23.12.2026), auf einem echten Handy noch ansehen.

## Sperre vor jeder Veröffentlichung

Eine Fachperson (Sportmedizin) prüft den Weightcut (siehe ROADMAP). Bis dahin startet die Testversion ohne Weightcut; das erzwingt `src/config/release.ts`.
