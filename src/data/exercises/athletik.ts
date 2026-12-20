// Übungsbibliothek – Athletik: Sprünge, Würfe, Rotation, Rumpf, Halten, Griff, Nacken, Schutzübungen.
// Relevanz-Reihenfolge in R(): Boxen, MMA, Kickboxen, Muay Thai, Ringen, Judo, BJJ.

import { ex, R, type Exercise } from './types';

export const ATHLETIK: Exercise[] = [
  // ── Sprünge (Beine) ───────────────────────────────────────────────
  ex({
    id: 'strecksprung', name_de: 'Strecksprung aus dem Stand',
    ausfuehrung: 'Schulterbreit stehen, kurz in die Hocke gehen und mit Armschwung maximal hochspringen. Weich auf den Fußballen landen. Kurz sammeln, dann der nächste Sprung.',
    technik: ['Knie zeigen bei der Landung nach vorne', 'Jeder Sprung mit voller Absicht'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['knie', 'sprunggelenk'],
    schwierigkeit: 1, progression_id: 'hocksprung',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: Beinexplosivität für Schlag, Tritt, Schussangriff und Wurf
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'hocksprung', name_de: 'Hocksprung',
    ausfuehrung: 'Aus dem Stand hochspringen und die Knie in der Luft zur Brust ziehen. Beine vor der Landung wieder strecken. Weich landen und kurz sammeln.',
    technik: ['Landung leise', 'Nur so viele, wie die Höhe gehalten wird'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['knie', 'sprunggelenk'],
    schwierigkeit: 2, regression_id: 'strecksprung',
    sport_relevanz: R(1, 2, 1, 2, 1, 1, 1), // Grund: schnelles Hochziehen der Knie, auch für Kniestöße
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'kastensprung', name_de: 'Sprung auf einen Kasten (Box Jump)',
    ausfuehrung: 'Vor einem stabilen Kasten oder einer Stufe stehen. Mit Armschwung hinaufspringen und weich oben landen. Herunter steigen, nicht springen.',
    technik: ['Kasten niedrig genug wählen', 'Oben ganz aufrichten'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['knie', 'sprunggelenk'],
    schwierigkeit: 1, voraussetzung: 'Stabiler Kasten oder Stufe',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: Explosivität mit geringer Landebelastung
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'standweitsprung', name_de: 'Standweitsprung',
    ausfuehrung: 'Aus dem Stand mit Armschwung so weit wie möglich nach vorne springen. Beidbeinig weich landen. Zurückgehen und neu ansetzen.',
    technik: ['Hüfte beim Absprung ganz strecken', 'Landung halten'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['knie', 'sprunggelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: waagerechter Abdruck wie beim Angriffsschritt
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'seitliche_spruenge', name_de: 'Seitliche Sprünge über eine Linie',
    ausfuehrung: 'Beidbeinig schnell seitlich über eine Linie hin und her springen. Kurzer Bodenkontakt. Oberkörper bleibt ruhig.',
    technik: ['Auf den Fußballen bleiben', 'Kurze Serien von 10–20 Sekunden'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk', 'knie'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: schnelle Seitwärtsbewegung für die Beinarbeit
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'skater_spruenge', name_de: 'Eisschnellläufer-Sprünge (Skater)',
    ausfuehrung: 'Von einem Bein seitlich auf das andere springen und dort stabil landen. Das freie Bein schwingt hinter dem Standbein. Sofort zur anderen Seite abspringen.',
    technik: ['Landung kurz halten', 'Knie über dem Fuß'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk', 'knie', 'huefte'],
    schwierigkeit: 1, progression_id: 'einbeinige_spruenge',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: einbeiniger Seitabdruck für Winkel und Ausweichen
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'einbeinige_spruenge', name_de: 'Einbeinige Sprünge auf der Stelle',
    ausfuehrung: 'Auf einem Bein stehen und mehrmals hintereinander hochspringen. Kurzer, federnder Bodenkontakt. Danach das Bein wechseln.',
    technik: ['Knie fällt nicht nach innen', 'Wenige saubere Sprünge'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk', 'knie'],
    schwierigkeit: 2, regression_id: 'skater_spruenge',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: einbeinige Reaktivkraft
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'niedersprung', name_de: 'Niedersprung mit sofortigem Absprung (Drop Jump)',
    ausfuehrung: 'Von einer niedrigen Stufe heruntersteigen und beidbeinig landen. Sofort so schnell und hoch wie möglich wieder abspringen. Nach jedem Sprung ganz erholen.',
    technik: ['Bodenkontakt so kurz wie möglich', 'Stufe niedrig, etwa 20–40 cm'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['knie', 'sprunggelenk'],
    schwierigkeit: 3, voraussetzung: 'Mehrere Wochen Sprungtraining ohne Beschwerden', regression_id: 'kastensprung', geeignet_jugendliche: false,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: sehr reaktiv; nur für Fortgeschrittene als Ergänzung
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'sprungkniebeuge_kurzhanteln', name_de: 'Sprungkniebeuge mit leichten Kurzhanteln',
    ausfuehrung: 'Leichte Kurzhanteln neben dem Körper halten. In eine halbe Kniebeuge gehen und explosiv hochspringen. Weich landen und kurz sammeln.',
    technik: ['Leichte Last, hohe Geschwindigkeit', 'Aufhören, sobald die Höhe sinkt'],
    methoden: ['schnellkraft_kontrast', 'plyometrie'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['knie', 'huefte', 'sprunggelenk'],
    schwierigkeit: 2, regression_id: 'strecksprung',
    sport_relevanz: R(1, 2, 1, 1, 2, 1, 1), // Grund: Sprungkraft mit leichter Last
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'kniestoss_spruenge', name_de: 'Kniestoß-Sprünge im Wechsel',
    ausfuehrung: 'Aus der Kampfstellung abspringen und ein Knie explosiv nach oben vorne stoßen. Landen und sofort mit dem anderen Knie wiederholen. Die Hände führen wie im Clinch nach unten.',
    technik: ['Hüfte nach vorne schieben', 'Kurze Serien, volles Tempo'],
    methoden: ['plyometrie', 'runden_hiit'], ausruestung: ['keine'], belastete_regionen: ['knie', 'sprunggelenk', 'huefte'],
    schwierigkeit: 2,
    sport_relevanz: R(0, 1, 1, 2, 0, 0, 0), // Grund: Kniestoß-Mechanik im Muay Thai
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'seilspringen', name_de: 'Seilspringen',
    ausfuehrung: 'Locker auf den Fußballen über das Seil springen. Das Seil kommt aus den Handgelenken. Tempo und Dauer je nach Methode wählen.',
    technik: ['Kleine Sprünge', 'Ellenbogen nah am Körper'],
    methoden: ['plyometrie', 'grundlagenausdauer', 'runden_hiit'], ausruestung: ['Springseil'], belastete_regionen: ['sprunggelenk'],
    schwierigkeit: 1, progression_id: 'seilspringen_doppel',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Fußarbeit und Ausdauer, fester Teil im Schlagsport
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'seilspringen_doppel', name_de: 'Seilspringen mit Doppeldurchschlag',
    ausfuehrung: 'Etwas höher springen und das Seil pro Sprung zweimal durchschwingen. Zwischendurch normale Sprünge einbauen. Kurze Serien.',
    technik: ['Schnelle Handgelenke', 'Körper bleibt gerade'],
    methoden: ['plyometrie', 'runden_hiit'], ausruestung: ['Springseil'], belastete_regionen: ['sprunggelenk', 'knie'],
    schwierigkeit: 3, regression_id: 'seilspringen',
    sport_relevanz: R(2, 1, 2, 2, 1, 1, 0), // Grund: hohe Fußreaktivität für Schlagsportler
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'pogo_hopser', name_de: 'Pogo-Hopser auf dem Vorfuß',
    ausfuehrung: 'Mit fast gestreckten Knien schnell und federnd auf den Fußballen hüpfen. Die Fersen berühren den Boden nicht. Kurze Serien.',
    technik: ['Steife Sprunggelenke', 'Kurzer Bodenkontakt'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: federnde Fußarbeit
    evidenz: 'plyometrie_beine',
  }),
  ex({
    id: 'skippings', name_de: 'Skippings (Kniehebelauf auf der Stelle)',
    ausfuehrung: 'Auf der Stelle schnell laufen und die Knie bis auf Hüfthöhe heben. Die Arme schwingen mit. Kurze, schnelle Serien.',
    technik: ['Auf den Fußballen', 'Aufrecht bleiben'],
    methoden: ['plyometrie', 'runden_hiit'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk', 'knie'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 0), // Grund: Aufwärmen und Schnelligkeit der Beine
    evidenz: 'plyometrie_beine',
  }),

  // ── Oberkörper explosiv ──────────────────────────────────────────
  ex({
    id: 'explosive_liegestuetz_erhoeht', name_de: 'Explosive Liegestütz mit Händen auf einer Bank',
    ausfuehrung: 'Hände auf eine Bank setzen, den Körper gerade halten. Die Brust absenken und so explosiv wegdrücken, dass die Hände kurz abheben. Weich zurück auf die Bank.',
    technik: ['Schnell nach oben', 'Körper bleibt gerade'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 1, progression_id: 'explosive_liegestuetz',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Einstieg in explosives Drücken
    evidenz: 'plyometrie_oberkoerper',
  }),
  ex({
    id: 'explosive_liegestuetz', name_de: 'Explosive Liegestütz',
    ausfuehrung: 'Aus der Liegestützposition die Brust absenken. So explosiv hochdrücken, dass die Hände vom Boden abheben. Weich landen und sofort die nächste Wiederholung.',
    technik: ['Handgelenke beim Landen locker', 'Aufhören, sobald das Tempo sinkt'],
    methoden: ['plyometrie', 'schnellkraft_kontrast'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 2, regression_id: 'explosive_liegestuetz_erhoeht', progression_id: 'klatsch_liegestuetz',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: schnelle Druckkraft für Schläge
    evidenz: 'plyometrie_oberkoerper',
  }),
  ex({
    id: 'klatsch_liegestuetz', name_de: 'Liegestütz mit Klatschen',
    ausfuehrung: 'Explosiv aus der Liegestützposition hochdrücken. In der Luft einmal in die Hände klatschen. Weich mit leicht gebeugten Armen landen.',
    technik: ['Nur bei sicherer Landung', 'Wenige Wiederholungen'],
    methoden: ['plyometrie'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter', 'ellenbogen'],
    schwierigkeit: 3, regression_id: 'explosive_liegestuetz',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: hohe Explosivität im Oberkörper
    evidenz: 'plyometrie_oberkoerper',
  }),
  ex({
    id: 'medizinball_brustwurf', name_de: 'Medizinball-Brustwurf gegen die Wand',
    ausfuehrung: 'In Kampfstellung vor einer Wand stehen. Den Medizinball explosiv von der Brust gegen die Wand stoßen. Fangen und sofort wieder werfen.',
    technik: ['Abdruck aus den Beinen', 'Ball schnell abgeben'],
    methoden: ['ballistik_medizinball', 'plyometrie'], ausruestung: ['Medizinball'], belastete_regionen: ['schulter'],
    schwierigkeit: 1, progression_id: 'medizinball_stoss_einarmig',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: explosives Drücken ohne Landebelastung für die Hände
    evidenz: 'plyometrie_oberkoerper',
  }),
  ex({
    id: 'medizinball_stoss_einarmig', name_de: 'Einarmiger Medizinball-Stoß aus der Kampfstellung',
    ausfuehrung: 'Den Medizinball auf einer Hand neben der Schulter halten. Mit Drehung aus Bein und Hüfte nach vorne stoßen wie bei einer geraden Hand. Seiten wechseln.',
    technik: ['Hinterer Fuß dreht mit', 'Ball leichter wählen als beim Brustwurf'],
    methoden: ['ballistik_medizinball', 'rotation_explosiv'], ausruestung: ['Medizinball'], belastete_regionen: ['schulter'],
    schwierigkeit: 2, regression_id: 'medizinball_brustwurf',
    sport_relevanz: R(2, 2, 2, 2, 0, 0, 0), // Grund: ähnelt der Schlagbewegung; für reine Grappler ohne Bezug
    evidenz: 'plyometrie_oberkoerper',
  }),
  ex({
    id: 'medizinball_ueberkopfwurf', name_de: 'Medizinball-Überkopfwurf nach vorne',
    ausfuehrung: 'Den Medizinball mit beiden Händen hinter den Kopf führen. Mit Schritt nach vorne explosiv werfen. Ball holen und wiederholen.',
    technik: ['Bauch fest, kein Hohlkreuz', 'Wurf aus dem ganzen Körper'],
    methoden: ['ballistik_medizinball'], ausruestung: ['Medizinball'], belastete_regionen: ['schulter', 'ruecken'],
    gegenanzeigen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: allgemeine Ganzkörper-Explosivität
    evidenz: 'plyometrie_oberkoerper',
  }),
  ex({
    id: 'medizinball_slam', name_de: 'Medizinball auf den Boden schmettern (Slam)',
    ausfuehrung: 'Den Ball über den Kopf heben und mit ganzer Kraft vor die Füße auf den Boden werfen. Dabei in die Knie gehen. Ball aufnehmen und wiederholen.',
    technik: ['Nicht prallenden Ball verwenden', 'Rücken beim Aufheben gerade'],
    methoden: ['ballistik_medizinball', 'runden_hiit', 'kraftausdauer_zirkel'], ausruestung: ['Medizinball'], belastete_regionen: ['schulter', 'ruecken'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 1, 1, 1, 1), // Grund: explosive Ganzkörperarbeit, gut für Runden
    evidenz: 'plyometrie_oberkoerper',
  }),
  ex({
    id: 'medizinball_rueckwaertswurf', name_de: 'Medizinball-Rückwärtswurf',
    ausfuehrung: 'Den Ball zwischen den Beinen halten, in die halbe Hocke gehen. Hüfte explosiv strecken und den Ball nach hinten über sich werfen. Nur mit viel Platz nach hinten.',
    technik: ['Kraft aus den Beinen', 'Rücken bleibt gerade beim Ausholen'],
    methoden: ['ballistik_medizinball', 'schnellkraft_kontrast'], ausruestung: ['Medizinball'], belastete_regionen: ['ruecken', 'huefte'],
    schwierigkeit: 2,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 1), // Grund: Streckmuster wie beim Ausheben und Überwurf
    evidenz: 'plyometrie_oberkoerper',
  }),

  // ── Rotation ────────────────────────────────────────────────────
  ex({
    id: 'medizinball_rotation_kniend', name_de: 'Medizinball-Rotationswurf im Kniestand',
    ausfuehrung: 'Seitlich zur Wand im Kniestand. Den Ball zur hinteren Hüfte führen und mit Drehung des Oberkörpers gegen die Wand werfen. Fangen und wiederholen.',
    technik: ['Drehung aus dem Rumpf', 'Hüfte bleibt stabil'],
    methoden: ['rotation_explosiv', 'ballistik_medizinball'], ausruestung: ['Medizinball'], belastete_regionen: ['ruecken'],
    schwierigkeit: 1, progression_id: 'medizinball_rotation_seitlich',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Einstieg in Rotationskraft
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'medizinball_rotation_seitlich', name_de: 'Seitlicher Medizinball-Rotationswurf gegen die Wand',
    ausfuehrung: 'Seitlich zur Wand stehen. Den Ball zur hinteren Hüfte führen und mit Drehung aus Füßen, Hüfte und Rumpf gegen die Wand werfen. Fangen und wiederholen, dann Seite wechseln.',
    technik: ['Hinterer Fuß dreht ein', 'Arme bleiben fast gestreckt'],
    methoden: ['rotation_explosiv', 'ballistik_medizinball'], ausruestung: ['Medizinball'], belastete_regionen: ['ruecken', 'huefte'],
    gegenanzeigen: ['ruecken'],
    schwierigkeit: 1, regression_id: 'medizinball_rotation_kniend', progression_id: 'medizinball_rotation_schritt',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Kette Bein–Hüfte–Rumpf wie bei Haken und Tritt
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'medizinball_rotation_schritt', name_de: 'Medizinball-Rotationswurf aus dem Schritt',
    ausfuehrung: 'Mit einem Schritt Anlauf seitlich zur Wand ankommen. Die Bewegung direkt in einen kräftigen Rotationswurf übergehen lassen. Ball holen und neu ansetzen.',
    technik: ['Schritt und Wurf als eine Bewegung', 'Volle Absicht bei jedem Wurf'],
    methoden: ['rotation_explosiv', 'ballistik_medizinball'], ausruestung: ['Medizinball'], belastete_regionen: ['ruecken', 'huefte'],
    gegenanzeigen: ['ruecken'],
    schwierigkeit: 2, regression_id: 'medizinball_rotation_seitlich',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Rotation mit Gewichtsverlagerung wie im Kampf
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'medizinball_schaufelwurf', name_de: 'Frontaler Medizinball-Schaufelwurf',
    ausfuehrung: 'Frontal zur Wand stehen, den Ball seitlich an der Hüfte. Mit Drehung den Ball von unten diagonal gegen die Wand schaufeln. Seiten abwechseln.',
    technik: ['Hüfte führt die Bewegung', 'Rücken gerade'],
    methoden: ['rotation_explosiv', 'ballistik_medizinball'], ausruestung: ['Medizinball'], belastete_regionen: ['ruecken', 'huefte'],
    gegenanzeigen: ['ruecken'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: diagonale Rotation wie beim Aufwärtshaken
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'band_rotation_explosiv', name_de: 'Explosive Rotation mit Widerstandsband',
    ausfuehrung: 'Das Band auf Brusthöhe seitlich befestigen. Mit gestreckten Armen das Band explosiv vor dem Körper vorbeiziehen und dabei Hüfte und Fuß mitdrehen. Langsam zurück.',
    technik: ['Schnell hin, langsam zurück', 'Drehung beginnt im Fuß'],
    methoden: ['rotation_explosiv'], ausruestung: ['Widerstandsband'], belastete_regionen: ['ruecken'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Rotation ohne Medizinball
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'band_gerade_schnell', name_de: 'Schnelle Geraden mit Widerstandsband',
    ausfuehrung: 'Das Band hinter dem Rücken befestigen und die Enden in den Händen halten. Aus der Kampfstellung schnelle, saubere Geraden schlagen. Kurze Serien mit voller Geschwindigkeit.',
    technik: ['Technik bleibt sauber', 'Leichter Widerstand, hohe Geschwindigkeit'],
    methoden: ['rotation_explosiv', 'runden_hiit'], ausruestung: ['Widerstandsband'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 0, 0, 0), // Grund: Schlagbewegung gegen leichten Widerstand
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'landmine_rotation', name_de: 'Landmine-Rotation mit Langhantel',
    ausfuehrung: 'Ein Ende der Langhantel steht in einer Ecke, das andere Ende mit beiden Händen vor der Brust halten. Die Stange mit gestreckten Armen von einer Hüfte zur anderen führen. Füße und Hüfte drehen mit.',
    technik: ['Kontrolliert drehen', 'Rumpf bleibt fest'],
    methoden: ['rotation_explosiv', 'rumpf_anti_rotation'], ausruestung: ['Langhantel'], belastete_regionen: ['ruecken', 'schulter'],
    gegenanzeigen: ['ruecken'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Rotationskraft mit Last
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'holzhacker_band', name_de: 'Diagonaler Holzhacker mit Widerstandsband',
    ausfuehrung: 'Das Band oben seitlich befestigen. Diagonal von oben nach unten zur anderen Hüfte ziehen, dabei Hüfte und Füße mitdrehen. Langsam zurück.',
    technik: ['Arme fast gestreckt', 'Bewegung aus dem Rumpf'],
    methoden: ['rotation_explosiv', 'rumpf_anti_rotation'], ausruestung: ['Widerstandsband'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: diagonale Rumpfkraft
    evidenz: 'rumpf',
  }),

  // ── Rumpf ──────────────────────────────────────────────────────
  ex({
    id: 'unterarmstuetz', name_de: 'Unterarmstütz',
    ausfuehrung: 'Auf Unterarmen und Fußspitzen abstützen, der Körper bildet eine gerade Linie. Bauch und Gesäß anspannen. Position ruhig halten.',
    technik: ['Becken nicht durchhängen lassen', 'Weiteratmen'],
    methoden: ['rumpf_anti_rotation', 'isometrie_halten'], ausruestung: ['keine'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1, progression_id: 'stuetz_schulterantippen',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Grundspannung des Rumpfes
    evidenz: 'rumpf',
  }),
  ex({
    id: 'stuetz_schulterantippen', name_de: 'Stütz auf den Händen mit Schulterantippen',
    ausfuehrung: 'In der hohen Stützposition auf den Händen. Abwechselnd mit einer Hand die gegenüberliegende Schulter antippen. Die Hüfte bleibt dabei ruhig.',
    technik: ['Füße etwas breiter stellen', 'Becken dreht nicht mit'],
    methoden: ['rumpf_anti_rotation'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    gegenanzeigen: ['handgelenk'],
    schwierigkeit: 2, regression_id: 'unterarmstuetz',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Rumpf gegen Verdrehen
    evidenz: 'rumpf',
  }),
  ex({
    id: 'seitstuetz', name_de: 'Seitstütz',
    ausfuehrung: 'Seitlich auf einen Unterarm stützen, die Beine gestreckt übereinander. Die Hüfte anheben, bis der Körper gerade ist. Halten und Seite wechseln.',
    technik: ['Ellenbogen unter der Schulter', 'Hüfte nicht absinken lassen'],
    methoden: ['rumpf_anti_rotation', 'isometrie_halten'], ausruestung: ['keine'], belastete_regionen: ['schulter'],
    gegenanzeigen: [],
    schwierigkeit: 1, progression_id: 'kopenhagen_kurz',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: seitliche Rumpfkraft
    evidenz: 'rumpf',
  }),
  ex({
    id: 'pallof_press', name_de: 'Pallof-Press mit Widerstandsband',
    ausfuehrung: 'Seitlich zum befestigten Band stehen und die Enden vor der Brust halten. Die Arme gerade nach vorne drücken, ohne dass der Körper mitdreht. Kurz halten und zurück.',
    technik: ['Becken und Schultern bleiben gerade', 'Langsame Bewegung'],
    methoden: ['rumpf_anti_rotation'], ausruestung: ['Widerstandsband'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: Rumpf hält gegen seitlichen Zug und Druck des Gegners
    evidenz: 'rumpf',
  }),
  ex({
    id: 'dead_bug', name_de: 'Dead Bug (Käfer in Rückenlage)',
    ausfuehrung: 'In Rückenlage Arme nach oben und Beine im rechten Winkel anheben. Gegengleich einen Arm und ein Bein langsam strecken, der untere Rücken bleibt am Boden. Zurück und Seite wechseln.',
    technik: ['Unterer Rücken drückt in den Boden', 'Langsam ausatmen beim Strecken'],
    methoden: ['rumpf_anti_rotation'], ausruestung: ['keine'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Rumpfkontrolle, rückenschonend
    evidenz: 'rumpf',
  }),
  ex({
    id: 'bird_dog', name_de: 'Vierfüßlerstand mit diagonalem Strecken (Bird Dog)',
    ausfuehrung: 'Im Vierfüßlerstand gegengleich einen Arm und ein Bein strecken. Kurz halten, ohne dass das Becken kippt. Zurück und Seite wechseln.',
    technik: ['Rücken bleibt flach', 'Langsam bewegen'],
    methoden: ['rumpf_anti_rotation', 'mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Rumpfstabilität, gut zum Aufwärmen
    evidenz: 'rumpf',
  }),
  ex({
    id: 'hohlkoerper', name_de: 'Hohlkörper halten (Hollow Hold)',
    ausfuehrung: 'In Rückenlage Schultern und gestreckte Beine leicht anheben, der untere Rücken bleibt am Boden. Arme neben den Ohren oder am Körper. Position halten.',
    technik: ['Nicht ins Hohlkreuz', 'Leichter mit gebeugten Knien'],
    methoden: ['rumpf_anti_rotation', 'isometrie_halten'], ausruestung: ['keine'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Körperspannung vorne
    evidenz: 'rumpf',
  }),
  ex({
    id: 'rollout_langhantel', name_de: 'Rollout mit Langhantel',
    ausfuehrung: 'Kniend die Langhantel mit runden Scheiben greifen. Die Stange langsam nach vorne rollen, bis der Körper fast gestreckt ist. Mit Bauchspannung zurückrollen.',
    technik: ['Nur so weit, wie das Becken stabil bleibt', 'Kein Hohlkreuz'],
    methoden: ['rumpf_anti_rotation'], ausruestung: ['Langhantel'], belastete_regionen: ['ruecken', 'schulter'],
    schwierigkeit: 3, voraussetzung: 'Sicherer Unterarmstütz über 60 Sekunden', regression_id: 'unterarmstuetz',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: hohe Rumpfspannung
    evidenz: 'rumpf',
  }),
  ex({
    id: 'haengendes_knieheben', name_de: 'Hängendes Knieheben',
    ausfuehrung: 'An der Stange hängen. Die Knie kontrolliert zur Brust ziehen und dabei das Becken einrollen. Langsam wieder ablassen.',
    technik: ['Nicht schwingen', 'Langsam ablassen'],
    methoden: ['rumpf_anti_rotation', 'griff_training'], ausruestung: ['Klimmzugstange'], belastete_regionen: ['schulter', 'huefte'],
    gegenanzeigen: ['schulter'],
    schwierigkeit: 2, regression_id: 'hohlkoerper', progression_id: 'haengendes_beinheben',
    sport_relevanz: R(1, 2, 1, 1, 1, 1, 2), // Grund: Hüftbeugung und Griff, wie beim Guard im BJJ
    evidenz: 'rumpf',
  }),
  ex({
    id: 'haengendes_beinheben', name_de: 'Hängendes Beinheben',
    ausfuehrung: 'An der Stange hängen. Die gestreckten Beine kontrolliert bis mindestens waagerecht anheben. Langsam ablassen.',
    technik: ['Kein Schwung', 'Schultern aktiv halten'],
    methoden: ['rumpf_anti_rotation', 'griff_training'], ausruestung: ['Klimmzugstange'], belastete_regionen: ['schulter', 'huefte'],
    schwierigkeit: 3, regression_id: 'haengendes_knieheben',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 2), // Grund: starke Hüftbeuger und Griff für Guard-Arbeit
    evidenz: 'rumpf',
  }),
  ex({
    id: 'tuerkisches_aufstehen_ohne', name_de: 'Türkisches Aufstehen ohne Gewicht',
    ausfuehrung: 'In Rückenlage einen Arm senkrecht nach oben strecken. Über Ellenbogen, Hand und Kniestand Schritt für Schritt aufstehen, der Arm bleibt oben. Den Weg rückwärts zurück zum Boden.',
    technik: ['Blick zur oberen Hand', 'Jeder Schritt langsam'],
    methoden: ['rumpf_anti_rotation', 'mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['schulter'],
    schwierigkeit: 2, progression_id: 'tuerkisches_aufstehen',
    sport_relevanz: R(1, 2, 1, 1, 1, 1, 2), // Grund: Aufstehen vom Boden mit Kontrolle
    evidenz: 'kettlebell',
  }),
  ex({
    id: 'tuerkisches_aufstehen', name_de: 'Türkisches Aufstehen mit Kettlebell (Turkish Get-up)',
    ausfuehrung: 'Die Kettlebell mit gestrecktem Arm über der Schulter halten. Schritt für Schritt über Ellenbogen, Hand und Kniestand aufstehen. Langsam den Weg zurück.',
    technik: ['Handgelenk gerade', 'Leicht beginnen'],
    methoden: ['rumpf_anti_rotation', 'kraft_grundlage'], ausruestung: ['Kettlebell'], belastete_regionen: ['schulter'],
    schwierigkeit: 3, voraussetzung: 'Saubere Ausführung ohne Gewicht', regression_id: 'tuerkisches_aufstehen_ohne',
    sport_relevanz: R(1, 2, 1, 1, 1, 1, 2), // Grund: Aufstehen unter Last; Beleg schwach
    evidenz: 'kettlebell',
  }),

  // ── Tragen ────────────────────────────────────────────────────
  ex({
    id: 'farmers_walk_kurzhanteln', name_de: "Farmer's Walk mit Kurzhanteln",
    ausfuehrung: 'In jeder Hand eine schwere Kurzhantel halten. Aufrecht mit kurzen Schritten eine Strecke gehen. Absetzen, kurz erholen, weiter.',
    technik: ['Schultern unten und hinten', 'Fest zugreifen'],
    methoden: ['griff_training', 'kraftausdauer_zirkel'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: Griff und Ganzkörperspannung für Grappler
    evidenz: 'tragen',
  }),
  ex({
    id: 'farmers_walk_kettlebells', name_de: "Farmer's Walk mit Kettlebells",
    ausfuehrung: 'In jeder Hand eine Kettlebell halten. Aufrecht eine Strecke gehen. Absetzen und erholen.',
    technik: ['Aufrecht bleiben', 'Gleichmäßige Schritte'],
    methoden: ['griff_training', 'kraftausdauer_zirkel'], ausruestung: ['Kettlebell'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: Griffausdauer
    evidenz: 'tragen',
  }),
  ex({
    id: 'koffertragen', name_de: 'Koffertragen einseitig (Suitcase Carry)',
    ausfuehrung: 'Nur in einer Hand eine schwere Kurzhantel halten. Aufrecht gehen, ohne zur Seite zu kippen. Hand wechseln.',
    technik: ['Schultern bleiben waagerecht', 'Rumpf gegen das Kippen anspannen'],
    methoden: ['rumpf_anti_rotation', 'griff_training'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: seitliche Rumpfkraft und Griff
    evidenz: 'tragen',
  }),

  // ── Halten (Isometrie) ──────────────────────────────────────────
  ex({
    id: 'iso_zug_seil', name_de: 'Isometrischer Zug mit Seil unter den Füßen',
    ausfuehrung: 'Auf die Mitte eines festen Seils oder Gurts stellen, die Enden in Kniehöhe greifen. In der Position wie beim Kreuzheben mit voller Kraft nach oben ziehen, ohne dass sich etwas bewegt. Einige Sekunden halten.',
    technik: ['Kraft schnell aufbauen', 'Rücken gerade', 'Nur geprüftes Seil verwenden'],
    methoden: ['isometrie_halten'], ausruestung: ['Seil/Tuch'], belastete_regionen: ['ruecken', 'huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: Haltekraft wie beim Ausheben und Kontrollieren
    evidenz: 'isometrie',
  }),
  ex({
    id: 'klimmzug_halten', name_de: 'Klimmzug-Halteposition',
    ausfuehrung: 'In die obere Klimmzug-Position kommen, das Kinn über der Stange. Die Position so lange wie möglich halten. Kontrolliert ablassen.',
    technik: ['Schultern unten', 'Ruhig atmen'],
    methoden: ['isometrie_halten', 'griff_training'], ausruestung: ['Klimmzugstange'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 2,
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: Haltekraft der Arme im Clinch und Grappling
    evidenz: 'isometrie',
  }),
  ex({
    id: 'liegestuetz_halten', name_de: 'Liegestütz-Halten in der unteren Position',
    ausfuehrung: 'In die untere Liegestützposition gehen, die Brust knapp über dem Boden. Die Position halten. Danach hochdrücken.',
    technik: ['Körper gerade', 'Ellenbogen nah am Körper'],
    methoden: ['isometrie_halten'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Druck-Haltekraft
    evidenz: 'isometrie',
  }),
  ex({
    id: 'sandsack_umarmung_halten', name_de: 'Bärenumarmung am Sandsack halten',
    ausfuehrung: 'Einen hängenden oder liegenden Sandsack mit beiden Armen fest umschließen. Mit voller Kraft zusammendrücken und die Hüfte nah heranbringen. Einige Sekunden halten und wiederholen.',
    technik: ['Hände verschränken', 'Hüfte nah am Sack'],
    methoden: ['isometrie_halten', 'griff_training'], ausruestung: ['Sandsack'], belastete_regionen: ['ruecken', 'schulter', 'handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 0, 2, 2, 2, 1), // Grund: Umklammerung im Clinch und beim Body-Lock
    evidenz: 'isometrie',
  }),

  // ── Griff ─────────────────────────────────────────────────────
  ex({
    id: 'haengen_stange', name_de: 'Hängen an der Stange',
    ausfuehrung: 'Die Klimmzugstange fest greifen und mit gestreckten Armen hängen. So lange halten, wie der Griff sicher ist. Kurz erholen und wiederholen.',
    technik: ['Schultern leicht aktiv', 'Daumen umschließt die Stange'],
    methoden: ['griff_training', 'isometrie_halten'], ausruestung: ['Klimmzugstange'], belastete_regionen: ['schulter'],
    schwierigkeit: 1, progression_id: 'haengen_handtuch',
    sport_relevanz: R(0, 2, 0, 1, 2, 2, 2), // Grund: Griffausdauer für Grappling
    evidenz: 'griff',
  }),
  ex({
    id: 'haengen_handtuch', name_de: 'Hängen am Handtuch',
    ausfuehrung: 'Zwei Handtücher über die Klimmzugstange legen und je eines fest greifen. Mit gestreckten Armen hängen. Halten, solange der Griff sicher ist.',
    technik: ['Handtuch so greifen wie einen Anzug', 'Unter einem Boden mit Fallschutz üben'],
    methoden: ['griff_training', 'isometrie_halten'], ausruestung: ['Klimmzugstange', 'Seil/Tuch'], belastete_regionen: ['schulter'],
    schwierigkeit: 2, regression_id: 'haengen_stange', progression_id: 'haengen_handtuch_einarmig',
    sport_relevanz: R(0, 2, 0, 1, 2, 2, 2), // Grund: Anzug-Griff wie im Judo und BJJ
    evidenz: 'griff',
  }),
  ex({
    id: 'haengen_handtuch_einarmig', name_de: 'Einarmiges Hängen am Handtuch',
    ausfuehrung: 'Ein Handtuch über die Stange legen und mit einer Hand greifen, die andere Hand hält leicht die Stange. Gewicht möglichst ganz auf die Handtuch-Hand legen. Seiten wechseln.',
    technik: ['Nur kurz und sauber', 'Freie Hand sichert'],
    methoden: ['griff_training'], ausruestung: ['Klimmzugstange', 'Seil/Tuch'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 3, regression_id: 'haengen_handtuch',
    sport_relevanz: R(0, 1, 0, 0, 2, 2, 2), // Grund: sehr starker Anzug-Griff
    evidenz: 'griff',
  }),
  ex({
    id: 'handtuch_klimmzug', name_de: 'Klimmzug am Handtuch',
    ausfuehrung: 'Zwei Handtücher über die Stange legen und fest greifen. Hochziehen, bis die Hände auf Kinnhöhe sind. Kontrolliert ablassen.',
    technik: ['Griff zuerst sichern', 'Nicht schwingen'],
    methoden: ['griff_training', 'kraft_grundlage'], ausruestung: ['Klimmzugstange', 'Seil/Tuch'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 3, voraussetzung: 'Mehrere saubere Klimmzüge', regression_id: 'haengen_handtuch',
    sport_relevanz: R(0, 2, 0, 1, 2, 2, 2), // Grund: Zug und Anzug-Griff zusammen
    evidenz: 'griff',
  }),
  ex({
    id: 'handtuch_rudern_kurzhantel', name_de: 'Rudern mit Handtuch-Griff an der Kurzhantel',
    ausfuehrung: 'Ein Handtuch durch den Griff einer Kurzhantel fädeln und die Enden greifen. Einarmig rudern wie mit der Kurzhantel. Langsam ablassen.',
    technik: ['Griff fest wie am Revers', 'Rücken gerade'],
    methoden: ['griff_training', 'kraft_grundlage'], ausruestung: ['Kurzhanteln', 'Seil/Tuch'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 0, 1, 2, 2, 2), // Grund: Anzug-Griff unter Zug
    evidenz: 'griff',
  }),
  ex({
    id: 'handtuch_tauziehen', name_de: 'Handtuch-Tauziehen isometrisch',
    ausfuehrung: 'Ein Handtuch mit einem Partner oder um einen festen Pfosten greifen. Mit voller Kraft ziehen, ohne dass sich etwas bewegt. Einige Sekunden halten und lösen.',
    technik: ['Griff wechseln: Ärmel, Revers', 'Hüfte tief'],
    methoden: ['griff_training', 'isometrie_halten'], ausruestung: ['Seil/Tuch'], belastete_regionen: ['schulter'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 0, 1, 2, 2, 2), // Grund: Griffkampf am Anzug
    evidenz: 'griff',
  }),
  ex({
    id: 'kurzhantel_pinch', name_de: 'Kurzhantel am Kopf halten (Pinch-Griff)',
    ausfuehrung: 'Eine Kurzhantel nur am Kopfteil zwischen Fingern und Daumen fassen. Mit hängendem Arm halten. Hand wechseln.',
    technik: ['Über einer weichen Unterlage üben', 'Finger gestreckt'],
    methoden: ['griff_training'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['handgelenk'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(0, 1, 0, 1, 2, 2, 2), // Grund: Fingerkraft für Griffe
    evidenz: 'griff',
  }),
  ex({
    id: 'handgelenk_rolle', name_de: 'Handgelenk-Rolle mit Seil und Gewicht',
    ausfuehrung: 'Ein Seil an einem Stab befestigen, am anderen Ende eine leichte Kurzhantel. Mit ausgestreckten Armen das Seil durch Drehen der Handgelenke aufrollen. Langsam wieder abrollen.',
    technik: ['Arme bleiben gestreckt', 'Leichtes Gewicht'],
    methoden: ['griff_training'], ausruestung: ['Seil/Tuch', 'Kurzhanteln'], belastete_regionen: ['handgelenk', 'ellenbogen'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 2, 2, 2), // Grund: Unterarmkraft für Griff und stabiles Handgelenk
    evidenz: 'griff',
  }),
  ex({
    id: 'fingerstrecken_band', name_de: 'Fingerstrecken gegen Gummiband',
    ausfuehrung: 'Ein Gummiband um die Finger und den Daumen legen. Die Finger gegen den Widerstand weit öffnen. Langsam schließen.',
    technik: ['Langsam und kontrolliert', 'Gut als Ausgleich nach Griff-Training'],
    methoden: ['griff_training', 'mobilitaet'], ausruestung: ['Widerstandsband'], belastete_regionen: ['handgelenk'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Ausgleich für die Hand
    evidenz: 'griff',
  }),

  // ── Nacken ────────────────────────────────────────────────────
  ex({
    id: 'nacken_iso_hand', name_de: 'Nacken isometrisch gegen die eigene Hand',
    ausfuehrung: 'Eine Hand gegen Stirn, Hinterkopf oder Kopfseite legen. Den Kopf gegen die Hand drücken, ohne dass er sich bewegt. In jede Richtung einige Sekunden halten.',
    technik: ['Druck langsam steigern', 'Kopf bleibt in Mittelstellung'],
    methoden: ['nacken_isometrie'], ausruestung: ['keine'], belastete_regionen: ['nacken'],
    schwierigkeit: 1, progression_id: 'nacken_iso_band',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Treffer am Kopf und Clinch/Grappling belasten den Nacken in allen Sportarten
    evidenz: 'nacken',
  }),
  ex({
    id: 'nacken_iso_handtuch', name_de: 'Nacken isometrisch mit Handtuch',
    ausfuehrung: 'Ein Handtuch um Stirn, Hinterkopf oder Kopfseite legen und die Enden mit den Händen halten. Den Kopf gegen den Zug des Handtuchs halten. In jede Richtung einige Sekunden.',
    technik: ['Gleichmäßiger Zug', 'Keine ruckartigen Bewegungen'],
    methoden: ['nacken_isometrie'], ausruestung: ['Seil/Tuch'], belastete_regionen: ['nacken'],
    schwierigkeit: 1, progression_id: 'nacken_iso_band',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Nackenkraft für alle Kampfsportarten
    evidenz: 'nacken',
  }),
  ex({
    id: 'nacken_iso_band', name_de: 'Nacken isometrisch mit Widerstandsband',
    ausfuehrung: 'Das Band befestigen und um den Kopf legen. Einen Schritt weggehen, bis Spannung entsteht, und den Kopf ruhig halten. Richtung wechseln, indem man sich dreht.',
    technik: ['Spannung langsam aufbauen', 'Schultern bleiben unten'],
    methoden: ['nacken_isometrie'], ausruestung: ['Widerstandsband'], belastete_regionen: ['nacken'],
    schwierigkeit: 2, regression_id: 'nacken_iso_hand',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: steigerbare Nackenkraft
    evidenz: 'nacken',
  }),
  ex({
    id: 'nacken_iso_partner', name_de: 'Nacken isometrisch gegen Partnerdruck',
    ausfuehrung: 'Ein Partner legt die Hand an den Kopf und drückt langsam zunehmend. Den Kopf ruhig gegenhalten. Der Partner lässt langsam wieder los.',
    technik: ['Partner drückt nie ruckartig', 'Abbruch-Zeichen vereinbaren'],
    methoden: ['nacken_isometrie'], ausruestung: ['keine'], belastete_regionen: ['nacken'],
    schwierigkeit: 2, voraussetzung: 'Ein vertrauter Trainingspartner', regression_id: 'nacken_iso_hand',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: wechselnder Druck wie im Kampf
    evidenz: 'nacken',
  }),
  ex({
    id: 'kopf_halten_rueckenlage', name_de: 'Kopf halten in Rückenlage',
    ausfuehrung: 'Auf einer Bank in Rückenlage liegen, der Kopf ragt über das Ende hinaus. Den Kopf in Verlängerung des Körpers halten. Kurz ablegen und wiederholen.',
    technik: ['Kinn leicht eingezogen', 'Nicht die Luft anhalten'],
    methoden: ['nacken_isometrie'], ausruestung: ['keine'], belastete_regionen: ['nacken'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: vordere Nackenmuskeln
    evidenz: 'nacken',
  }),
  ex({
    id: 'kopf_halten_bauchlage', name_de: 'Kopf halten in Bauchlage',
    ausfuehrung: 'In Bauchlage auf einer Bank, der Kopf ragt über das Ende. Den Kopf in Verlängerung der Wirbelsäule halten. Kurz ablegen und wiederholen.',
    technik: ['Blick zum Boden', 'Nicht überstrecken'],
    methoden: ['nacken_isometrie'], ausruestung: ['keine'], belastete_regionen: ['nacken'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: hintere Nackenmuskeln
    evidenz: 'nacken',
  }),

  // ── Schutz: Schulter ───────────────────────────────────────────
  ex({
    id: 'aussenrotation_band', name_de: 'Außenrotation mit Widerstandsband',
    ausfuehrung: 'Das Band auf Ellenbogenhöhe befestigen, der Ellenbogen liegt am Körper. Den Unterarm nach außen drehen. Langsam zurück.',
    technik: ['Ellenbogen bleibt am Körper', 'Leichter Widerstand'],
    methoden: ['kraft_grundlage'], ausruestung: ['Widerstandsband'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Ausgleich zu vielen Schlägen nach vorne
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'aussenrotation_seitlage', name_de: 'Außenrotation in Seitlage mit Kurzhantel',
    ausfuehrung: 'Auf der Seite liegen, der obere Ellenbogen liegt am Körper. Eine leichte Kurzhantel vom Bauch nach oben drehen. Langsam zurück.',
    technik: ['Kleines Handtuch unter den Ellenbogen', 'Leichtes Gewicht'],
    methoden: ['kraft_grundlage'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Schulterschutz für Schlagsportler
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'ytw_bauchlage', name_de: 'Y-T-W-Heben in Bauchlage',
    ausfuehrung: 'In Bauchlage die Arme nacheinander in Y-, T- und W-Form leicht anheben. Die Schulterblätter dabei nach hinten unten ziehen. Kurz halten und ablegen.',
    technik: ['Daumen zeigen nach oben', 'Nacken lang'],
    methoden: ['kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Schulterblatt-Kontrolle
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'band_auseinanderziehen', name_de: 'Band auseinanderziehen (Band Pull-Apart)',
    ausfuehrung: 'Das Band mit gestreckten Armen vor der Brust halten. Die Arme seitlich auseinanderziehen, bis das Band die Brust berührt. Langsam zurück.',
    technik: ['Schultern unten', 'Langsam zurückgeben'],
    methoden: ['kraft_grundlage'], ausruestung: ['Widerstandsband'], belastete_regionen: ['schulter'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: oberer Rücken als Ausgleich zur Kampfhaltung
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'face_pull_band', name_de: 'Gesichtszug mit Widerstandsband (Face Pull)',
    ausfuehrung: 'Das Band auf Kopfhöhe befestigen. Zum Gesicht ziehen, die Ellenbogen gehen hoch und nach außen. Langsam zurück.',
    technik: ['Am Ende Hände neben den Ohren', 'Kein Hohlkreuz'],
    methoden: ['kraft_grundlage'], ausruestung: ['Widerstandsband'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Außenrotation und Schulterblatt zusammen
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'liegestuetz_plus', name_de: 'Liegestütz-Plus (Schulterblätter nach vorne)',
    ausfuehrung: 'In der Liegestützposition mit gestreckten Armen bleiben. Die Schulterblätter zusammen- und dann weit auseinanderschieben. Die Arme bleiben dabei gestreckt.',
    technik: ['Kleine Bewegung', 'Körper gerade'],
    methoden: ['kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    gegenanzeigen: ['handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Schulterblatt-Muskel, der beim Schlag den Arm nach vorne führt
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'klimmzug_schulterblatt', name_de: 'Schulterblatt-Klimmzug',
    ausfuehrung: 'An der Stange hängen, die Arme bleiben gestreckt. Nur die Schulterblätter nach unten ziehen, sodass der Körper ein Stück steigt. Langsam lösen.',
    technik: ['Arme beugen nicht', 'Kleine Bewegung'],
    methoden: ['kraft_grundlage', 'griff_training'], ausruestung: ['Klimmzugstange'], belastete_regionen: ['schulter', 'ellenbogen'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 2, 2, 2, 2), // Grund: Schulterkontrolle als Vorstufe zum Klimmzug
    evidenz: 'schutz_schulter',
  }),

  // ── Schutz: Leiste und Adduktoren ──────────────────────────────
  ex({
    id: 'adduktoren_druecken', name_de: 'Adduktoren-Zusammendrücken mit Kissen',
    ausfuehrung: 'In Rückenlage ein festes Kissen oder einen Ball zwischen die Knie klemmen. Mit voller Kraft zusammendrücken. Einige Sekunden halten und lösen.',
    technik: ['Druck langsam aufbauen', 'Schmerzfrei bleiben'],
    methoden: ['isometrie_halten'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    gegenanzeigen: [],
    schwierigkeit: 1, progression_id: 'kopenhagen_kurz',
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: Leiste wird im Grappling und beim Sprawl stark belastet
    evidenz: 'schutz_leiste',
  }),
  ex({
    id: 'kopenhagen_kurz', name_de: 'Kopenhagen-Seitstütz kurz (Knie auf der Bank)',
    ausfuehrung: 'Im Seitstütz das obere Knie auf eine Bank legen, das untere Bein hängt frei. Die Hüfte anheben, bis der Körper gerade ist. Halten und Seite wechseln.',
    technik: ['Hüfte nicht absinken lassen', 'Nur schmerzfrei'],
    methoden: ['isometrie_halten', 'kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    schwierigkeit: 1, regression_id: 'adduktoren_druecken', progression_id: 'kopenhagen_lang',
    sport_relevanz: R(1, 2, 2, 2, 2, 2, 2), // Grund: Leistenschutz für Tritte und Grappling
    evidenz: 'schutz_leiste',
  }),
  ex({
    id: 'kopenhagen_lang', name_de: 'Kopenhagen-Seitstütz (Fuß auf der Bank)',
    ausfuehrung: 'Im Seitstütz den oberen Fuß auf eine Bank legen. Die Hüfte anheben und das untere Bein zur Bank führen. Langsam absenken und wiederholen.',
    technik: ['Körper bleibt gerade', 'Wenige saubere Wiederholungen'],
    methoden: ['isometrie_halten', 'kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['huefte', 'knie'],
    gegenanzeigen: ['huefte'],
    schwierigkeit: 2, regression_id: 'kopenhagen_kurz',
    sport_relevanz: R(1, 2, 2, 2, 2, 2, 2), // Grund: belegter Leistenschutz
    evidenz: 'schutz_leiste',
  }),

  // ── Schutz: Sprunggelenk und Unterschenkel ──────────────────────
  ex({
    id: 'einbeinstand', name_de: 'Einbeinstand mit geschlossenen Augen',
    ausfuehrung: 'Auf einem Bein stehen, das Knie leicht gebeugt. Die Augen schließen und das Gleichgewicht halten. Bein wechseln.',
    technik: ['Neben einer Wand üben', 'Fuß arbeitet aktiv'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk'],
    gegenanzeigen: [],
    schwierigkeit: 1, progression_id: 'einbeinstand_weich',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: belegter Schutz vor Verstauchungen; viele Stand-Aktionen
    evidenz: 'schutz_sprunggelenk',
  }),
  ex({
    id: 'einbeinstand_weich', name_de: 'Einbeinstand auf weichem Untergrund mit Armbewegungen',
    ausfuehrung: 'Auf einem gefalteten Handtuch oder Kissen einbeinig stehen. Dabei mit den Armen schlagen oder einen Ball werfen und fangen. Bein wechseln.',
    technik: ['Knie bleibt über dem Fuß', 'Ruhig weiteratmen'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk'],
    schwierigkeit: 2, regression_id: 'einbeinstand',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: Gleichgewicht unter Ablenkung wie im Kampf
    evidenz: 'schutz_sprunggelenk',
  }),
  ex({
    id: 'stern_reichen', name_de: 'Stern-Reichen auf einem Bein',
    ausfuehrung: 'Auf einem Bein stehen. Mit dem freien Fuß nacheinander nach vorne, zur Seite und nach hinten möglichst weit tippen. Ohne Absetzen zurück zur Mitte.',
    technik: ['Standknie fällt nicht nach innen', 'Langsam'],
    methoden: ['mobilitaet', 'kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk', 'knie'],
    schwierigkeit: 2, regression_id: 'einbeinstand',
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Gleichgewicht und Knie-Kontrolle
    evidenz: 'schutz_sprunggelenk',
  }),
  ex({
    id: 'wadenheben', name_de: 'Wadenheben beidbeinig',
    ausfuehrung: 'Mit den Fußballen auf einer Stufe stehen. Langsam so hoch wie möglich auf die Zehen drücken. Kontrolliert unter die Stufenhöhe absenken.',
    technik: ['Volle Bewegung', 'Oben kurz halten'],
    methoden: ['kraft_grundlage', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk'],
    schwierigkeit: 1, progression_id: 'wadenheben_einbeinig',
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Grundkraft der Wade
    evidenz: 'unterschenkel',
  }),
  ex({
    id: 'wadenheben_einbeinig', name_de: 'Wadenheben einbeinig',
    ausfuehrung: 'Auf einem Bein auf einer Stufe stehen, mit einer Hand leicht abstützen. Hoch auf die Zehen drücken. Langsam absenken.',
    technik: ['Knie gestreckt', 'Langsam ablassen'],
    methoden: ['kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk'],
    schwierigkeit: 1, regression_id: 'wadenheben', progression_id: 'wadenheben_kurzhantel',
    sport_relevanz: R(2, 1, 2, 2, 1, 1, 1), // Grund: Fußarbeit und Abdruck im Stand
    evidenz: 'unterschenkel',
  }),
  ex({
    id: 'wadenheben_kurzhantel', name_de: 'Wadenheben einbeinig mit Kurzhantel',
    ausfuehrung: 'Einbeinig auf einer Stufe stehen und eine Kurzhantel auf der gleichen Seite halten. Hoch auf die Zehen drücken. Langsam absenken.',
    technik: ['Mit freier Hand abstützen', 'Saubere volle Bewegung'],
    methoden: ['kraft_grundlage', 'maximalkraft_schwer'], ausruestung: ['Kurzhanteln'], belastete_regionen: ['sprunggelenk'],
    schwierigkeit: 2, regression_id: 'wadenheben_einbeinig',
    sport_relevanz: R(2, 1, 2, 2, 1, 1, 1), // Grund: kräftige Waden für Abdruck
    evidenz: 'unterschenkel',
  }),
  ex({
    id: 'fussheben_wand', name_de: 'Fußheben an der Wand (Schienbeinmuskel)',
    ausfuehrung: 'Mit dem Rücken an eine Wand lehnen, die Füße etwas vor dem Körper. Die Fußspitzen so hoch wie möglich anziehen. Langsam absenken.',
    technik: ['Fersen bleiben am Boden', 'Viele ruhige Wiederholungen'],
    methoden: ['kraft_grundlage'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Ausgleich für die Wade
    evidenz: 'unterschenkel',
  }),
];
