// Übungsbibliothek – Kraft: Beine, Hüfte, Gewichtheben, Oberkörper Druck und Zug, Kontrastpaare.
// Relevanz-Reihenfolge in R(): Boxen, MMA, Kickboxen, Muay Thai, Ringen, Judo, BJJ.

import { ex, R, type Exercise } from './types';

export const KRAFT: Exercise[] = [
  // ── Beine beidbeinig ───────────────────────────────────────────────
  ex({
    id: 'kniebeuge_koerpergewicht', name_de: 'Kniebeuge mit Körpergewicht',
    ausfuehrung: 'Schulterbreit hinstellen, Arme nach vorne nehmen. Hüfte nach hinten und unten setzen, bis die Oberschenkel etwa waagerecht sind. Kräftig wieder aufrichten.',
    technik: ['Knie zeigen in Richtung der Zehen', 'Fersen bleiben am Boden', 'Rücken bleibt gerade'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1, progression_id: 'goblet_kniebeuge',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Einstieg in die Beinkraft für alle Sportarten
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'goblet_kniebeuge', name_de: 'Goblet-Kniebeuge mit Kurzhantel',
    ausfuehrung: 'Eine Kurzhantel senkrecht vor der Brust halten. In die tiefe Kniebeuge gehen, die Ellenbogen zeigen nach unten. Aus der Tiefe kraftvoll aufstehen.',
    technik: ['Brust bleibt aufgerichtet', 'Gewicht über der Fußmitte'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1, regression_id: 'kniebeuge_koerpergewicht', progression_id: 'langhantel_kniebeuge',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: lernt das Kniebeugen-Muster mit Last, Vorstufe zur Langhantel
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'langhantel_kniebeuge', name_de: 'Kniebeuge mit Langhantel',
    ausfuehrung: 'Die Langhantel liegt auf dem oberen Rücken. Kontrolliert in die Kniebeuge gehen, bis die Oberschenkel mindestens waagerecht sind. Mit fester Rumpfspannung nach oben drücken.',
    technik: ['Vor jeder Wiederholung tief einatmen und Bauch anspannen', 'Knie nicht nach innen fallen lassen', 'Immer 1–3 Wiederholungen in Reserve'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['knie', 'huefte', 'ruecken'],
    schwierigkeit: 2, voraussetzung: 'Saubere Goblet-Kniebeuge', regression_id: 'goblet_kniebeuge',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: Beinkraft treibt Schlag, Tritt, Wurf und Ausheben; BJJ etwas weniger abhängig
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'frontkniebeuge', name_de: 'Frontkniebeuge mit Langhantel',
    ausfuehrung: 'Die Langhantel liegt vorne auf den Schultern, die Ellenbogen zeigen nach vorne. Aufrecht in die Kniebeuge gehen. Aus der Tiefe kraftvoll aufstehen.',
    technik: ['Ellenbogen hoch halten', 'Oberkörper bleibt aufrecht', 'Immer Wiederholungen in Reserve'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['knie', 'huefte', 'ruecken', 'handgelenk'],
    schwierigkeit: 3, voraussetzung: 'Sichere Kniebeuge mit Langhantel und bewegliche Handgelenke', regression_id: 'goblet_kniebeuge',
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 1), // Grund: aufrechte Last vorne ähnelt dem Heben eines Gegners
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'kreuzheben_kettlebell', name_de: 'Kreuzheben mit Kettlebell',
    ausfuehrung: 'Die Kettlebell steht zwischen den Füßen. Hüfte nach hinten schieben, mit geradem Rücken greifen. Durch Strecken von Hüfte und Knien aufrichten.',
    technik: ['Rücken bleibt neutral', 'Die Bewegung kommt aus der Hüfte'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Kettlebell'], belastete_regionen: ['ruecken', 'huefte'],
    schwierigkeit: 1, progression_id: 'kreuzheben_langhantel',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: lernt das Hüftbeugen sicher
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'kreuzheben_langhantel', name_de: 'Kreuzheben mit Langhantel',
    ausfuehrung: 'Die Stange liegt über der Fußmitte. Mit geradem Rücken greifen und Spannung aufbauen. Die Stange nah am Körper nach oben ziehen, bis Hüfte und Knie gestreckt sind.',
    technik: ['Stange schleift fast an den Beinen', 'Nicht ins Hohlkreuz lehnen', 'Immer 1–3 Wiederholungen in Reserve'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['ruecken', 'huefte', 'knie'],
    gegenanzeigen: ['ruecken', 'huefte'],
    schwierigkeit: 2, voraussetzung: 'Sauberes Kreuzheben mit Kettlebell', regression_id: 'kreuzheben_kettlebell',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: hintere Kette für Schlagkraft, Ausheben, Würfe und Haltungen am Boden
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'rumaenisches_kreuzheben_kurzhanteln', name_de: 'Rumänisches Kreuzheben mit Kurzhanteln',
    ausfuehrung: 'Mit leicht gebeugten Knien stehen, Kurzhanteln vor den Oberschenkeln. Die Hüfte weit nach hinten schieben, bis die Rückseite der Beine spannt. Hüfte wieder nach vorne bringen.',
    technik: ['Knie bleiben fast gleich gebeugt', 'Hanteln nah an den Beinen'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['ruecken', 'huefte'],
    schwierigkeit: 1, progression_id: 'rumaenisches_kreuzheben_langhantel',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: kräftigt die Oberschenkelrückseite für alle
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'rumaenisches_kreuzheben_langhantel', name_de: 'Rumänisches Kreuzheben mit Langhantel',
    ausfuehrung: 'Die Langhantel vor den Oberschenkeln halten. Mit fast gestreckten Knien die Hüfte nach hinten schieben und die Stange bis knapp unter die Knie senken. Mit der Hüfte nach vorne zurückkommen.',
    technik: ['Rücken bleibt gerade', 'Bewegung endet, wenn der Rücken rund würde'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['ruecken', 'huefte'],
    schwierigkeit: 2, regression_id: 'rumaenisches_kreuzheben_kurzhanteln',
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 1), // Grund: Hüftstreckung für Ausheben und Würfe
    evidenz: 'kraft_beine_beidbeinig',
  }),
  ex({
    id: 'wandsitzen', name_de: 'Wandsitzen',
    ausfuehrung: 'Mit dem Rücken an einer Wand in die Sitzposition rutschen, die Knie etwa im rechten Winkel. Die Position ruhig halten. Gleichmäßig weiteratmen.',
    technik: ['Knie über den Füßen', 'Ganzer Rücken an der Wand'],
    methoden: ['isometrie_halten', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['knie'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: einfache Haltekraft der Beine ohne Gerät
    evidenz: 'isometrie',
  }),

  // ── Beine einbeinig ────────────────────────────────────────────────
  ex({
    id: 'ausfallschritt_rueckwaerts', name_de: 'Ausfallschritt rückwärts',
    ausfuehrung: 'Aus dem Stand einen großen Schritt nach hinten machen und das hintere Knie Richtung Boden senken. Über das vordere Bein zurück in den Stand drücken. Seiten abwechseln.',
    technik: ['Vorderes Knie bleibt über dem Fuß', 'Oberkörper aufrecht'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1, progression_id: 'ausfallschritt_kurzhanteln',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: einbeinige Grundkraft für alle
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'ausfallschritt_kurzhanteln', name_de: 'Ausfallschritt rückwärts mit Kurzhanteln',
    ausfuehrung: 'Mit einer Kurzhantel in jeder Hand einen großen Schritt nach hinten machen. Das hintere Knie kontrolliert absenken. Kräftig über das vordere Bein zurückdrücken.',
    technik: ['Gleichgewicht vor Gewicht', 'Knie nicht nach innen'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 2, regression_id: 'ausfallschritt_rueckwaerts', progression_id: 'bulgarische_kniebeuge',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Schlagsportler kämpfen in Schrittstellung und stoßen sich einbeinig ab
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'bulgarische_kniebeuge_ohne', name_de: 'Bulgarische Split-Kniebeuge ohne Gewicht',
    ausfuehrung: 'Den hinteren Fuß auf eine Bank legen. Mit dem vorderen Bein langsam in die Tiefe gehen. Über die Ferse des vorderen Fußes wieder hochdrücken.',
    technik: ['Vorderer Fuß weit genug vorne', 'Hüfte bleibt gerade'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1, progression_id: 'bulgarische_kniebeuge',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: einbeinige Kraft ohne Gerät
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'bulgarische_kniebeuge', name_de: 'Bulgarische Split-Kniebeuge mit Kurzhanteln',
    ausfuehrung: 'Den hinteren Fuß auf eine Bank legen, in jeder Hand eine Kurzhantel. Kontrolliert tief gehen. Kraftvoll über das vordere Bein aufrichten.',
    technik: ['Langsam ablassen, zügig hoch', 'Immer Wiederholungen in Reserve'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 2, voraussetzung: 'Saubere Ausführung ohne Gewicht', regression_id: 'bulgarische_kniebeuge_ohne',
    sport_relevanz: R(2, 2, 2, 2, 2, 1, 1), // Grund: schwere einbeinige Kraft für Abdruck und Schussangriff
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'aufsteigen_bank', name_de: 'Aufsteigen auf eine Bank mit Kurzhanteln',
    ausfuehrung: 'Vor einer stabilen Bank stehen, in jeder Hand eine Kurzhantel. Einen Fuß aufsetzen und nur mit diesem Bein hochsteigen. Langsam wieder absteigen.',
    technik: ['Nicht mit dem unteren Bein abstoßen', 'Knie über dem Fuß'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: kniefreundliche einbeinige Kraft
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'einbeiniges_kreuzheben_ohne', name_de: 'Einbeiniges Kreuzheben ohne Gewicht',
    ausfuehrung: 'Auf einem Bein stehen. Den Oberkörper nach vorne neigen und das freie Bein gestreckt nach hinten heben. Langsam zurück in den Stand.',
    technik: ['Hüfte bleibt waagerecht', 'Standknie leicht gebeugt'],
    methoden: ['kraft_grundlage', 'mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['huefte', 'sprunggelenk'],
    gegenanzeigen: ['huefte', 'ruecken'],
    schwierigkeit: 1, progression_id: 'einbeiniges_kreuzheben_kurzhantel',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Gleichgewicht und Oberschenkelrückseite
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'einbeiniges_kreuzheben_kurzhantel', name_de: 'Einbeiniges Kreuzheben mit Kurzhantel',
    ausfuehrung: 'Eine Kurzhantel in der Hand gegenüber dem Standbein halten. Den Oberkörper nach vorne neigen, das freie Bein geht nach hinten. Über die Hüfte wieder aufrichten.',
    technik: ['Rücken gerade', 'Langsam und kontrolliert'],
    methoden: ['kraft_grundlage'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['ruecken', 'huefte', 'sprunggelenk'],
    gegenanzeigen: ['ruecken', 'huefte'],
    schwierigkeit: 2, regression_id: 'einbeiniges_kreuzheben_ohne',
    sport_relevanz: R(2, 1, 2, 2, 1, 1, 1), // Grund: Standstabilität auf einem Bein, wichtig für Tritte und Beinarbeit
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'seitlicher_ausfallschritt', name_de: 'Seitlicher Ausfallschritt',
    ausfuehrung: 'Breit stehen und das Gewicht auf ein Bein verlagern, dieses beugen. Das andere Bein bleibt gestreckt. Zurück zur Mitte und Seite wechseln.',
    technik: ['Gesäß nach hinten schieben', 'Fersen am Boden'],
    methoden: ['kraft_grundlage', 'mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 1, 2, 1, 1), // Grund: seitliche Kraft und Adduktoren für Ringen und MMA
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'einbeinige_kniebeuge_bank', name_de: 'Einbeinige Kniebeuge auf eine Bank',
    ausfuehrung: 'Vor einer Bank auf einem Bein stehen, das andere Bein nach vorne halten. Langsam absetzen, bis das Gesäß die Bank berührt. Nur mit dem Standbein wieder aufstehen.',
    technik: ['Knie nicht nach innen', 'Arme nach vorne als Gegengewicht'],
    methoden: ['kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 3, voraussetzung: 'Sichere bulgarische Split-Kniebeuge', regression_id: 'bulgarische_kniebeuge_ohne',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: hohe einbeinige Kraft ohne Gerät
    evidenz: 'kraft_einbeinig',
  }),
  ex({
    id: 'kosaken_kniebeuge', name_de: 'Kosaken-Kniebeuge',
    ausfuehrung: 'Sehr breit stehen. Auf ein Bein tief absetzen, das andere Bein bleibt gestreckt mit der Fußspitze nach oben. Über die Mitte auf die andere Seite wechseln.',
    technik: ['Nur so tief wie sauber möglich', 'Ferse des Beugebeins bleibt unten'],
    methoden: ['mobilitaet', 'kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 2, regression_id: 'seitlicher_ausfallschritt',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Hüftbeweglichkeit unter Last
    evidenz: 'beweglichkeit',
  }),

  // ── Hüftstreckung isoliert und Oberschenkelrückseite ───────────────
  ex({
    id: 'hueftheben', name_de: 'Hüftheben (Glute Bridge)',
    ausfuehrung: 'In Rückenlage die Füße nah am Gesäß aufstellen. Die Hüfte anheben, bis Knie, Hüfte und Schultern eine Linie bilden. Langsam wieder absenken.',
    technik: ['Gesäß oben fest anspannen', 'Nicht ins Hohlkreuz drücken'],
    methoden: ['kraft_grundlage', 'isometrie_halten'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    gegenanzeigen: [],
    schwierigkeit: 1, progression_id: 'einbeiniges_hueftheben',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: schonende Ergänzung für die Hüftstreckung
    evidenz: 'hueftstreckung_isoliert',
  }),
  ex({
    id: 'einbeiniges_hueftheben', name_de: 'Einbeiniges Hüftheben',
    ausfuehrung: 'In Rückenlage einen Fuß aufstellen, das andere Bein gestreckt anheben. Die Hüfte über das Standbein nach oben drücken. Kurz halten und absenken.',
    technik: ['Becken bleibt gerade', 'Druck über die Ferse'],
    methoden: ['kraft_grundlage', 'isometrie_halten'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    schwierigkeit: 1, regression_id: 'hueftheben', progression_id: 'hip_thrust_langhantel',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Ergänzung für einseitige Hüftkraft
    evidenz: 'hueftstreckung_isoliert',
  }),
  ex({
    id: 'hip_thrust_langhantel', name_de: 'Hip Thrust mit Langhantel',
    ausfuehrung: 'Mit dem oberen Rücken an einer Bank lehnen, die Langhantel liegt gepolstert auf der Hüfte. Die Hüfte nach oben strecken, bis der Oberkörper waagerecht ist. Kontrolliert absenken.',
    technik: ['Kinn leicht zur Brust', 'Oben kurz halten'],
    methoden: ['kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['huefte'],
    schwierigkeit: 2, regression_id: 'einbeiniges_hueftheben',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: nur Ergänzung – überträgt kaum auf Sprung und Kniebeuge
    evidenz: 'hueftstreckung_isoliert',
  }),
  ex({
    id: 'nordic_teil', name_de: 'Nordic Hamstring Curl, halbe Strecke',
    ausfuehrung: 'Kniend die Fersen von einem Partner festhalten lassen oder unter einem festen Gegenstand verhaken. Den Oberkörper gerade langsam nach vorne sinken lassen, so weit es kontrolliert geht. Mit den Händen abfangen und zurück.',
    technik: ['Hüfte gestreckt lassen', 'So langsam wie möglich nach vorne'],
    methoden: ['kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['knie'],
    schwierigkeit: 1, voraussetzung: 'Partner oder fester Halt für die Füße', progression_id: 'nordic_hamstring',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Einstieg in den Oberschenkel-Schutz
    evidenz: 'schutz_oberschenkel',
  }),
  ex({
    id: 'nordic_hamstring', name_de: 'Nordic Hamstring Curl',
    ausfuehrung: 'Kniend die Fersen festhalten lassen. Mit gestrecktem Körper so langsam wie möglich nach vorne sinken. Am Boden mit den Händen abfangen und mit kleinem Abdruck zurück.',
    technik: ['Gegen das Fallen arbeiten', 'Nur wenige Wiederholungen, saubere Ausführung'],
    methoden: ['kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['knie'],
    schwierigkeit: 2, voraussetzung: 'Partner oder fester Halt für die Füße', regression_id: 'nordic_teil',
    sport_relevanz: R(1, 1, 2, 2, 1, 1, 1), // Grund: hohe Tritte dehnen die Oberschenkelrückseite stark
    evidenz: 'schutz_oberschenkel',
  }),

  // ── Gewichtheben und explosive Hüftstreckung ────────────────────────
  ex({
    id: 'umsetzen_hang', name_de: 'Umsetzen aus dem Hang mit Langhantel (Hang Power Clean)',
    ausfuehrung: 'Die Langhantel über den Knien halten. Explosiv Hüfte, Knie und Sprunggelenke strecken und die Stange hochziehen. Unter die Stange kommen und sie vorne auf den Schultern fangen.',
    technik: ['Arme ziehen erst nach der Hüftstreckung', 'Stange nah am Körper', 'Aufhören, sobald das Tempo sinkt'],
    methoden: ['schnellkraft_kontrast'], ausruestung: ['Langhantel'], belastete_regionen: ['ruecken', 'knie', 'handgelenk', 'schulter'],
    schwierigkeit: 3, voraussetzung: 'Technik vorher mit Trainer gelernt', regression_id: 'hochziehen_hang', geeignet_jugendliche: false,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 1), // Grund: explosive Hüftstreckung wie beim Ausheben und Werfen
    evidenz: 'gewichtheben',
  }),
  ex({
    id: 'hochziehen_hang', name_de: 'Explosives Hochziehen aus dem Hang mit Langhantel',
    ausfuehrung: 'Die Langhantel über den Knien halten. Explosiv die Hüfte strecken und die Stange bis zur Brust hochziehen. Kontrolliert absenken.',
    technik: ['Kraft kommt aus den Beinen', 'Ellenbogen hoch und außen'],
    methoden: ['schnellkraft_kontrast'], ausruestung: ['Langhantel'], belastete_regionen: ['ruecken', 'schulter'],
    schwierigkeit: 2, progression_id: 'umsetzen_hang', geeignet_jugendliche: false,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 1), // Grund: einfache Vorstufe zum Umsetzen
    evidenz: 'gewichtheben',
  }),
  ex({
    id: 'kurzhantel_reissen', name_de: 'Einarmiges Reißen mit Kurzhantel',
    ausfuehrung: 'Die Kurzhantel zwischen den Beinen halten. Explosiv die Hüfte strecken und die Hantel in einem Zug über den Kopf führen. Oben stabil halten und kontrolliert absenken.',
    technik: ['Arm bleibt nah am Körper', 'Oben mit gestrecktem Arm fixieren'],
    methoden: ['schnellkraft_kontrast'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['ruecken', 'schulter'],
    schwierigkeit: 2, geeignet_jugendliche: false,
    sport_relevanz: R(1, 2, 1, 1, 1, 1, 1), // Grund: explosive Ganzkörperstreckung mit wenig Gerät
    evidenz: 'gewichtheben',
  }),
  ex({
    id: 'kettlebell_swing', name_de: 'Kettlebell Swing',
    ausfuehrung: 'Die Kettlebell mit beiden Händen zwischen den Beinen nach hinten schwingen. Die Hüfte explosiv nach vorne strecken, sodass die Kettlebell bis auf Brusthöhe schwingt. Wieder in die Hüfte zurückfallen lassen.',
    technik: ['Bewegung aus der Hüfte, nicht aus den Armen', 'Oben Gesäß und Bauch anspannen'],
    methoden: ['schnellkraft_kontrast', 'kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['Kettlebell'], belastete_regionen: ['ruecken', 'huefte'],
    schwierigkeit: 2, voraussetzung: 'Sauberes Kreuzheben mit Kettlebell', regression_id: 'kreuzheben_kettlebell',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: schnelle Hüftstreckung und Ausdauer, aber nur schwach belegt
    evidenz: 'kettlebell',
  }),

  // ── Oberkörper Druck ──────────────────────────────────────────────
  ex({
    id: 'liegestuetz_erhoeht', name_de: 'Liegestütz mit erhöhten Händen',
    ausfuehrung: 'Die Hände auf eine Bank oder Tischkante setzen. Den Körper gerade halten und die Brust zur Kante senken. Kräftig wegdrücken.',
    technik: ['Körper wie ein Brett', 'Ellenbogen etwa 45 Grad vom Körper'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 1, progression_id: 'liegestuetz',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Einstieg in die Druckkraft
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'liegestuetz', name_de: 'Liegestütz',
    ausfuehrung: 'Hände etwas breiter als schulterbreit aufsetzen, Körper gerade. Die Brust bis knapp über den Boden senken. Kräftig nach oben drücken.',
    technik: ['Bauch und Gesäß fest', 'Volle Bewegung'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 1, regression_id: 'liegestuetz_erhoeht', progression_id: 'liegestuetz_band',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Druckkraft für Schläge; im Grappling für Abstand halten
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'liegestuetz_fuesse_erhoeht', name_de: 'Liegestütz mit erhöhten Füßen',
    ausfuehrung: 'Die Füße auf eine Bank legen, die Hände am Boden. Den geraden Körper absenken, bis die Brust fast den Boden berührt. Kräftig hochdrücken.',
    technik: ['Nicht durchhängen', 'Kontrolliert ablassen'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 2, regression_id: 'liegestuetz',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: schwerere Druckkraft ohne Gerät
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'liegestuetz_band', name_de: 'Liegestütz mit Widerstandsband',
    ausfuehrung: 'Ein Widerstandsband über den Rücken legen und die Enden unter den Händen festhalten. Liegestütz wie gewohnt ausführen. Das Band macht den oberen Teil schwerer.',
    technik: ['Band liegt über den Schulterblättern', 'Saubere Wiederholungen mit Reserve'],
    methoden: ['kraft_grundlage', 'maximalkraft_schwer'], ausruestung: ['Widerstandsband'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 2, regression_id: 'liegestuetz',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: bringt laut Studie ähnlich viel Kraft wie Bankdrücken
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'bankdruecken_kurzhanteln', name_de: 'Bankdrücken mit Kurzhanteln',
    ausfuehrung: 'Auf einer Bank liegen, die Kurzhanteln über der Brust. Die Hanteln kontrolliert seitlich der Brust absenken. Kräftig nach oben drücken.',
    technik: ['Schulterblätter zusammen', 'Füße fest am Boden'],
    methoden: ['kraft_grundlage', 'maximalkraft_schwer'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['schulter'],
    schwierigkeit: 1, progression_id: 'bankdruecken_langhantel',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Druckkraft mit freier Bewegung der Arme
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'bankdruecken_langhantel', name_de: 'Bankdrücken mit Langhantel',
    ausfuehrung: 'Auf der Bank liegen, die Stange etwas breiter als schulterbreit greifen. Kontrolliert zur unteren Brust senken. Kraftvoll nach oben drücken.',
    technik: ['Mit Sicherung oder Partner üben', 'Immer 1–3 Wiederholungen in Reserve'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['schulter', 'ellenbogen'],
    gegenanzeigen: ['schulter'],
    schwierigkeit: 2, voraussetzung: 'Sicheres Bankdrücken mit Kurzhanteln', regression_id: 'bankdruecken_kurzhanteln',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: am besten belegte Übung für schnelle Armbewegungen; Schlagkraft hängt mit ihr zusammen
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'bankdruecken_einarmig', name_de: 'Einarmiges Bankdrücken mit Kurzhantel',
    ausfuehrung: 'Auf der Bank liegen, nur eine Kurzhantel halten. Die Hantel absenken und hochdrücken, ohne dass sich der Körper verdreht. Danach die Seite wechseln.',
    technik: ['Rumpf gegen das Verdrehen anspannen', 'Freie Hand an der Bank'],
    methoden: ['kraft_grundlage', 'rumpf_anti_rotation'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['schulter'],
    schwierigkeit: 2, regression_id: 'bankdruecken_kurzhanteln',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: einseitiges Drücken wie beim Schlag, mit Rumpfstabilität
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'schulterdruecken_kurzhanteln', name_de: 'Schulterdrücken mit Kurzhanteln',
    ausfuehrung: 'Stehend die Kurzhanteln auf Schulterhöhe halten. Nach oben drücken, bis die Arme gestreckt sind. Kontrolliert zurück zu den Schultern.',
    technik: ['Kein Hohlkreuz', 'Bauch fest'],
    methoden: ['kraft_grundlage'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['schulter'],
    schwierigkeit: 1, progression_id: 'schulterdruecken_langhantel',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: allgemeine Schulterkraft
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'schulterdruecken_langhantel', name_de: 'Schulterdrücken stehend mit Langhantel',
    ausfuehrung: 'Die Langhantel vorne auf den Schultern halten. Mit fester Rumpfspannung senkrecht nach oben drücken. Kontrolliert zurück.',
    technik: ['Kopf kurz zurücknehmen, dann wieder unter die Stange', 'Gesäß anspannen'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['schulter', 'ruecken'],
    schwierigkeit: 2, regression_id: 'schulterdruecken_kurzhanteln',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Schulterkraft; für Schlagen weniger direkt als Bankdrücken
    evidenz: 'kraft_oberkoerper_druck',
  }),
  ex({
    id: 'landmine_stoss', name_de: 'Einarmiger Landmine-Stoß mit Langhantel',
    ausfuehrung: 'Ein Ende der Langhantel steht in einer Ecke, das andere Ende in einer Hand auf Schulterhöhe. Aus der Kampfstellung die Stange schräg nach vorne oben stoßen und dabei die Hüfte mitdrehen. Kontrolliert zurück.',
    technik: ['Kraft kommt aus dem hinteren Bein', 'Schnell stoßen, langsam zurück'],
    methoden: ['kraft_grundlage', 'schnellkraft_kontrast', 'rotation_explosiv'], ausruestung: ['Langhantel'], belastete_regionen: ['schulter'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 0, 0, 0), // Grund: ähnelt einer geraden Hand; für reine Grappler ohne Bezug
    evidenz: 'kraft_oberkoerper_druck',
  }),

  // ── Oberkörper Zug ────────────────────────────────────────────────
  ex({
    id: 'klimmzug_negativ', name_de: 'Klimmzug nur absenken (negativ)',
    ausfuehrung: 'Mit Hilfe einer Bank oder eines Sprungs in die obere Position kommen. Langsam in drei bis fünf Sekunden ablassen. Wieder nach oben steigen und wiederholen.',
    technik: ['Gleichmäßig langsam', 'Schultern aktiv halten'],
    methoden: ['kraft_grundlage'], ausruestung: ['Klimmzugstange'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 1, progression_id: 'klimmzug',
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: Einstieg in die Zugkraft
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'klimmzug_band', name_de: 'Klimmzug mit Widerstandsband als Hilfe',
    ausfuehrung: 'Ein Widerstandsband an der Stange befestigen und einen Fuß oder ein Knie hineinstellen. Bis das Kinn über der Stange ist hochziehen. Kontrolliert ablassen.',
    technik: ['Volle Bewegung', 'Weniger Band, sobald es leichter wird'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Klimmzugstange', 'Widerstandsband'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 1, progression_id: 'klimmzug',
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: Zugkraft mit Hilfe
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'klimmzug', name_de: 'Klimmzug',
    ausfuehrung: 'An der Stange hängen, Hände etwa schulterbreit. Hochziehen, bis das Kinn über der Stange ist. Kontrolliert ganz ablassen.',
    technik: ['Nicht schwingen', 'Schulterblätter zuerst nach unten ziehen'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Klimmzugstange'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 2, regression_id: 'klimmzug_negativ', progression_id: 'klimmzug_gewicht',
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: Zugkraft für Clinch und Grappling
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'klimmzug_gewicht', name_de: 'Klimmzug mit Zusatzgewicht',
    ausfuehrung: 'Eine Kurzhantel zwischen die Füße klemmen oder am Gürtel befestigen. Klimmzüge sauber ausführen. Nur so schwer, dass noch Wiederholungen in Reserve bleiben.',
    technik: ['Gewicht sicher befestigen', 'Volle Bewegung'],
    methoden: ['maximalkraft_schwer'], ausruestung: ['Klimmzugstange', 'Kurzhanteln'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 3, voraussetzung: 'Mindestens 8 saubere Klimmzüge', regression_id: 'klimmzug', geeignet_jugendliche: false,
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: maximale Zugkraft für Grappler
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'rudern_kurzhantel', name_de: 'Einarmiges Rudern mit Kurzhantel',
    ausfuehrung: 'Eine Hand und ein Knie auf einer Bank abstützen. Die Kurzhantel mit dem freien Arm zur Hüfte ziehen. Langsam wieder ablassen.',
    technik: ['Rücken gerade', 'Ellenbogen nah am Körper'],
    methoden: ['kraft_grundlage', 'maximalkraft_schwer'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['schulter'],
    schwierigkeit: 1, progression_id: 'rudern_langhantel',
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: Zugkraft für Clinch, Griffkampf und Kontrolle
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'rudern_langhantel', name_de: 'Vorgebeugtes Rudern mit Langhantel',
    ausfuehrung: 'Mit geradem Rücken nach vorne beugen, die Langhantel hängt unter den Schultern. Die Stange zum Bauch ziehen. Kontrolliert ablassen.',
    technik: ['Oberkörper bleibt ruhig', 'Schulterblätter zusammenziehen'],
    methoden: ['maximalkraft_schwer', 'kraft_grundlage'], ausruestung: ['Langhantel'], belastete_regionen: ['ruecken', 'schulter'],
    schwierigkeit: 2, regression_id: 'rudern_kurzhantel',
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: schwere Zugkraft für Grappler
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'rudern_band', name_de: 'Rudern mit Widerstandsband',
    ausfuehrung: 'Das Band auf Brusthöhe befestigen. Die Enden zum Körper ziehen, bis die Hände neben den Rippen sind. Langsam zurückgeben.',
    technik: ['Brust raus', 'Schultern nicht hochziehen'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['Widerstandsband'], belastete_regionen: ['schulter'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: Zugkraft ohne schweres Gerät
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'rudern_handtuch_tuer', name_de: 'Rudern mit Handtuch an der Tür',
    ausfuehrung: 'Ein Handtuch um einen sicheren Türgriff legen, beide Enden fassen und nach hinten lehnen. Den Körper zur Tür ziehen. Langsam zurücklehnen.',
    technik: ['Tür muss sicher geschlossen sein', 'Körper gerade', 'Je flacher, desto schwerer'],
    methoden: ['kraft_grundlage', 'griff_training'], ausruestung: ['Seil/Tuch'], belastete_regionen: ['schulter'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: Zug und Griff wie am Gegner
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'hammer_curl', name_de: 'Hammer Curl mit Kurzhanteln',
    ausfuehrung: 'Stehend die Kurzhanteln mit den Daumen nach vorne halten. Die Unterarme hochbeugen, die Oberarme bleiben ruhig. Langsam ablassen.',
    technik: ['Nicht schwingen', 'Langsam ablassen'],
    methoden: ['kraft_grundlage', 'griff_training'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['ellenbogen'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 1, 0, 1, 1, 1, 1), // Grund: Armbeuger halten den Gegner im Grappling; für Schlagsport kaum Nutzen
    evidenz: 'kraft_oberkoerper_zug',
  }),
  ex({
    id: 'schulterheben', name_de: 'Schulterheben mit Kurzhanteln (Shrug)',
    ausfuehrung: 'Stehend die Kurzhanteln neben dem Körper halten. Die Schultern gerade nach oben zu den Ohren ziehen. Kurz halten und langsam senken.',
    technik: ['Nicht kreisen', 'Arme bleiben gestreckt'],
    methoden: ['kraft_grundlage', 'griff_training'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['nacken'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 2, 2, 2, 1), // Grund: oberer Rücken und Nackenbasis für Clinch und Griffkampf
    evidenz: 'kraft_oberkoerper_zug',
  }),

  // ── Kontrastpaare (schwer, dann explosiv) ─────────────────────────
  ex({
    id: 'kontrast_kniebeuge_sprung', name_de: 'Kontrastpaar: Kniebeuge mit Langhantel, danach Strecksprünge',
    ausfuehrung: 'Zwei bis drei schwere Kniebeugen mit Reserve machen. Nach kurzer Pause drei bis fünf maximale Strecksprünge. Danach drei bis vier Minuten Pause.',
    technik: ['Sprünge mit voller Absicht', 'Aufhören, sobald die Sprünge niedriger werden'],
    methoden: ['schnellkraft_kontrast'], ausruestung: ['Langhantel'], belastete_regionen: ['knie', 'huefte', 'ruecken', 'sprunggelenk'],
    schwierigkeit: 3, voraussetzung: 'Sichere Kniebeuge mit Langhantel', regression_id: 'strecksprung', geeignet_jugendliche: false,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: verbindet Kraft und Explosivität der Beine
    evidenz: 'kontrast',
  }),
  ex({
    id: 'kontrast_kreuzheben_weitsprung', name_de: 'Kontrastpaar: Kreuzheben mit Kurzhanteln, danach Weitsprünge',
    ausfuehrung: 'Fünf saubere Wiederholungen Kreuzheben mit schweren Kurzhanteln. Danach drei maximale Standweitsprünge. Zwei bis drei Minuten Pause bis zum nächsten Durchgang.',
    technik: ['Weich landen', 'Volle Hüftstreckung beim Absprung'],
    methoden: ['schnellkraft_kontrast'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['ruecken', 'huefte', 'knie', 'sprunggelenk'],
    schwierigkeit: 2,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 1), // Grund: Hüftstreckung wie beim Schussangriff und Wurf
    evidenz: 'kontrast',
  }),
  ex({
    id: 'kontrast_bankdruecken_brustwurf', name_de: 'Kontrastpaar: Bankdrücken, danach Medizinball-Brustwurf',
    ausfuehrung: 'Drei schwere Wiederholungen Bankdrücken mit Reserve. Danach fünf explosive Brustwürfe mit dem Medizinball gegen die Wand. Drei Minuten Pause.',
    technik: ['Würfe so schnell wie möglich', 'Ball sofort wieder abstoßen'],
    methoden: ['schnellkraft_kontrast'], ausruestung: ['Langhantel', 'Medizinball'], belastete_regionen: ['schulter', 'ellenbogen'],
    gegenanzeigen: ['schulter'],
    schwierigkeit: 3, voraussetzung: 'Sicheres Bankdrücken mit Langhantel', regression_id: 'medizinball_brustwurf', geeignet_jugendliche: false,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Kraft und Schnelligkeit für Schläge
    evidenz: 'kontrast',
  }),
  ex({
    id: 'kontrast_liegestuetz', name_de: 'Kontrastpaar: Liegestütz mit Band, danach explosive Liegestütz',
    ausfuehrung: 'Fünf schwere Liegestütz mit Widerstandsband. Band ablegen und sofort drei bis fünf explosive Liegestütz. Zwei Minuten Pause.',
    technik: ['Explosiv abdrücken', 'Weich landen'],
    methoden: ['schnellkraft_kontrast'], ausruestung: ['Widerstandsband'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 2, regression_id: 'explosive_liegestuetz_erhoeht',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Druckkraft und Schnelligkeit ohne Langhantel
    evidenz: 'kontrast',
  }),
];
