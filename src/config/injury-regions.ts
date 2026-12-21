// Körperregionen für Verletzungen/Beschwerden – App-Standardwerte, keine medizinische Bewertung.
// 1) Aus dem Freitext („Verletzungen oder Beschwerden“, Wiedereinstieg) wird erkannt, welche Region betroffen ist.
// 2) Übungen, die diese Region stark belasten, darf der KI-Plan nicht enthalten (Prüfung im Code,
//    soweit über Namen prüfbar). Die Liste wird der KI auch vorab genannt, damit sie Alternativen wählt.
// Teilwort-Suche in Kleinschreibung, Umlaute werden als ae/oe/ue erkannt.

export type BodyRegion = 'knie' | 'schulter' | 'ruecken' | 'handgelenk' | 'sprunggelenk' | 'ellenbogen' | 'nacken' | 'huefte';

export const INJURY_REGIONS: Record<BodyRegion, { label: string; keywords: string[]; avoid: string[] }> = {
  knie: {
    label: 'Knie',
    keywords: ['knie', 'meniskus', 'kreuzband', 'patella', 'innenband', 'außenband knie'],
    avoid: ['kniebeuge', 'squat', 'ausfallschritt', 'lunge', 'pistol', 'bulgarian', 'box jump', 'sprungkniebeuge', 'jump squat', 'burpee', 'tuck jump', 'skippings'],
  },
  schulter: {
    label: 'Schulter',
    keywords: ['schulter', 'rotatorenmanschette', 'schlüsselbein', 'ac-gelenk', 'ac gelenk'],
    avoid: ['schulterdrücken', 'overhead press', 'überkopf', 'klimmzug', 'pull-up', 'pullup', 'dips', 'handstand', 'bankdrücken', 'bench press', 'snatch', 'reißen', 'push press'],
  },
  ruecken: {
    label: 'Rücken',
    keywords: ['rücken', 'bandscheibe', 'lendenwirbel', 'wirbelsäule', 'ischias', 'hexenschuss', 'lws', 'bws'],
    avoid: ['kreuzheben', 'deadlift', 'good morning', 'kettlebell swing', 'kb swing', 'clean', 'umsetzen', 'superman', 'sit-up', 'situp', 'russian twist'],
  },
  handgelenk: {
    label: 'Handgelenk/Hand',
    keywords: ['handgelenk', 'hand ', 'hand,', 'finger', 'daumen', 'mittelhand', 'boxerfraktur'],
    avoid: ['liegestütz', 'push-up', 'pushup', 'handstand', 'front squat', 'frontkniebeuge', 'sandsack', 'pratzen', 'bear crawl', 'bärengang', 'bergsteiger', 'mountain climber', 'planche'],
  },
  sprunggelenk: {
    label: 'Sprunggelenk/Fuß',
    keywords: ['sprunggelenk', 'knöchel', 'fuß', 'achilles', 'umgeknickt', 'bänderriss', 'ferse'],
    avoid: ['sprünge', 'hocksprung', 'strecksprung', 'sprungserie', 'jump', 'springseil', 'seilspringen', 'sprint', 'burpee', 'skippings', 'hopser', 'plyo'],
  },
  ellenbogen: {
    label: 'Ellenbogen',
    keywords: ['ellenbogen', 'ellbogen', 'tennisarm', 'golferarm'],
    avoid: ['dips', 'trizepsdrücken', 'skull crusher', 'klimmzug', 'pull-up', 'bizepscurl', 'bizeps-curl', 'hammer curl'],
  },
  nacken: {
    label: 'Nacken/Hals',
    keywords: ['nacken', 'halswirbel', 'hws', 'schleudertrauma'],
    avoid: ['nackenbrücke', 'neck bridge', 'nackenhebe', 'shrug', 'kopfstand', 'brücke auf dem kopf'],
  },
  huefte: {
    label: 'Hüfte/Leiste',
    keywords: ['hüfte', 'hüft', 'leiste', 'adduktor', 'hüftbeuger'],
    avoid: ['ausfallschritt', 'lunge', 'kniebeuge', 'squat', 'sprint', 'high kick', 'beinheben', 'spagat'],
  },
};
