# Quellen für die Trainingsplanung

Stand: 20.12.2026. Jede Zahl in `src/config/sport-profiles.ts` verweist auf eine Quelle (Kürzel aus dieser Datei) oder steht als `APP_STANDARD` dort.

**Regeln für die Quellen**
- Wissenschaft: nur Reviews, Meta-Analysen, Position Stands und RCTs. Wo es keinen Review gibt (Muay Thai), gibt es Einzelstudien, und das ist jeweils vermerkt. Preprints und Blogs werden nicht verwendet.
- Wettkampfformate stammen nur aus den offiziellen Regelwerken der Verbände. Diese Regelwerke wurden am 20.12.2026 als PDF geladen und gelesen.
- Die Gewichtung der Qualitäten (0–3) ist eine Übersetzung der Review-Aussagen in eine App-Skala. Sie ist **abgeleitet**, nicht gemessen. Eine Fachperson sollte sie prüfen (siehe „Für die Fachprüfung“).
- `APP_STANDARD` heißt: Es gibt keine belastbare Quelle, der Wert ist eine vorsichtige Festlegung der App.

**Evidenzstufen in dieser Datei**
- **R**: Regelwerk (offiziell)
- **SR/MA**: systematischer Review / Meta-Analyse
- **NR**: narrativer Review / Update
- **ES**: Einzelstudie (Querschnitt, Zeit-Bewegungs-Analyse, Epidemiologie)

---

## 1. Regelwerke (Wettkampfformat)

| Kürzel | Verband / Dokument | Link | Abgeleiteter Wert | Sportart |
|---|---|---|---|---|
| `iba2026` | IBA Technical & Competition Rules, gültig ab 15.04.2026, Abschnitt 3 | https://www.iba.sport/about-iba/boxing-rules/ | Elite und Jugend: 3 Runden × 3 Min.; Junioren: 3 × 2 Min.; Pause immer 1 Min. | Boxen (Amateur) |
| `wbc2024` | WBC Rules & Regulations, Regel 3.27, und WBC Synthesized Rules for Championship Fights (Stand 23.07.2024) | https://wbcboxing.com/en/downloads/ | Titelkampf: 12 Runden × 3 Min., Pause 1 Min. | Boxen (Profi) |
| `abc2026` | ABC Unified Rules of Mixed Martial Arts (Fassung 8/2026) | https://www.abcboxing.com/wp-content/uploads/2026/08/Unified-Rules-of-MMA-8.2026.pdf | Runde 5 Min., Pause 1 Min.; 1–5 Runden (üblich 3, Titel/Hauptkampf 5); höchstens 25 Min. in 24 h | MMA |
| `wako2022` | WAKO Kickboxing Rules, 04.05.2022, v.2 | https://www.kickboxing.fi/wp-content/uploads/2025/03/WAKO-kickboxing-rules.pdf (Kopie des WAKO-Dokuments; wako.sport lädt ohne JavaScript nicht) | Ringsport (K1, Low Kick, Full Contact), Junioren und Senioren: 3 × 2 Min., Pause 1 Min. | Kickboxen |
| `ifma2026` | IFMA Rules & Regulations v3.057, 11.05.2026, Regel 7 und 16.4 | https://muaythai.sport/about-muaythai/muaythai-rules/ | Elite: 3 × 3 Min., Pause 1 Min.; U18: 3 × 2 Min.; normal 1 Kampf pro Tag, Ausnahmen bis 3 Kämpfe mit mind. 2 h Pause | Muay Thai (Amateur) |
| `uww2026` | UWW International Wrestling Rules, Januar 2026, Art. 11 und 22 | https://uww.org/governance/olympic-wrestling-rules | U20/U23/Senioren: 2 × 3 Min., Pause 30 s; U15/U17: 2 × 2 Min.; mind. 20 Min. Pause zwischen zwei Kämpfen; Gewichtsklasse über 2 Tage; Wiegen am Morgen des Wettkampfs, zweites Wiegen am 2. Morgen | Ringen |
| `ijf2023` | IJF Sport and Organisation Rules, Fassung 24.03.2023, Abschnitt 2.4 und 6.2 | https://www.ijf.org/documents | Senioren, Junioren, Kadetten: 4 Min. (Golden Score bei Gleichstand); offizielles Wiegen am Vortag | Judo |
| `bja2026` | British Judo Amendments to the IJF Contest Rules, gültig ab 06.07.2026, Abschnitt 3.2 | https://www.britishjudo.org.uk/ | bestätigt 4 Min. für Kadetten, Junioren und Senioren (aktuelle Fassung; die IJF-SOR 2026 war zu groß zum Laden) | Judo |
| `ibjjf2024` | IBJJF Rules Book, Juni 2024 (v6.0) | https://ibjjf.com/books-videos | Erwachsene: Weiß 5, Blau 6, Lila 7, Braun 8, Schwarz 10 Min.; Juvenile 5 Min.; Master meist 5–6 Min.; Finals teils doppelte Zeit | BJJ |

