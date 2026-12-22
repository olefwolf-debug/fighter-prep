// Körperregionen für Verletzungen/Beschwerden – App-Standardwerte, keine medizinische Bewertung.
// 1) Aus dem Freitext („Verletzungen oder Beschwerden“, Wiedereinstieg) wird erkannt, welche Region betroffen ist.
// 2) Übungen, die diese Region stark belasten, darf der KI-Plan nicht enthalten (Prüfung im Code,
//    soweit über Namen prüfbar). Die Liste wird der KI auch vorab genannt, damit sie Alternativen wählt.
// Teilwort-Suche in Kleinschreibung, Umlaute werden als ae/oe/ue erkannt, andere Akzente fallen weg.
// Begriffe mit Leerzeichen vorne und hinten zählen nur als ganzes Wort (z. B. englisch „hip“, spanisch „pie“).

export type BodyRegion = 'knie' | 'schulter' | 'ruecken' | 'handgelenk' | 'sprunggelenk' | 'ellenbogen' | 'nacken' | 'huefte';

export const INJURY_REGIONS: Record<BodyRegion, { label: string; keywords: string[]; avoid: string[] }> = {
  knie: {
    label: 'Knie',
    keywords: ['knie', 'meniskus', 'kreuzband', 'patella', 'innenband', 'außenband knie',
      // Englisch und Spanisch
      'knee', 'menisc', 'cruciate', ' acl ', ' mcl ', 'kneecap', 'rodilla', 'ligamento cruzado', 'rotula', 'rotuliano',
    ],
    avoid: ['kniebeuge', 'squat', 'ausfallschritt', 'lunge', 'pistol', 'bulgarian', 'box jump', 'sprungkniebeuge', 'jump squat', 'burpee', 'tuck jump', 'skippings',
      'step-up jump', 'high knees', 'sentadilla', 'zancada', 'salto', 'rodillas altas',
    ],
  },
  schulter: {
    label: 'Schulter',
    keywords: ['schulter', 'rotatorenmanschette', 'schlüsselbein', 'ac-gelenk', 'ac gelenk',
      // Englisch und Spanisch
      'shoulder', 'rotator cuff', 'collarbone', 'clavicle', 'hombro', 'manguito', 'clavicula',
    ],
    avoid: ['schulterdrücken', 'overhead press', 'überkopf', 'klimmzug', 'pull-up', 'pullup', 'dips', 'handstand', 'bankdrücken', 'bench press', 'snatch', 'reißen', 'push press',
      'shoulder press', 'overhead', 'chin-up', 'por encima de la cabeza', 'press militar', 'press de hombro', 'press de banca', 'dominada', 'fondos', 'el pino', 'arrancada',
    ],
  },
  ruecken: {
    label: 'Rücken',
    keywords: ['rücken', 'bandscheibe', 'lendenwirbel', 'wirbelsäule', 'ischias', 'hexenschuss', 'lws', 'bws',
      // Englisch und Spanisch
      ' back ', 'spine', 'spinal', 'lumbar', 'slipped disc', 'herniated', 'sciatic', 'espalda', 'columna', 'ciatica', 'lumbago', 'lumbalgia', 'hernia discal',
    ],
    avoid: ['kreuzheben', 'deadlift', 'good morning', 'kettlebell swing', 'kb swing', 'clean', 'umsetzen', 'superman', 'sit-up', 'situp', 'russian twist',
      'peso muerto', 'giro ruso', 'cargada de potencia', 'cargadas de potencia', 'swing',
    ],
  },
  handgelenk: {
    label: 'Handgelenk/Hand',
    keywords: ['handgelenk', 'hand ', 'hand,', 'finger', 'daumen', 'mittelhand', 'boxerfraktur',
      // Englisch und Spanisch
      'wrist', ' hand ', ' hands ', 'thumb', 'knuckle', 'metacarp', 'muneca', ' mano ', ' manos ', ' dedo ', ' dedos ', 'pulgar', 'nudillo',
    ],
    avoid: ['liegestütz', 'push-up', 'pushup', 'handstand', 'front squat', 'frontkniebeuge', 'sandsack', 'pratzen', 'bear crawl', 'bärengang', 'bergsteiger', 'mountain climber', 'planche',
      'press-up', 'press up', 'push up', 'heavy bag', 'punch bag', 'punching bag', 'focus mitt', 'flexiones', ' flexion plus ', ' de flexion abajo ', ' saco ', 'paso del oso', 'sentadilla frontal', 'manoplas', 'escalador',
    ],
  },
  sprunggelenk: {
    label: 'Sprunggelenk/Fuß',
    keywords: ['sprunggelenk', 'knöchel', 'fuß', 'achilles', 'umgeknickt', 'bänderriss', 'ferse',
      // Englisch und Spanisch
      'ankle', ' foot ', ' feet ', ' heel ', ' toe ', ' toes ', 'tobillo', ' pie ', ' pies ', ' talon ', 'aquiles', 'esguince',
    ],
    avoid: ['sprünge', 'hocksprung', 'strecksprung', 'sprungserie', 'jump', 'springseil', 'seilspringen', 'sprint', 'burpee', 'skippings', 'hopser', 'plyo',
      'skipping', 'double under', 'high knees', 'hops', 'bounding', 'salto', 'saltar', 'a la comba', 'con comba', 'esprint', 'pliometr', 'rodillas altas',
    ],
  },
  ellenbogen: {
    label: 'Ellenbogen',
    keywords: ['ellenbogen', 'ellbogen', 'tennisarm', 'golferarm',
      // Englisch und Spanisch
      'elbow', 'epicondylitis', 'epicondilitis', ' codo ', ' codos ',
    ],
    avoid: ['dips', 'trizepsdrücken', 'skull crusher', 'klimmzug', 'pull-up', 'bizepscurl', 'bizeps-curl', 'hammer curl',
      'chin-up', 'triceps extension', 'triceps press', 'biceps curl', 'press-up', 'fondos', 'dominada', 'press frances', 'curl de biceps', 'curl martillo',
    ],
  },
  nacken: {
    label: 'Nacken/Hals',
    keywords: ['nacken', 'halswirbel', 'hws', 'schleudertrauma',
      // Englisch und Spanisch
      'neck', 'whiplash', 'cervical', 'cuello', ' nuca ', 'latigazo',
    ],
    avoid: ['nackenbrücke', 'neck bridge', 'nackenhebe', 'shrug', 'kopfstand', 'brücke auf dem kopf',
      'headstand', 'puente de cuello', 'encogimiento',
    ],
  },
  huefte: {
    label: 'Hüfte/Leiste',
    keywords: ['hüfte', 'hüft', 'leiste', 'adduktor', 'hüftbeuger',
      // Englisch und Spanisch
      ' hip ', ' hips ', 'groin', 'adductor', 'cadera', ' ingle ', 'aductor', 'inguinal',
    ],
    avoid: ['ausfallschritt', 'lunge', 'kniebeuge', 'squat', 'sprint', 'high kick', 'beinheben', 'spagat',
      'leg raise', 'splits', 'zancada', 'sentadilla', 'esprint', 'patada alta', 'elevacion de piernas', 'elevaciones de piernas',
    ],
  },
};
