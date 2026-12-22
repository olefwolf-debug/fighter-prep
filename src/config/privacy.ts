// Datenschutz-Hinweise (Entwurf, keine Rechtsberatung). Vor der Testphase rechtlich prüfen lassen.
// Ändert sich, welche Daten wohin gehen: Text anpassen UND PRIVACY_VERSION erhöhen – dann fragt die App neu nach der Zustimmung.
// Quellen (gelesen am 22.12.2026): privacy.claude.com „How long do you store my organization’s data“ (30 Tage) und
// „Is my data used for model training“ (nein), docs.expo.dev/eas/hosting/api-routes (Protokolle), expo.dev/privacy (USA).

import { msg } from '@/i18n';

export const PRIVACY_VERSION = 1;

/** Ab diesem Alter reicht die eigene Zustimmung (Art. 8 DSGVO: je nach Land 13 bis 16, hier die strengste Grenze). */
export const OWN_CONSENT_AGE = 16;

/** Name und Kontaktadresse, z. B. "Vorname Nachname, name@example.com". Nie ins Repository (öffentlich), sondern als Einstellung beim Bauen. */
export const PRIVACY_CONTACT = (process.env.EXPO_PUBLIC_CONTACT ?? '').trim();

/** Ohne Kontaktadresse kann in einer veröffentlichten App niemand zustimmen – so geht sie nicht aus Versehen unvollständig raus. */
export const PRIVACY_READY = PRIVACY_CONTACT !== '' || process.env.NODE_ENV !== 'production';

export const CONSENT_NEEDED_TEXT = msg('Die KI darf deinen Plan erst erstellen, wenn du dem Datenschutz zugestimmt hast.');

export const PRIVACY_SECTIONS: { title: string; lines: string[] }[] = [
  {
    title: msg('Kurz gesagt'),
    lines: [
      msg('Deine Angaben, Pläne und dein Gewichts-Tagebuch speichert die App nur auf diesem Gerät. Es gibt kein Benutzerkonto.'),
      msg('Erst wenn du einen Plan erstellst oder anpasst, gehen Angaben an unseren Server und von dort an eine KI.'),
      msg('Wir verkaufen nichts, zeigen keine Werbung und verfolgen dich nicht.'),
      msg('Je nach Einstellung kann dein Handy die gespeicherten Daten in sein eigenes Backup übernehmen.'),
    ],
  },
  {
    title: msg('Was wird für einen Plan verschickt?'),
    lines: [
      msg('Gesundheitsdaten: Alter, Geschlecht, Größe, Gewicht, Körperfett, Verletzungen, Trainingspausen und Unverträglichkeiten.'),
      msg('Sportart, Kampfdatum, Trainingszeiten, Ausrüstung und Ernährungsform.'),
      msg('Für den Ernährungsplan auch einzelne Werte aus dem Gewichts-Tagebuch, zum Beispiel dein letztes Gewicht.'),
      msg('Beim Anpassen dein bisheriger Plan und deine Rückmeldung.'),
      msg('Deine Wünsche und Hinweise. Schreib dort keine Namen, Adressen oder Telefonnummern hinein.'),
      msg('Eine zufällige Kennung deines Geräts und dein Einladungscode. Sie begrenzen die Zahl der Pläne pro Tag.'),
    ],
  },
  {
    title: msg('Wer bekommt die Daten?'),
    lines: [
      msg('Der Server läuft bei Expo. Er rechnet und prüft deinen Plan, speichert deine Angaben aber nicht dauerhaft. Expo hält technische Daten fest, zum Beispiel Zeitpunkt, Region und Fehlermeldungen.'),
      msg('Die KI heißt Claude und kommt von der Firma Anthropic. Anthropic löscht die Anfragen normalerweise innerhalb von 30 Tagen. Bei Verstößen gegen die Nutzungsregeln oder wenn ein Gesetz es verlangt, dauert es länger.'),
      msg('Anthropic trainiert seine KI nach eigenen Angaben nicht mit diesen Daten.'),
      msg('Die Daten können außerhalb der EU verarbeitet werden, zum Beispiel in den USA. Dort kann der Datenschutz schwächer sein als bei uns.'),
    ],
  },
  {
    title: msg('Pläne kommen von einer KI'),
    lines: [msg('Die KI kann Fehler machen. Die App prüft jeden Plan auf feste Grenzen, aber keine Fachperson hat ihn angesehen. Verlass dich nicht blind darauf.')],
  },
  {
    title: msg('Deine Rechte'),
    lines: [
      msg('Die Zustimmung ist freiwillig. Ohne sie funktioniert alles außer dem Erstellen und Anpassen von Plänen.'),
      msg('Du kannst sie hier jederzeit widerrufen. Was vorher verschickt wurde, war trotzdem erlaubt.'),
      msg('Du kannst Auskunft, Berichtigung und Löschung verlangen und dich bei einer Datenschutzbehörde beschweren.'),
      msg('Der Lösch-Knopf unten entfernt alles von diesem Gerät. Schon verschickte Anfragen verschwinden erst nach den Fristen oben.'),
    ],
  },
];