**Nicht geladen / nicht verifiziert**
- Profi-Muay-Thai (Stadionformat in Thailand): keine offizielle Quelle gefunden → im Profil nicht als Zahl, nur als Hinweis.
- Profi-Kickboxen (z. B. K-1-Promotionen): nur Veranstalter-Regeln, kein Verband → nicht übernommen.
- ADCC-Regeln: Seite lehnt automatische Abrufe ab (HTTP 403) → nicht übernommen.
- Turnierkämpfe pro Tag: bei Judo, Ringen und BJJ ergibt sich die Zahl aus dem K.-o.-System und der Teilnehmerzahl. BJJ: 4–6 Kämpfe pro Wettkampftag laut `andreato2017` (Review). Für Judo und Ringen ist nur die Struktur belegt (`ijf2023`, `uww2026`); die Spanne „bis 5–6“ ist `APP_STANDARD`.

---

## 2. Leistungsprofile (Reviews)

| Kürzel | Quelle | DOI | Kernaussage → Regel in der App | Stufe | Sportart |
|---|---|---|---|---|---|
| `james2016` | James LP et al. (2016) The Physiological Determinants of Mixed Martial Arts and Combat Sports: A Systematic Review. Sports Med 46(10):1525–51 | [10.1007/s40279-016-0493-1](https://doi.org/10.1007/s40279-016-0493-1) | Maximalkraft, Schnellkraft und anaerobe Werte unterscheiden höher- von niedrigklassigen Kämpfern, aerobe Leistung meist nicht. Grappler eher Maximalkraft und längere anaerobe Belastungen, Striker eher schnelle, kurze. → Kraft und Schnellkraft hoch gewichtet in allen Profilen; Grappling-Profile mit Maximalkraft 3. | SR | MMA, alle |
| `chaabene2015` | Chaabène H et al. (2015) Amateur boxing: physical and physiological attributes. Sports Med 45(3):337–52 | [10.1007/s40279-014-0274-7](https://doi.org/10.1007/s40279-014-0274-7) | Hohe kardiorespiratorische Fitness für Runden und Erholung; Kraft und Schnellkraft von Ober- und Unterkörper sind Leistungsfaktoren. → Boxen: aerobe Grundlage 3, Schnellkraft 3. | NR | Boxen |
| `beattie2022` | Beattie K, Ruddock AD (2022) The Role of Strength on Punch Impact Force in Boxing. JSCR 36(10):2957–69 | [10.1519/JSC.0000000000004252](https://doi.org/10.1519/JSC.0000000000004252) | Maximalkraft der Beine sowie Schnellkraft von Ober- und Unterkörper hängen mit der Schlagkraft zusammen; Maximalkraft des Oberkörpers nicht. → Schlagsport: Maximalkraft vor allem Beine, Oberkörper Schnellkraft. | SR | Boxen, Schlagsport |
| `beattie2025` | Beattie K, Ruddock AD (2025) Strength and conditioning practices in boxing. JSCR 39(6):672–9 | [10.1519/JSC.0000000000005088](https://doi.org/10.1519/JSC.0000000000005088) | Umfrage: Maximalkraft wird im Boxen am wenigsten trainiert. → Hinweis, dass das Zusatztraining hier eine Lücke füllt. | ES | Boxen |
| `slimani2017kb` | Slimani M et al. (2017) Kickboxing review: anthropometric, psychophysiological and activity profiles and injury epidemiology. Biol Sport 34(2):185–96 | [10.5114/biolsport.2017.65338](https://doi.org/10.5114/biolsport.2017.65338) | Belastung:Pause Elite ca. 1:1, Amateur/national 1:2–1:5; hohe anaerobe Leistung; Kopfverletzungen häufig. → Conditioning-Verhältnisse Kickboxen. | NR | Kickboxen, Muay Thai |
| `slimani2017lk` | Slimani M et al. (2017) Time-motion analysis in low-kick kickboxing. IJSPP 12(2):182–9 | [10.1123/ijspp.2015-0659](https://doi.org/10.1123/ijspp.2015-0659) | Belastung:Pause gesamt ca. 1:1,5, hochintensive Aktionen ca. 1:6. → Sprintintervalle mit langer Pause. | ES | Kickboxen |
| `slimani2017rpe` | Slimani M et al. (2017) Session-RPE in combat sports: systematic review. JSCR 31(10):2889–902 | [10.1519/JSC.0000000000002047](https://doi.org/10.1519/JSC.0000000000002047) | Session-RPE ist in Kampfsportarten gültig. → Belastungssteuerung (Paket 2). | SR | alle |
| `andreato2017` | Andreato LV et al. (2017) Physical and Physiological Profiles of Brazilian Jiu-Jitsu Athletes: a Systematic Review. Sports Med Open 3:9 | [10.1186/s40798-016-0069-5](https://doi.org/10.1186/s40798-016-0069-5) | 4–6 Kämpfe pro Wettkampftag; VO2max 42–52 ml/kg/min unterscheidet Niveaus kaum; Maximal-, isometrische und Kraftausdauer hängen mit Erfolg zusammen; Griff zentral. → BJJ: Griff 3, Isometrie 3, aerob 2. | SR | BJJ |
| `andreato2015` | Andreato LV et al. (2015) Simulated BJJ competition (4 Kämpfe × 10 Min.). JSCR | [10.1519/JSC.0000000000000819](https://doi.org/10.1519/JSC.0000000000000819) | Griffkraft und Griffausdauer fallen über mehrere Kämpfe ab. → Griffausdauer als Schwerpunkt BJJ. | ES | BJJ |
| `chaabene2017` | Chaabene H et al. (2017) Physical and physiological attributes of wrestlers: an update. JSCR 31(5):1411–42 | [10.1519/JSC.0000000000001738](https://doi.org/10.1519/JSC.0000000000001738) | Anaerobe Leistung und Kapazität unterscheiden Niveaus; Maximal-, isometrische, explosive Kraft und Kraftausdauer wichtig; aerobe Leistung wichtig; Beweglichkeit nicht entscheidend. → Ringen: Maximalkraft 3, anaerob 3, Beweglichkeit 1. | NR | Ringen |
| `franchini2011` | Franchini E et al. (2011) Physiological profiles of elite judo athletes. Sports Med 41(2):147–66 | [10.2165/11538580-000000000-00000](https://doi.org/10.2165/11538580-000000000-00000) | Elite: höhere anaerobe Leistung und Kapazität des Oberkörpers; VO2max ca. 50–55 (Männer) bzw. 40–45 (Frauen), unterscheidet nicht; isometrische Kraftausdauer noch zu wenig untersucht. → Judo: anaerob 3, Zug/Griff hoch. | NR | Judo |
| `torresluque2016` | Torres-Luque G et al. (2016) Physical and Physiological Characteristics of Judo Athletes: An Update. Sports (Basel) 4(1):20 | [10.3390/sports4010020](https://doi.org/10.3390/sports4010020) | bestätigt das Profil aus `franchini2011` mit neueren Studien. | NR | Judo |
| `chaabene2018` | Chaabene H et al. (2018) Sport-specific tests in Olympic combat sports. Front Physiol 9:386 | [10.3389/fphys.2018.00386](https://doi.org/10.3389/fphys.2018.00386) | Übersicht sportspezifischer Leistungstests. → später für Fortschrittstests. | SR | Boxen, Judo, Ringen, Taekwondo |
| `bridge2014` | Bridge CA et al. (2014) Physical and physiological profiles of taekwondo athletes. Sports Med 44(6):713–33 | [10.1007/s40279-014-0159-9](https://doi.org/10.1007/s40279-014-0159-9) | Hohe anaerobe Leistung, Schnellkraft der Beine, Beweglichkeit. → Basis für „Andere – Schlag/Tritt“. | NR | Taekwondo („Andere“) |
| `chaabene2012` | Chaabène H et al. (2012) Physical and physiological profile of elite karate athletes. Sports Med 42(10):829–43 | [10.1007/BF03262297](https://doi.org/10.1007/BF03262297) | Aerobe Kapazität für Erholung; Schnellkraft von Ober- und Unterkörper entscheidend (eher bei geringen Lasten); Beweglichkeit wichtig für hohe Tritte. → Basis für „Andere – Schlag/Tritt“. Verifiziert. | NR | Karate („Andere“) |

## 3. Belastungsstruktur MMA (Einzelstudien)

| Kürzel | Quelle | DOI | Aussage | Stufe |
|---|---|---|---|---|
| `delvecchio2011` | Del Vecchio FB et al. (2011) Time-motion analysis of MMA. Percept Mot Skills | [10.2466/05.25.PMS.112.2.639-648](https://doi.org/10.2466/05.25.PMS.112.2.639-648) | Belastung:Pause ca. 1:2 bis 1:4. | ES |
| `miarka2016` | Miarka B et al. (2016) MMA time-motion by outcome. JSCR | [10.1519/JSC.0000000000001287](https://doi.org/10.1519/JSC.0000000000001287) | Wechsel von Stand- und Bodenphasen; bestätigt intermittierendes Profil. | ES |
| `coswig2016` | Coswig VS et al. (2016) MMA simulated bout 3 × 5 Min. JSCR | [10.1519/JSC.0000000000001340](https://doi.org/10.1519/JSC.0000000000001340) | Simulierter Kampf im Wettkampfformat ist hoch glykolytisch. | ES |

## 4. Muay Thai (kein Review vorhanden)

In PubMed gibt es **keinen** Review zu Muay Thai (Suche vom 20.12.2026). Deshalb ist das Kickbox-Profil die Basis. Ergänzt wird es durch das Regelwerk (`ifma2026`) und diese Einzelstudien:

| Kürzel | Quelle | DOI | Aussage | Stufe |
|---|---|---|---|---|
| `crisafulli2009` | Crisafulli A et al. (2009) Simulated Muay Thai match. Appl Physiol Nutr Metab | [10.1139/H09-002](https://doi.org/10.1139/H09-002) | Aerobe und glykolytische Energiebereitstellung; VO2 über der anaeroben Schwelle. → aerob 2, anaerob 3. | ES |
| `strotmeyer2016` | Strotmeyer S et al. (2016) Injuries in Muay Thai. Inj Epidemiol | [10.1186/s40621-016-0095-2](https://doi.org/10.1186/s40621-016-0095-2) | Im Kampf mehr Verletzungen an Armen/Beinen (58 %) als am Kopf. | ES |
| `bell2026` | Bell et al. (2026) Injuries in GB amateur Muay Thai. J Sports Med Phys Fitness | [10.23736/S0022-4707.26.17922-5](https://doi.org/10.23736/S0022-4707.26.17922-5) | Kopf 48,9 % der Verletzungen. | ES |
| `vaseenon2015` | Vaseenon T et al. (2015) Foot and ankle problems in Muay Thai. J Med Assoc Thai (kein DOI) | – | Fuß- und Sprunggelenkbeschwerden häufig, verkürzte Wadenmuskulatur bei 57 %. → Prehab Wade/Sprunggelenk. | ES |
| `wasacz2022` | Wąsacz W et al. (2022) Muay Thai vs. BJJ fitness. IJERPH | [10.3390/ijerph19148451](https://doi.org/10.3390/ijerph19148451) | unterschiedliche Fitnessprofile von Striking und Grappling. | ES |

**Clinch:** Es gibt keine Zeit-Bewegungs-Studie zum Clinch. Nacken- und Griffbelastung im Clinch sind deshalb `APP_STANDARD`; sie stützen sich nur auf das Regelwerk, das den Clinch erlaubt.

## 5. Verletzungen

| Kürzel | Quelle | DOI | Aussage → Prehab | Stufe | Sportart |
|---|---|---|---|---|---|
| `lystad2014` | Lystad RP et al. (2014) Injury incidence in MMA: systematic review and meta-analysis. Orthop J Sports Med | [10.1177/2325967113518492](https://doi.org/10.1177/2325967113518492) | Kopf 66,8–78 %, danach Handgelenk/Hand 6–12 %. | SR/MA | MMA |
| `alevras2022` | Alevras AJ et al. (2022) Epidemiology of injuries in amateur boxing: systematic review and meta-analysis. J Sci Med Sport 25(12):995–1001 | [10.1016/j.jsams.2022.09.165](https://doi.org/10.1016/j.jsams.2022.09.165) | Wettkampf: Kopf/Hals 72 %; Training: obere Extremität 49 %, meist Zerrungen/Verstauchungen. → Prehab Schulter, Handgelenk. | SR/MA | Boxen |
| `donnelly2023` | Donnelly RR et al. (2023) Head trauma in boxing: systematic review and meta-analysis. Clin J Sport Med 33(6):658–74 | [10.1097/JSM.0000000000001195](https://doi.org/10.1097/JSM.0000000000001195) | Kopftraumata relevant. → kein Einfluss auf Kraftübungen; Hinweis Nackenkraft (Wirkung nicht belegt). | SR/MA | Boxen |
| `polmann2020` | Polmann H et al. (2020) Dentofacial injuries in combat sports. Dent Traumatol | [10.1111/edt.12508](https://doi.org/10.1111/edt.12508) | Gesichtsverletzungen häufig. → nur Hinweis. | SR/MA | alle Schlagsportarten |
| `pocecco2013` | Pocecco E et al. (2013) Injuries in judo: a systematic literature review. Br J Sports Med | [10.1136/bjsports-2013-092886](https://doi.org/10.1136/bjsports-2013-092886) | Knie, Schulter, Finger am häufigsten; chronisch Finger, unterer Rücken. | SR | Judo |
| `jaeggi2015` | Jäggi U et al. (2015) Verletzungen in Judo, Taekwondo und Ringen – systematischer Review. Sportverletz Sportschaden 29(4):219–25 | [10.1055/s-0041-106939](https://doi.org/10.1055/s-0041-106939) | Extremitäten besonders betroffen (Reviews mit geringer bis mittlerer Qualität). | SR | Judo, Ringen |
| `maunder2025` | Maunder DJ et al. (2025) Shoulder and elbow injuries in wrestling: systematic review. Sports Health 18(5) | [10.1177/19417381251388438](https://doi.org/10.1177/19417381251388438) | Schulter und Ellbogen zusammen 21,2 % aller Verletzungen; Schulter 14,1 % (Rotatorenmanschette, AC-Gelenk, Instabilität), Ellbogen 7,2 %. | SR | Ringen |
| `carfagno2026` | Carfagno J et al. (2026) Orthopedic injuries in competitive wrestling. Iowa Orthop J 46(2):130–8 (kein DOI, PMID 43178154) | – | Viele Verletzungen beim Takedown; Schulter, Ellbogen, Hüfte, Knie, Nacken. | NR | Ringen |
| `hewett2005` | Hewett TE et al. (2005) Wrestling injuries (Kinder/Jugend). Med Sport Sci 48:152–78 | [10.1159/000084288](https://doi.org/10.1159/000084288) | Kopf/Wirbelsäule/Rumpf am häufigsten, dann Arme und Beine. | SR | Ringen (Jugend) |
| `santos2024` | Santos et al. (2024) BJJ injuries: integrative review. Rev Bras Ortop | [10.1055/s-0044-1785662](https://doi.org/10.1055/s-0044-1785662) | Knie, Brust/Rippen, dann Schulter. | NR | BJJ |
| `eustaquio2021` | Eustaquio JMJ et al. (2021) BJJ injuries. Acta Ortop Bras | [10.1590/1413-785220212906240726](https://doi.org/10.1590/1413-785220212906240726) | Knie 29,8 %, meist Innenband. | ES | BJJ |
| `scoggin2014` | Scoggin JF et al. (2014) Injuries during BJJ competition. Orthop J Sports Med | [10.1177/2325967114522184](https://doi.org/10.1177/2325967114522184) | Im Wettkampf ist der Ellbogen am häufigsten verletzt (Armhebel); Rippen. | ES | BJJ |
| `hunker2023` | Hunker et al. (2023) BJJ injuries survey. Cureus | [10.7759/cureus.37502](https://doi.org/10.7759/cureus.37502) | Finger/Hand 78,6 %, Knie 61,5 % der Befragten. | ES | BJJ |

---

## 6. Was `APP_STANDARD` bleibt

- **Gewichtung 0–3** für Griff, Nacken und Beweglichkeit in den Schlagsportarten: Die Reviews untersuchen das kaum.
- **Nackentraining** (alle Sportarten): Kein Review belegt, dass Nackenkraft Verletzungen im Kampfsport verhindert. Nacken wird vorsichtig gewichtet und nur mit isometrischen, langsamen Übungen dosiert.
- **Muay-Thai-Clinch**: Griff 2 und Nacken 2 ohne Studie.
- **Conditioning-Formate**: Die Rundenlänge stammt aus dem Regelwerk. Wie viele Durchgänge in einer Einheit sinnvoll sind, ist `APP_STANDARD`.
- **Bevorzugte Methoden pro Qualität**: Verweise auf Teil C (`training-methods.ts`). Deren Parameter und Quellen kommen in Paket 2.
- **Phasen-Schwerpunkte** je Sportart: aus den Profilen abgeleitet, keine Studie zur Periodisierung im einzelnen Kampfsport.
- **Wechselwirkung mit dem Vereinstraining**: aus den Profilen abgeleitet (z. B. viel spezifische Kraftausdauer im Randori), nicht gemessen.
- **Fallback-Profile für „Andere“**: Mischung der passenden Profile.

## 7. Für die Fachprüfung (zuerst ansehen)

1. Die Gewichtung 0–3 in jedem Profil, besonders Maximalkraft im Schlagsport und Beweglichkeit im Ringen.
2. Die Conditioning-Formate: Passen die Belastung:Pause-Verhältnisse und die Wiederholungen?
3. Muay Thai: Hier ist am meisten `APP_STANDARD` (Clinch, Nacken).
4. Prehab-Schwerpunkte und die Übungen, die vorsichtig dosiert werden.
