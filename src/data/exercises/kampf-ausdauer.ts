// Übungsbibliothek – Kampfspezifisch, Ausdauer/Intervalle und Beweglichkeit.
// Relevanz-Reihenfolge in R(): Boxen, MMA, Kickboxen, Muay Thai, Ringen, Judo, BJJ.
// Ausdauer- und Intervallformen sind bei passender Intensität austauschbar (Entscheidung Ole) – daher keine Einzelprüfung.

import { ex, R, type Exercise } from './types';

export const KAMPF: Exercise[] = [
  ex({
    id: 'sprawl', name_de: 'Sprawl (Abwehr gegen Beinangriff)',
    ausfuehrung: 'Aus der Kampfstellung die Beine schnell nach hinten werfen und die Hüfte zum Boden drücken. Die Hände fangen ab, der Kopf bleibt oben. Sofort zurück in die Kampfstellung.',
    technik: ['Hüfte schwer machen', 'Beine breit nach hinten'],
    methoden: ['runden_hiit', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['huefte', 'handgelenk'],
    gegenanzeigen: ['huefte'],
    schwierigkeit: 1, progression_id: 'sprawl_aufstehen',
    sport_relevanz: R(0, 2, 0, 1, 2, 1, 1), // Grund: Kernabwehr gegen Beinangriffe in MMA und Ringen
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'sprawl_aufstehen', name_de: 'Sprawl mit schnellem Aufstehen in die Kampfstellung',
    ausfuehrung: 'Einen Sprawl ausführen. Sofort explosiv aufstehen und eine kurze Schlag- oder Bewegungsfolge anschließen. In Rundenlänge wiederholen.',
    technik: ['Aufstehen ohne Pause', 'Hände bleiben zur Deckung oben'],
    methoden: ['runden_hiit', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['huefte', 'knie', 'handgelenk'],
    gegenanzeigen: ['huefte', 'knie'],
    schwierigkeit: 2, regression_id: 'sprawl',
    sport_relevanz: R(0, 2, 0, 1, 2, 1, 1), // Grund: Abwehr und Aufstehen unter Ermüdung
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'technisches_aufstehen', name_de: 'Technisches Aufstehen (Technical Stand-up)',
    ausfuehrung: 'Im Sitzen eine Hand hinter dem Körper aufsetzen und das gegenüberliegende Bein aufstellen. Die Hüfte anheben und das freie Bein nach hinten durchziehen. In der Kampfstellung ankommen.',
    technik: ['Freie Hand schützt das Gesicht', 'Abstand zum Gegner halten'],
    methoden: ['kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'huefte'],
    gegenanzeigen: ['handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 0, 0, 1, 1, 2), // Grund: sicheres Aufstehen vom Boden in MMA und BJJ
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'aufstehen_sandsack', name_de: 'Aufstehen aus Rückenlage mit Sandsack auf der Brust',
    ausfuehrung: 'In Rückenlage einen liegenden Sandsack auf der Brust halten. Mit Hüftbewegung und Drehung unter dem Sack herauskommen und aufstehen. Wieder hinlegen und wiederholen.',
    technik: ['Hüfte zuerst bewegen', 'Sack nicht auf den Hals legen'],
    methoden: ['kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['Sandsack'], belastete_regionen: ['huefte', 'ruecken', 'handgelenk'],
    schwierigkeit: 2, regression_id: 'technisches_aufstehen',
    sport_relevanz: R(0, 2, 0, 0, 2, 1, 2), // Grund: Aufstehen unter Last wie unter einem Gegner
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'sandsack_tragen', name_de: 'Sandsack in Bärenumarmung tragen',
    ausfuehrung: 'Einen liegenden Sandsack mit geradem Rücken anheben und fest vor dem Körper umarmen. Eine Strecke gehen. Kontrolliert absetzen.',
    technik: ['Aus den Beinen heben', 'Rücken bleibt gerade'],
    methoden: ['kraftausdauer_zirkel', 'griff_training'], ausruestung: ['Sandsack'], belastete_regionen: ['ruecken', 'handgelenk'],
    schwierigkeit: 2,
    sport_relevanz: R(0, 2, 0, 2, 2, 2, 1), // Grund: Umklammern und Tragen wie im Clinch und beim Ausheben
    evidenz: 'tragen',
  }),
  ex({
    id: 'sandsack_schulterwurf', name_de: 'Sandsack anheben und über die Schulter werfen',
    ausfuehrung: 'Einen liegenden Sandsack aus der Hocke umarmen. Mit explosiver Hüftstreckung hochreißen und über eine Schulter nach hinten werfen. Umdrehen und wiederholen.',
    technik: ['Leichten Sack wählen', 'Rücken gerade beim Anheben', 'Viel Platz nach hinten'],
    methoden: ['schnellkraft_kontrast', 'kraftausdauer_zirkel'], ausruestung: ['Sandsack'], belastete_regionen: ['ruecken', 'huefte', 'knie', 'handgelenk'],
    schwierigkeit: 3, voraussetzung: 'Sicheres Kreuzheben', geeignet_jugendliche: false,
    sport_relevanz: R(0, 2, 0, 1, 2, 2, 1), // Grund: Aushebe- und Wurfmuster; Strongman-Risiko beachten
    evidenz: 'tragen',
  }),
  ex({
    id: 'hueftflucht_shrimp', name_de: 'Hüftflucht am Boden (Shrimp)',
    ausfuehrung: 'In Rückenlage einen Fuß aufstellen. Über die Schulter abdrücken und die Hüfte seitlich nach hinten schieben. Seite wechseln und in Serien über die Matte bewegen.',
    technik: ['Hüfte weit nach hinten', 'Hände schieben wie gegen einen Gegner'],
    methoden: ['kraftausdauer_zirkel', 'mobilitaet', 'runden_hiit'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 0, 0, 1, 1, 2), // Grund: Grundbewegung zum Befreien am Boden
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'bruecke_upa', name_de: 'Explosive Brücke aus Rückenlage (Upa)',
    ausfuehrung: 'In Rückenlage die Füße nah am Gesäß aufstellen. Die Hüfte explosiv nach oben und über eine Schulter strecken. Zurücklegen und zur anderen Seite wiederholen.',
    technik: ['Über die Schulter brücken, nicht über den Kopf', 'Explosiv nach oben'],
    methoden: ['kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['keine'], belastete_regionen: ['huefte', 'nacken'],
    gegenanzeigen: ['nacken'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 0, 0, 1, 1, 2), // Grund: Befreiung aus der unteren Position
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'schussangriff_drill', name_de: 'Schussangriff-Drill (Penetration Step) in Serie',
    ausfuehrung: 'Aus der Ringerstellung tief abtauchen und mit einem langen Schritt nach vorne ein Knie kurz zum Boden bringen. Hinteres Bein nachziehen und wieder aufrichten. In Serien wiederholen.',
    technik: ['Kopf oben, Rücken gerade', 'Weiche Matte oder Kniepolster'],
    methoden: ['runden_hiit', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 0, 0, 2, 1, 1), // Grund: Grundangriff im Ringen und MMA
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'eindrehen_band', name_de: 'Wurf-Eindrehen mit Widerstandsband (Uchikomi)',
    ausfuehrung: 'Das Band auf Brusthöhe befestigen und die Enden wie einen Anzug greifen. In den Wurf eindrehen und wieder zurück. In schnellen Serien wiederholen.',
    technik: ['Saubere Fußstellung beim Eindrehen', 'Zug mit beiden Händen'],
    methoden: ['kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['Widerstandsband'], belastete_regionen: ['knie', 'ruecken', 'huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 1, 0, 0, 1, 2, 1), // Grund: Wurfbewegung im Judo
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'baerengang', name_de: 'Bärengang',
    ausfuehrung: 'Auf Händen und Füßen stehen, die Knie schweben knapp über dem Boden. Gegengleich Hand und Fuß nach vorne setzen. Vorwärts, rückwärts und seitlich bewegen.',
    technik: ['Rücken flach', 'Knie bleiben tief'],
    methoden: ['kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'schulter'],
    gegenanzeigen: ['handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 2, 1, 1, 2, 1, 2), // Grund: Ganzkörperspannung in Positionen wie am Boden
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'bergsteiger', name_de: 'Bergsteiger',
    ausfuehrung: 'In der Stützposition auf den Händen die Knie im Wechsel schnell zur Brust ziehen. Die Hüfte bleibt niedrig. In Intervallen ausführen.',
    technik: ['Schultern über den Händen', 'Hohes Tempo, sauber'],
    methoden: ['runden_hiit', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['handgelenk', 'huefte'],
    gegenanzeigen: ['handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Intervallübung ohne Gerät
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'burpee', name_de: 'Burpee',
    ausfuehrung: 'Aus dem Stand in die Hocke, die Hände aufsetzen und die Beine nach hinten springen. Zurück in die Hocke und hochspringen. In Intervallen wiederholen.',
    technik: ['Rücken bleibt gerade', 'Weich landen'],
    methoden: ['runden_hiit', 'kraftausdauer_zirkel'], ausruestung: ['keine'], belastete_regionen: ['knie', 'sprunggelenk', 'handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Ganzkörper-Intervall ohne Gerät
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'schattenboxen_runden', name_de: 'Schattenboxen in Runden',
    ausfuehrung: 'In der Kampfstellung Schläge, Meidbewegungen und Beinarbeit gegen einen gedachten Gegner verbinden. Tempo nach Vorgabe der Methode. Rundenlänge wie im Kampf.',
    technik: ['Technik vor Tempo', 'Deckung bleibt oben'],
    methoden: ['runden_hiit', 'grundlagenausdauer', 'tempo_intervalle'], ausruestung: ['keine'], belastete_regionen: ['schulter'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 0, 0, 0), // Grund: sportartspezifische Rundenarbeit im Stand
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'sandsack_runden', name_de: 'Sandsack-Runden',
    ausfuehrung: 'Am Sandsack Schlag- und Trittkombinationen in Rundenlänge schlagen. Wechsel zwischen Tempophasen und lockeren Phasen nach Vorgabe. Mit Bandagen und Handschuhen.',
    technik: ['Bandagen und Handschuhe tragen', 'Nach jeder Kombination bewegen'],
    methoden: ['runden_hiit', 'tempo_intervalle'], ausruestung: ['Sandsack'], belastete_regionen: ['handgelenk', 'schulter'],
    gegenanzeigen: ['handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 0, 0, 0), // Grund: Schlagarbeit unter Rundenbelastung
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'sandsack_haken_explosiv', name_de: 'Sandsack: explosive Haken-Serien',
    ausfuehrung: 'Kurze Serien von vier bis sechs maximal schnellen Haken am Sandsack. Danach lockere Bewegung, bis die nächste Serie mit vollem Tempo möglich ist. Mit Bandagen und Handschuhen.',
    technik: ['Drehung aus Fuß und Hüfte', 'Aufhören, wenn die Schläge langsamer werden'],
    methoden: ['rotation_explosiv', 'runden_hiit'], ausruestung: ['Sandsack'], belastete_regionen: ['handgelenk', 'schulter'],
    gegenanzeigen: ['handgelenk'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 0, 0, 0), // Grund: explosive Rotation in der echten Schlagbewegung
    evidenz: 'rotation_medizinball',
  }),
  ex({
    id: 'sandsack_tritte', name_de: 'Sandsack: Tritt-Serien',
    ausfuehrung: 'Abwechselnd Low-Kicks und Mittelhöhe-Tritte gegen den Sandsack. Nach jeder Serie zurück in die Kampfstellung. In Intervallen ausführen.',
    technik: ['Standfuß dreht auf dem Ballen', 'Nach dem Tritt sofort Deckung'],
    methoden: ['runden_hiit', 'rotation_explosiv'], ausruestung: ['Sandsack'], belastete_regionen: ['huefte', 'sprunggelenk', 'knie', 'handgelenk'],
    gegenanzeigen: ['huefte', 'sprunggelenk', 'knie', 'handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(0, 2, 2, 2, 0, 0, 0), // Grund: Trittarbeit in Kickboxen, Muay Thai und MMA
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'sandsack_knie_clinch', name_de: 'Sandsack: Knie-Serien im Clinch',
    ausfuehrung: 'Den Sandsack mit beiden Händen wie im Clinch umfassen. Abwechselnd Kniestöße mit Hüfteinsatz schlagen. In Intervallen ausführen.',
    technik: ['Hüfte nach vorne schieben', 'Oberkörper aufrecht'],
    methoden: ['runden_hiit', 'kraftausdauer_zirkel'], ausruestung: ['Sandsack'], belastete_regionen: ['knie', 'huefte', 'handgelenk'],
    schwierigkeit: 2,
    sport_relevanz: R(0, 1, 1, 2, 0, 0, 0), // Grund: Clinch-Knie sind Kerntechnik im Muay Thai
    evidenz: 'kampfspezifisch',
  }),
  ex({
    id: 'zirkel_koerpergewicht', name_de: 'Ganzkörper-Zirkel mit Körpergewicht in Rundenlänge',
    ausfuehrung: 'Vier bis sechs Körpergewichtsübungen ohne Pause nacheinander, so lange wie eine Kampfrunde. Danach eine Pause wie zwischen den Runden. Übungen nach Sportart wählen.',
    technik: ['Saubere Ausführung trotz Ermüdung', 'Übungen mit Beschwerden weglassen'],
    methoden: ['kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['keine'], belastete_regionen: ['knie', 'handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Kraftausdauer im Rundenformat
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'zirkel_kettlebell', name_de: 'Kettlebell-Zirkel in Rundenlänge',
    ausfuehrung: 'Swing, Kreuzheben, Rudern und Tragen mit der Kettlebell nacheinander, so lange wie eine Kampfrunde. Danach eine Pause wie zwischen den Runden. Mehrere Durchgänge.',
    technik: ['Gewicht leichter als im Krafttraining', 'Rücken bleibt gerade'],
    methoden: ['kraftausdauer_zirkel', 'runden_hiit'], ausruestung: ['Kettlebell'], belastete_regionen: ['ruecken', 'huefte'],
    gegenanzeigen: ['ruecken'],
    schwierigkeit: 2,
    sport_relevanz: R(1, 2, 1, 1, 2, 2, 2), // Grund: Ganzkörper-Kraftausdauer wie im Grappling
    evidenz: 'kettlebell',
  }),
];

export const AUSDAUER: Exercise[] = [
  ex({
    id: 'lauf_locker', name_de: 'Lockerer Dauerlauf',
    ausfuehrung: 'In einem Tempo laufen, bei dem man sich noch unterhalten kann. Gleichmäßig über die geplante Dauer. Auf weichem Untergrund, wenn möglich.',
    technik: ['Kurze Schritte', 'Gesprächstempo'],
    methoden: ['grundlagenausdauer'], ausruestung: ['Laufen'], belastete_regionen: ['knie', 'sprunggelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: aerobe Grundlage für die Erholung zwischen Aktionen und Runden
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'gehen_bergauf', name_de: 'Zügiges Gehen bergauf',
    ausfuehrung: 'Eine Steigung oder Treppe in zügigem Tempo hinaufgehen. Das Tempo so wählen, dass man noch sprechen kann. Locker zurückgehen.',
    technik: ['Aufrecht gehen', 'Gleichmäßig atmen'],
    methoden: ['grundlagenausdauer'], ausruestung: ['Laufen'], belastete_regionen: ['knie'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: schonende Grundlage, gut im Wiedereinstieg und für Schwergewichte
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'lauf_tempo', name_de: 'Tempolauf-Intervalle',
    ausfuehrung: 'Nach dem Aufwärmen mehrere Abschnitte von drei bis vier Minuten zügig laufen. Dazwischen locker traben. Tempo so, dass alle Abschnitte gleich schnell bleiben.',
    technik: ['Gleichmäßiges Tempo', 'Nicht zu schnell beginnen'],
    methoden: ['tempo_intervalle'], ausruestung: ['Laufen'], belastete_regionen: ['knie', 'sprunggelenk'],
    schwierigkeit: 2, regression_id: 'lauf_locker',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: hebt die maximale Sauerstoffaufnahme
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'sprint_flach', name_de: 'Sprints auf flacher Strecke',
    ausfuehrung: 'Nach gründlichem Aufwärmen kurze Strecken mit voller Geschwindigkeit laufen. Langsam zurückgehen und vollständig erholen. Aufhören, wenn die Sprints langsamer werden.',
    technik: ['Gut aufwärmen', 'Volle Erholung zwischen den Sprints'],
    methoden: ['sprint_intervalle'], ausruestung: ['Laufen'], belastete_regionen: ['sprunggelenk', 'huefte', 'knie'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: wiederholte kurze Höchstbelastung wie im Kampf
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'sprint_berg', name_de: 'Bergsprints',
    ausfuehrung: 'Einen mäßig steilen Hügel mit voller Kraft hinaufsprinten. Langsam zurückgehen. Wenige, harte Wiederholungen.',
    technik: ['Kurze, kräftige Schritte', 'Oberkörper leicht nach vorne'],
    methoden: ['sprint_intervalle'], ausruestung: ['Laufen'], belastete_regionen: ['sprunggelenk', 'huefte'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 1), // Grund: Sprints mit weniger Aufprall und Verletzungsrisiko für die Oberschenkel
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'sprint_pendel', name_de: 'Pendelsprints über kurze Strecken',
    ausfuehrung: 'Zwischen zwei Markierungen hin und her sprinten und an jeder Linie schnell wenden. Kurze Belastungen, danach Pause. In Serien wiederholen.',
    technik: ['Beim Wenden tief gehen', 'Kurze Schritte vor der Linie'],
    methoden: ['sprint_intervalle', 'runden_hiit'], ausruestung: ['Laufen'], belastete_regionen: ['sprunggelenk', 'knie', 'huefte'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 2, 1, 1), // Grund: Richtungswechsel und Antritt
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'sprint_band_widerstand', name_de: 'Sprints gegen Widerstandsband',
    ausfuehrung: 'Ein Partner hält ein Band, das um die Hüfte gelegt ist. Gegen den Widerstand fünf bis zehn Meter antreten. Langsam zurück und erholen.',
    technik: ['Partner gibt gleichmäßig nach', 'Kräftiger Abdruck'],
    methoden: ['sprint_intervalle'], ausruestung: ['Widerstandsband'], belastete_regionen: ['sprunggelenk', 'huefte'],
    schwierigkeit: 2, voraussetzung: 'Trainingspartner', regression_id: 'sprint_flach',
    sport_relevanz: R(1, 2, 1, 1, 2, 1, 1), // Grund: Antritt gegen Widerstand, ähnlich dem Schieben gegen einen Gegner
    evidenz: 'widerstand_sprint',
  }),
  ex({
    id: 'ergometer_locker', name_de: 'Lockeres Fahren auf dem Fahrrad-Ergometer',
    ausfuehrung: 'Gleichmäßig in einem Tempo fahren, bei dem man sich unterhalten kann. Sattel so einstellen, dass das Knie unten fast gestreckt ist. Über die geplante Dauer.',
    technik: ['Gesprächstempo', 'Gleichmäßige Trittfrequenz'],
    methoden: ['grundlagenausdauer'], ausruestung: ['Fahrrad-Ergometer'], belastete_regionen: ['knie'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: gelenkschonende aerobe Grundlage
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'ergometer_intervalle', name_de: 'Intervalle auf dem Fahrrad-Ergometer',
    ausfuehrung: 'Nach dem Aufwärmen Abschnitte mit hoher Leistung fahren. Dazwischen locker weiterfahren. Dauer und Intensität nach Methode.',
    technik: ['Widerstand vor dem Abschnitt einstellen', 'Locker ausfahren'],
    methoden: ['tempo_intervalle', 'runden_hiit'], ausruestung: ['Fahrrad-Ergometer'], belastete_regionen: ['knie'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Intervalle ohne Aufprall
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'ergometer_vollgas', name_de: 'Kurze Vollgas-Intervalle auf dem Fahrrad-Ergometer',
    ausfuehrung: 'Wenige Sekunden mit maximaler Kraft treten. Danach locker fahren, bis man sich erholt hat. Aufhören, wenn die Leistung deutlich sinkt.',
    technik: ['Hoher Widerstand', 'Vorher gut aufwärmen'],
    methoden: ['sprint_intervalle'], ausruestung: ['Fahrrad-Ergometer'], belastete_regionen: ['knie'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Höchstbelastung ohne Lauf-Aufprall
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'rudern_locker', name_de: 'Lockeres Rudern am Rudergerät',
    ausfuehrung: 'Gleichmäßig rudern: zuerst Beine, dann Oberkörper, dann Arme. Zurück in umgekehrter Reihenfolge. Gesprächstempo über die geplante Dauer.',
    technik: ['Kraft kommt aus den Beinen', 'Rücken bleibt gerade'],
    methoden: ['grundlagenausdauer'], ausruestung: ['Rudergerät'], belastete_regionen: ['ruecken'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Ganzkörper-Ausdauer mit Zugbewegung
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'rudern_intervalle', name_de: 'Intervalle am Rudergerät',
    ausfuehrung: 'Nach dem Aufwärmen Abschnitte mit hohem Tempo rudern. Dazwischen locker weiterrudern. Dauer nach Methode.',
    technik: ['Saubere Technik auch bei Ermüdung', 'Schlagzahl nicht übertreiben'],
    methoden: ['tempo_intervalle', 'runden_hiit'], ausruestung: ['Rudergerät'], belastete_regionen: ['ruecken'],
    schwierigkeit: 2, regression_id: 'rudern_locker',
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: intensive Ganzkörper-Intervalle
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'rudern_vollgas', name_de: 'Kurze Vollgas-Intervalle am Rudergerät',
    ausfuehrung: 'Wenige Züge mit maximaler Kraft rudern. Danach locker weiterrudern, bis man erholt ist. Aufhören, wenn die Leistung sinkt.',
    technik: ['Kräftiger Beinstoß', 'Rücken bleibt gerade'],
    methoden: ['sprint_intervalle'], ausruestung: ['Rudergerät'], belastete_regionen: ['ruecken'],
    schwierigkeit: 2,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Höchstbelastung für den ganzen Körper
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'assault_locker', name_de: 'Lockeres Fahren auf dem Assault Bike',
    ausfuehrung: 'Mit Armen und Beinen gleichmäßig fahren. Tempo so, dass man sich noch unterhalten kann. Über die geplante Dauer.',
    technik: ['Arme und Beine arbeiten zusammen', 'Gesprächstempo'],
    methoden: ['grundlagenausdauer'], ausruestung: ['Assault Bike'], belastete_regionen: ['knie'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: gelenkschonende Ganzkörper-Grundlage
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'assault_intervalle', name_de: 'Intervalle auf dem Assault Bike',
    ausfuehrung: 'Abschnitte mit hoher Leistung fahren, dazwischen locker treten. Belastung und Pause wie Kampfrunden oder nach Methode. Mehrere Durchgänge.',
    technik: ['Gleichmäßig über den Abschnitt verteilen', 'Locker ausfahren'],
    methoden: ['runden_hiit', 'tempo_intervalle'], ausruestung: ['Assault Bike'], belastete_regionen: ['knie'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Rundenintervalle ohne Aufprall
    evidenz: 'ausdauer_intervalle',
  }),
  ex({
    id: 'assault_vollgas', name_de: 'Kurze Vollgas-Intervalle auf dem Assault Bike',
    ausfuehrung: 'Wenige Sekunden mit maximaler Kraft fahren. Danach locker treten, bis man erholt ist. Aufhören, wenn die Leistung deutlich sinkt.',
    technik: ['Vorher gut aufwärmen', 'Volle Absicht'],
    methoden: ['sprint_intervalle'], ausruestung: ['Assault Bike'], belastete_regionen: ['knie'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 2, 2, 2), // Grund: Höchstbelastung für Arme und Beine
    evidenz: 'ausdauer_intervalle',
  }),
];

export const BEWEGLICHKEIT: Exercise[] = [
  ex({
    id: 'hueftbeuger_dehnung', name_de: 'Hüftbeuger-Dehnung im Kniestand',
    ausfuehrung: 'In den Kniestand mit einem Bein vorne gehen. Das Becken nach vorne schieben, bis vorne an der hinteren Hüfte ein Ziehen entsteht. Halten und Seite wechseln.',
    technik: ['Gesäß des hinteren Beins anspannen', 'Kein Hohlkreuz'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 2, 2, 1, 1, 2), // Grund: Hüftstreckung für Tritte und Guard-Arbeit
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'tauben_dehnung', name_de: 'Tauben-Dehnung (Hüftöffner)',
    ausfuehrung: 'Ein Bein angewinkelt vor dem Körper ablegen, das andere gestreckt nach hinten. Den Oberkörper langsam nach vorne senken. Halten und Seite wechseln.',
    technik: ['Becken gerade halten', 'Nur angenehmes Ziehen'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['huefte', 'knie'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 2, 2, 1, 1, 2), // Grund: Außenrotation der Hüfte für Tritte und Guard
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'hueftrotation_90_90', name_de: '90/90-Hüftrotation im Sitzen',
    ausfuehrung: 'Im Sitzen beide Beine im rechten Winkel zur Seite ablegen. Die Knie langsam zur anderen Seite kippen. Mehrmals hin und her wechseln.',
    technik: ['Oberkörper aufrecht', 'Langsam bewegen'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 2, 2, 1, 1, 2), // Grund: Hüftrotation für Bodenarbeit und Tritte
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'graetsch_dehnung', name_de: 'Grätsch-Dehnung im Sitzen (Adduktoren)',
    ausfuehrung: 'Im Sitzen die Beine weit grätschen. Mit geradem Rücken langsam nach vorne lehnen. Halten und tief atmen.',
    technik: ['Knie zeigen nach oben', 'Rücken gerade'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 2, 2, 1, 1, 2), // Grund: Beweglichkeit der Leiste für hohe Tritte und Guard
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'bws_rotation', name_de: 'Brustwirbelsäulen-Rotation im Vierfüßlerstand',
    ausfuehrung: 'Im Vierfüßlerstand eine Hand an den Hinterkopf legen. Den Ellenbogen zur Decke aufdrehen und dem Ellenbogen nachschauen. Zurück und Seite wechseln.',
    technik: ['Becken bleibt ruhig', 'Ausatmen beim Aufdrehen'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Rotation des Oberkörpers für Schläge; Teil des Schulterprogramms
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'brust_dehnung_wand', name_de: 'Brustdehnung an der Wand',
    ausfuehrung: 'Den Unterarm auf Schulterhöhe an eine Wand oder einen Türrahmen legen. Den Körper langsam weg drehen, bis die Brust dehnt. Halten und Seite wechseln.',
    technik: ['Schulter bleibt unten', 'Nur angenehmes Ziehen'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: Ausgleich zur gebeugten Kampfhaltung
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'schulter_querzug', name_de: 'Dehnung der hinteren Schulter (Querzug)',
    ausfuehrung: 'Einen Arm waagerecht vor der Brust zur anderen Seite ziehen. Mit der anderen Hand am Oberarm sanft nachdrücken. Halten und Seite wechseln.',
    technik: ['Schulter nicht hochziehen', 'Sanfter Zug'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(2, 2, 2, 2, 1, 1, 1), // Grund: hintere Schulter dehnen senkte in einer Studie Schulterverletzungen
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'sleeper_dehnung', name_de: 'Schlafposition-Dehnung (Sleeper Stretch)',
    ausfuehrung: 'Auf der Seite liegen, der untere Arm im rechten Winkel vor dem Körper. Mit der oberen Hand den Unterarm sanft Richtung Boden drücken. Halten und Seite wechseln.',
    technik: ['Sehr sanft', 'Schulter liegt stabil'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['schulter'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Innenrotation der Schulter erhalten
    evidenz: 'schutz_schulter',
  }),
  ex({
    id: 'hamstring_dehnung', name_de: 'Dehnung der Oberschenkelrückseite im Stehen',
    ausfuehrung: 'Eine Ferse auf eine niedrige Erhöhung legen, das Bein gestreckt. Mit geradem Rücken aus der Hüfte nach vorne neigen. Halten und Seite wechseln.',
    technik: ['Rücken bleibt gerade', 'Fußspitze zeigt nach oben'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 2, 2, 1, 1, 1), // Grund: Beweglichkeit für hohe Tritte
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'knie_zur_wand', name_de: 'Sprunggelenk-Mobilisation an der Wand (Knie zur Wand)',
    ausfuehrung: 'In Schrittstellung vor einer Wand stehen. Das vordere Knie zur Wand schieben, die Ferse bleibt am Boden. Langsam wiederholen und Seite wechseln.',
    technik: ['Ferse bleibt unten', 'Knie über den mittleren Zehen'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['sprunggelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Beweglichkeit des Sprunggelenks für tiefe Positionen
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'tiefe_hocke', name_de: 'Tiefe Hocke halten',
    ausfuehrung: 'Mit schulterbreiten Füßen in die tiefste mögliche Hocke gehen. Ellenbogen drücken die Knie leicht nach außen. Ruhig atmen und halten.',
    technik: ['Fersen möglichst am Boden', 'Bei Bedarf an etwas festhalten'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 2, 2, 2), // Grund: tiefe Positionen im Grappling
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'ausfallschritt_rotation', name_de: 'Ausfallschritt mit Rotation (Mobilisation)',
    ausfuehrung: 'Einen großen Schritt nach vorne machen und die Hand auf der Innenseite des vorderen Fußes aufsetzen. Den anderen Arm zur Decke aufdrehen. Zurück und Seite wechseln.',
    technik: ['Hinteres Bein gestreckt', 'Langsam aufdrehen'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['knie', 'huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Ganzkörper-Mobilisation zum Aufwärmen
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'nacken_mobilisation', name_de: 'Nacken-Mobilisation mit langsamen Kopfbewegungen',
    ausfuehrung: 'Den Kopf langsam nach vorne, zur Seite und in Drehungen bewegen. Jede Richtung einige Male, ohne Schwung. Nur im angenehmen Bereich.',
    technik: ['Keine Kreise mit Schwung', 'Schultern locker'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['nacken'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Aufwärmen vor Nackentraining
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'handgelenk_mobilisation', name_de: 'Handgelenk-Mobilisation im Vierfüßlerstand',
    ausfuehrung: 'Im Vierfüßlerstand die Hände in verschiedene Richtungen drehen und das Gewicht sanft vor und zurück verlagern. Jede Stellung einige Male. Langsam bewegen.',
    technik: ['Nur leichter Druck', 'Schmerzfrei bleiben'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['handgelenk'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: Aufwärmen vor Stütz- und Schlagarbeit
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'katze_kuh', name_de: 'Katze-Kuh (Wirbelsäule beugen und strecken)',
    ausfuehrung: 'Im Vierfüßlerstand den Rücken langsam rund machen und den Kopf senken. Danach den Rücken sanft durchhängen lassen und nach vorne schauen. Im Atemrhythmus wechseln.',
    technik: ['Langsam', 'Bewegung über die ganze Wirbelsäule'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['ruecken'],
    gegenanzeigen: [],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 1, 1, 1, 1, 1), // Grund: sanfte Mobilisation der Wirbelsäule
    evidenz: 'beweglichkeit',
  }),
  ex({
    id: 'beinpendel', name_de: 'Beinpendel vor-zurück und seitlich',
    ausfuehrung: 'Seitlich an einer Wand festhalten. Ein Bein locker vor und zurück schwingen, dann seitlich. Den Schwung langsam vergrößern.',
    technik: ['Oberkörper ruhig', 'Kontrollierter Schwung'],
    methoden: ['mobilitaet'], ausruestung: ['keine'], belastete_regionen: ['huefte'],
    schwierigkeit: 1,
    sport_relevanz: R(1, 1, 2, 2, 1, 1, 1), // Grund: dynamisches Aufwärmen vor Tritten
    evidenz: 'beweglichkeit',
  }),
];
