// Quellen-Kürzel für alle Trainingswerte – jedes Kürzel steht in docs/sources.md (ein Test prüft das).
// APP_STANDARD = keine belastbare Quelle, vorsichtige Festlegung der App.

export const APP_STANDARD = 'APP_STANDARD' as const;

/** Quellen-Kürzel – müssen in docs/sources.md stehen (der Test prüft das). */
export const SOURCE_IDS = [
  // Regelwerke
  'iba2026', 'wbc2024', 'abc2026', 'wako2022', 'ifma2026', 'uww2026', 'ijf2023', 'bja2026', 'ibjjf2024',
  // Leistungsprofile
  'james2016', 'chaabene2015', 'beattie2022', 'beattie2025', 'slimani2017kb', 'slimani2017lk', 'slimani2017rpe',
  'andreato2017', 'andreato2015', 'chaabene2017', 'franchini2011', 'torresluque2016', 'chaabene2018',
  'bridge2014', 'chaabene2012',
  // MMA-Belastung
  'delvecchio2011', 'miarka2016', 'coswig2016',
  // Muay Thai (Einzelstudien)
  'crisafulli2009', 'strotmeyer2016', 'bell2026', 'vaseenon2015', 'wasacz2022',
  // Verletzungen
  'lystad2014', 'alevras2022', 'donnelly2023', 'polmann2020', 'pocecco2013', 'jaeggi2015', 'maunder2025',
  'carfagno2026', 'hewett2005', 'santos2024', 'eustaquio2021', 'scoggin2014', 'hunker2023',
  // Trainingsmethoden (Teil C)
  'helgerud2007', 'wen2019', 'vasconcelos2020', 'yue2025', 'ojedaaravena2023', 'cidcalfucura2023', 'hartmann2015',
  'acsm2009', 'acsm2026', 'swinton2024', 'oranchuk2019', 'garrett2023', 'eliason2023', 'chavarronieto2021',
  // Belastung und Regeneration (Teil D)
  'ralston2017', 'robinson2024', 'grgic2022', 'jukic2023', 'dunn2022', 'schumann2022', 'huiberts2024', 'bosquet2007', 'mujika2003', 'foster2001', 'haddad2017',
  'vachon2021', 'pyne2009', 'sousa2019', 'issurin2008', 'sporer2003', 'robineau2016',
  // Übungsbibliothek (Teil A)
  'seitz2014', 'asghari2025', 'lin2026', 'ramirezcampillo2023', 'berton2018', 'suchomel2018', 'liao2022', 'zhang2023',
  'rodriguezperea2023', 'dong2023', 'lin2024', 'zhang2025', 'vandyk2019', 'haroy2019', 'seitzhaff2016', 'alattar2022', 'rivera2017',
  'andersson2017', 'wright2021', 'fernandezgalvan2022', 'calatayud2015', 'konrad2024', 'arntz2023', 'lum2020', 'garciacarrillo2023',
  'hadjisavvas2024', 'ivanic2024', 'kons2020', 'kons2018', 'serafim2023',
  // Ernährung (Schritt 5)
  'jaeger2017', 'schoenfeld2018', 'ricci2025', 'efsa2023selen', 'efsa2015calcium', 'efsa2015iron',
] as const;
export type SourceId = (typeof SOURCE_IDS)[number];
export type Ref = readonly (SourceId | typeof APP_STANDARD)[];
