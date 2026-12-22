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

## 6. Trainingsmethoden (Teil C, `src/config/training-methods.ts`)

| Kürzel | Quelle | DOI | Kernaussage → Regel in der App | Stufe |
|---|---|---|---|---|
| `helgerud2007` | Helgerud J et al. (2007) Aerobic high-intensity intervals improve VO2max more than moderate training. Med Sci Sports Exerc 39(4):665–71 | [10.1249/mss.0b013e3180304570](https://doi.org/10.1249/mss.0b013e3180304570) | 4 × 4 Min. bei 90–95 % HFmax mit 3 Min. aktiver Pause: VO2max +7,2 %; 15/15: +5,5 %; beides mehr als gleich viel Arbeit an der Laktatschwelle oder bei 70 % HFmax. → Methode „Lange Intervalle“; lockere Ausdauer nur als Erholung. | RCT |
| `wen2019` | Wen D et al. (2019) HIIT protocols for VO2max: meta-analysis of RCTs. J Sci Med Sport 22(8):941–7 | [10.1016/j.jsams.2019.01.013](https://doi.org/10.1016/j.jsams.2019.01.013) | Größter VO2max-Effekt bei Intervallen ≥ 2 Min., ≥ 15 Min. Gesamtzeit, über ≥ 4–12 Wochen; auch kurze Intervalle wirken. → lange Intervalle vor allem im Aufbau. | SR/MA |
| `vasconcelos2020` | Vasconcelos BB et al. (2020) HIIT in combat sports: systematic review with meta-analysis. JSCR 34(3):888–900 | [10.1519/JSC.0000000000003255](https://doi.org/10.1519/JSC.0000000000003255) | HIIT verbessert VO2max (Schlag- und Grappling-Sport) und anaerobe Leistung (Grappling) bei Kämpfern. → Runden-Intervalle, Sprints. | SR/MA |
| `yue2025` | Yue F et al. (2025) HIIT in Olympic combat sports: systematic review and meta-analysis (20 Studien). Front Physiol 16:1576676 | [10.3389/fphys.2025.1576676](https://doi.org/10.3389/fphys.2025.1576676) | HIIT als Lauf oder mit sportspezifischen Techniken verbessert aerobe und anaerobe Leistung. → Runden-Intervalle auch am Sack. | SR/MA |
| `ojedaaravena2023` | Ojeda-Aravena A et al. (2023) Plyometric-jump training in combat sport athletes: meta-analysis. Sports (Basel) 11(2):33 | [10.3390/sports11020033](https://doi.org/10.3390/sports11020033) | 4–12 Wochen, 2–3 Einheiten/Woche: kleine bis mittlere Verbesserungen bei Maximalkraft, Sprunghöhe, Richtungswechsel; Beweissicherheit niedrig bis mittel. | SR/MA |
| `cidcalfucura2023` | Cid-Calfucura I et al. (2023) Strength training in Olympic combat sports: systematic review. IJERPH 20(4):3516 | [10.3390/ijerph20043516](https://doi.org/10.3390/ijerph20043516) | Krafttraining verbessert Maximal- und isometrische Kraft, Schnellkraft, Beweglichkeit, Gleichgewicht und sportspezifische Aktionen. | SR |
| `hartmann2015` | Hartmann H et al. (2015) Short-term periodization models: effects on strength and speed-strength. Sports Med 45(10):1373–86 | [10.1007/s40279-015-0355-2](https://doi.org/10.1007/s40279-015-0355-2) | Fortgeschrittene brauchen regelmäßig ≥ 80 % 1RM; zum Peaken 2 Kraft-/Schnellkrafteinheiten pro Woche; eine schwere, explosive Einheit bis 1–2 Tage vor dem Wettkampf möglich; 72 h zwischen Hypertrophie und Kraft für dieselbe Muskulatur; Plyometrie nach Krafttraining mit ≥ 3 h Pause; viel Zirkeltraining kann Schnellkraft bremsen. | NR |
| `acsm2009` | American College of Sports Medicine (2009) Position stand: progression models in resistance training. Med Sci Sports Exerc 41(3):687–708 | [10.1249/MSS.0b013e3181915670](https://doi.org/10.1249/MSS.0b013e3181915670) | Anfänger 8–12 RM, 2–3 Tage/Woche; schwer 1–6 RM mit 3–5 Min. Pause; Kraftausdauer 40–60 % 1RM, > 15 Wdh., < 90 s Pause. | Position Stand |
| `acsm2026` | Currier BS et al. (2026) ACSM Position Stand: Resistance training prescription … an overview of reviews. Med Sci Sports Exerc 58(4):851–72 | [10.1249/MSS.0000000000003897](https://doi.org/10.1249/MSS.0000000000003897) | **Aktualisierung von 2009.** Kraft: ≥ 80 % 1RM, voller Bewegungsumfang, 2–3 Sätze, am Anfang der Einheit, ≥ 2 Einheiten/Woche. Hypertrophie: ≥ 10 Sätze/Woche. Schnellkraft: 30–70 % 1RM, geringes Volumen, schnelle Bewegung. Training bis zur Erschöpfung und Periodisierung ändern die Ergebnisse nicht durchgängig. → übernommen in Maximalkraft, Schnellkraft, Kraft-Grundlage. | Position Stand |
| `swinton2024` | Swinton PA et al. (2024) Dose-response modelling of resistance exercise across outcome domains: meta-analysis. Sports Med 54(6):1579–94 | [10.1007/s40279-024-02006-3](https://doi.org/10.1007/s40279-024-02006-3) | Maximalkraft mit schwersten Lasten, Sprunghöhe mit leichten Lasten (ca. 30 % 1RM), Schnellkraft mit 40–70 % 1RM. | SR/MA |
| `oranchuk2019` | Oranchuk DJ et al. (2019) Isometric training and long-term adaptations: systematic review. Scand J Med Sci Sports 29(4):484–503 | [10.1111/sms.13375](https://doi.org/10.1111/sms.13375) | Lange Muskelposition: mehr Übertragung auf dynamische Leistung; explosive Absicht: schnellere Kraftentwicklung; ≥ 70 % Spannung für Sehnen. | SR |
| `chavarronieto2021` | Chavarro-Nieto C et al. (2021) Neck strength in Rugby Union players: systematic review. Phys Sportsmed 49(4):392–409 | [10.1080/00913847.2021.1886574](https://doi.org/10.1080/00913847.2021.1886574) | Isometrische Nackenübungen steigerten die Nackenkraft; keine Studie zu Gehirnerschütterungen. | SR |
| `garrett2023` | Garrett JM et al. (2023) Neck strength and sports-related concussion in team sports: meta-analysis. JOSPT 53(10):585–93 | [10.2519/jospt.2023.11727](https://doi.org/10.2519/jospt.2023.11727) | Sehr geringe Beweissicherheit für einen kleinen, nicht signifikanten Zusammenhang zwischen Nackenkraft und weniger Gehirnerschütterungen. → App verspricht keinen Schutz. | SR/MA |
| `eliason2023` | Eliason PH et al. (2023) Prevention strategies for sport-related concussion: systematic review and meta-analysis. Br J Sports Med 57(12):749–61 | [10.1136/bjsports-2022-106656](https://doi.org/10.1136/bjsports-2022-106656) | Nackenkraft als möglicher Risikofaktor braucht mehr Forschung. | SR/MA |

**Nicht in PubMed gefunden / nicht übernommen:** Ruddock et al. 2021 (Appl Sci, Conditioning bei Kampfsportlern) – nicht in PubMed indexiert, deshalb nicht als Quelle. Feng et al. 2026 – Preprint ohne Peer-Review, wird nicht verwendet. Für Griffkraft-Training gibt es keinen Review → `APP_STANDARD`.

## 7. Belastung, Regeneration, Taper (Teil D, `LOAD_RULES` in `src/config/training-config.ts`)

| Kürzel | Quelle | DOI | Kernaussage → Regel in der App | Stufe |
|---|---|---|---|---|
| `ralston2017` | Ralston GW et al. (2017) The effect of weekly set volume on strength gain: meta-analysis. Sports Med 47(12):2585–601 | [10.1007/s40279-017-0762-7](https://doi.org/10.1007/s40279-017-0762-7) | Abgestufter Zusammenhang: mehr Sätze pro Woche → etwas mehr Kraft. → moderates Volumen (Vereinstraining zählt mit). | SR/MA |
| `robinson2024` | Robinson ZP et al. (2024) Proximity to failure, strength gain and hypertrophy: meta-regressions. Sports Med 54(9):2209–31 | [10.1007/s40279-024-02069-2](https://doi.org/10.1007/s40279-024-02069-2) | Kraftzuwachs ähnlich über einen weiten Bereich von Wiederholungen in Reserve; nur Hypertrophie profitiert von mehr Nähe zum Versagen. → Kraft mit 1–3 Wiederholungen in Reserve. | MA |
| `grgic2022` | Grgic J et al. (2022) Effects of resistance training performed to repetition failure or non-failure on muscular strength and hypertrophy: systematic review and meta-analysis. J Sport Health Sci 11(2):202–11 | [10.1016/j.jshs.2021.01.007](https://doi.org/10.1016/j.jshs.2021.01.007) | Bis zum Versagen bringt keinen Vorteil für Kraft; ohne gleiches Volumen war Nicht-Versagen sogar besser für die Kraft. → Reserve-Regel, auch bei schwerer Maximalkraft. | SR/MA |
| `jukic2023` | Jukic I et al. (2023) Acute and chronic effects of implementing velocity loss thresholds during resistance training: systematic review and meta-analysis. Sports Med 53(1):177–214 | [10.1007/s40279-022-01754-4](https://doi.org/10.1007/s40279-022-01754-4) | Mehr Tempoverlust im Satz (näher am Versagen) ändert den Kraftzuwachs nicht, verschlechtert aber Sprung, Sprint und Tempo; geringer Tempoverlust ist besser für Schnellkraft. → Schnellkraft: aufhören, wenn das Tempo sinkt. | SR/MA |
| `dunn2022` | Dunn EC et al. (2022) Relationships between punch impact force and upper- and lower-body muscular strength and power in highly trained amateur boxers. JSCR 36(4):1019–25 | [10.1519/JSC.0000000000003585](https://doi.org/10.1519/JSC.0000000000003585) | 28 Amateurboxer: Schlagkraft hängt mit der Kraft der Beine (Sprung, isometrischer Zug) zusammen, nicht mit Oberkörper-Kraft. → Kraft-Schwerpunkt Schlagsport: Beine schwer, Oberkörper explosiv. | ES (Querschnitt) |
| `schumann2022` | Schumann M et al. (2022) Compatibility of concurrent aerobic and strength training: updated meta-analysis. Sports Med 52(3):601–12 | [10.1007/s40279-021-01587-7](https://doi.org/10.1007/s40279-021-01587-7) | Maximalkraft und Muskelmasse leiden nicht unter zusätzlichem Ausdauertraining; Schnellkraft schon, vor allem in derselben Einheit; mit ≥ 3 h Abstand nicht mehr. | SR/MA |
| `huiberts2024` | Huiberts RO et al. (2024) Concurrent strength and endurance training: impact of sex and training status. Sports Med 54(2):485–503 | [10.1007/s40279-023-01943-9](https://doi.org/10.1007/s40279-023-01943-9) | Beinkraft-Zuwachs bei gleichzeitigem Ausdauertraining bei Männern etwas gebremst, bei Frauen nicht. | SR/MA |
| `bosquet2007` | Bosquet L et al. (2007) Effects of tapering on performance: a meta-analysis. Med Sci Sports Exerc 39(8):1358–65 | [10.1249/mss.0b013e31806010e0](https://doi.org/10.1249/mss.0b013e31806010e0) | Taper von ca. 2 Wochen, Umfang exponentiell um 41–60 % senken, Intensität und Häufigkeit nicht verändern. | MA |
| `mujika2003` | Mujika I, Padilla S (2003) Scientific bases for precompetition tapering strategies. Med Sci Sports Exerc 35(7):1182–7 | [10.1249/01.MSS.0000074448.73931.11](https://doi.org/10.1249/01.MSS.0000074448.73931.11) | Intensität halten, Umfang senken (bis 60–90 %), Häufigkeit höchstens ca. 20 % senken; Dauer 4 bis > 28 Tage. | NR |
| `vachon2021` | Vachon A et al. (2021) Tapering and repeated high-intensity effort ability in young elite rugby union players: influence of pretaper fatigue level. IJSPP 16(7):993–1000 | [10.1123/ijspp.2020-0639](https://doi.org/10.1123/ijspp.2020-0639) | 7-Tage-Taper wirkt vor allem bei vorher ermüdeten Spielern. → Langer Taper nur nach längerer Belastung. | ES |
| `pyne2009` | Pyne DB, Mujika I, Reilly T (2009) Peaking for optimal performance: research limitations and future directions. J Sports Sci 27(3):195–202 | [10.1080/02640410802509136](https://doi.org/10.1080/02640410802509136) | Kaum Taper-Studien zu Kampfsport; Einfluss des vorherigen Trainings auf den besten Taper ist offen. | NR |
| `sousa2019` | Sousa AC et al. (2019) Concurrent training and detraining: brief review on the effect of exercise intensities. Int J Sports Med 40(12):747–55 | [10.1055/a-0975-9471](https://doi.org/10.1055/a-0975-9471) | Die meisten Trainingsgewinne sind nach 2–4 Wochen ohne Training wieder weg. → Kurze Camps nicht überwiegend mit reduziertem Training planen. | SR |
| `issurin2008` | Issurin V (2008) Block periodization versus traditional training theory: a review. J Sports Med Phys Fitness 48(1):65–75 (kein DOI, PMID 18212712) | – | Unterschiedlich lange „Resteffekte“ der Fähigkeiten; spezialisierte Blöcke brauchen mehrere Wochen. → Aufbau und Spezifik nie als einzelne Woche. | NR |
| `sporer2003` | Sporer BC, Wenger HA (2003) Effects of aerobic exercise on strength performance following various periods of recovery. J Strength Cond Res 17(4):638–644 | [10.1519/1533-4287(2003)017<0638:EOAEOS>2.0.CO;2](https://doi.org/10.1519/1533-4287(2003)017%3C0638:EOAEOS%3E2.0.CO;2) | Nach Ausdauer-/Intervalltraining ist die Kraftleistung bis zu 8 h gemindert → Mindestabstand zwischen zwei Einheiten am selben Tag (Zeitfenster, 21.12.2026). |
| `robineau2016` | Robineau J et al. (2016) Specific training effects of concurrent aerobic and strength exercises depend on recovery duration. J Strength Cond Res 30(3):672–683 | [10.1519/JSC.0000000000000798](https://doi.org/10.1519/JSC.0000000000000798) | 0 h Pause schlechter als 6 h, 6 h schlechter als 24 h; Empfehlung ≥ 6 h zwischen gegensätzlichen Einheiten. App nutzt 3 h als Untergrenze (offene Frage an Ole). |
| `foster2001` | Foster C et al. (2001) A new approach to monitoring exercise training. JSCR 15(1):109–15 (kein DOI, PMID 11708692) | – | Session-RPE (RPE × Minuten) ist ein gültiges Maß der Trainingsbelastung. → Datenmodell `src/lib/training/monitoring.ts`. | ES |
| `haddad2017` | Haddad M et al. (2017) Session-RPE method for training load monitoring: validity, ecological usefulness. Front Neurosci 11:612 | [10.3389/fnins.2017.00612](https://doi.org/10.3389/fnins.2017.00612) | 36 Studien bestätigen Gültigkeit und Zuverlässigkeit in vielen Sportarten, Altersgruppen und Niveaus. | NR |

**Taper – umgesetzt (Entscheidung Ole, 21.12.2026):** Der Taper dauert jetzt 2 Wochen (`bosquet2007`). Vorletzte Woche = Phase `vortaper` („Taper“): gleich viele Zusatzeinheiten wie im Peak (`mujika2003`: Häufigkeit höchstens ~20 % senken), Intensität gehalten (höchstens 8), Einheiten kürzer (höchstens 30 statt 45 Min.); die KI soll den Umfang um etwa 40–60 % senken. Letzte Woche = Phase `taper` („Kampfwoche“): bleibt bewusst leicht (höchstens Intensität 5) – das ist App-Standard, weil in dieser Woche Wiegen, Gewicht und Rehydrierung Vorrang haben. Hinweis: Die Taper-Studien stammen überwiegend aus Ausdauer- und Kraftsportarten, nicht aus dem Kampfsport.

**Kurze Camps – umgesetzt (Entscheidung Ole, 21.12.2026, `docs/entscheidung-phasen-kurze-camps.md`):** Bei höchstens 4 Wochen bis zum Kampf (`TRAINING.shortCampMaxWeeks`, App-Standard) gibt es nur die Kampfwoche als Taper, davor 1 Woche Peak, der Rest ist Spezifik (`vachon2021`, `pyne2009`, `sousa2019`). Ab 5 Wochen bleibt der 2-Wochen-Taper. Aufbau und Spezifik sind nie eine einzelne Woche (`TRAINING.minBuildPhaseWeeks`, `issurin2008`): Bei 5 Wochen wird eine Peak-Woche zur Spezifik (Spezifik 2, Peak 1), bei 9 Wochen wird die einzelne Aufbau-Woche der Spezifik zugeschlagen.


---

## 8. Was `APP_STANDARD` bleibt

- **Gewichtung 0–3** für Griff, Nacken und Beweglichkeit in den Schlagsportarten: Die Reviews untersuchen das kaum.
- **Nackentraining** (alle Sportarten): Kein Review belegt, dass Nackenkraft Verletzungen im Kampfsport verhindert. Nacken wird vorsichtig gewichtet und nur mit isometrischen, langsamen Übungen dosiert.
- **Muay-Thai-Clinch**: Griff 2 und Nacken 2 ohne Studie.
- **Conditioning-Formate**: Die Rundenlänge stammt aus dem Regelwerk. Wie viele Durchgänge in einer Einheit sinnvoll sind, ist `APP_STANDARD`.
- **Bevorzugte Methoden pro Qualität**: welche Methode zu welcher Qualität passt (die Methoden selbst haben Quellen, siehe Abschnitt 6).
- **Methoden ohne Review**: Griffkraft, Rumpf/Anti-Rotation, explosive Rotation, Mobilität – Parameter App-Standard.
- **Wie oft pro Woche** im Zusatztraining: bewusst unter den Studienwerten, weil das Vereinstraining mitzählt.
- **Kraftsätze pro Woche** (4–10 pro Hauptübung) und genaue Grenzen der Wiederholungen in Reserve.
- **Entlastungswoche 3:1** ohne Kampfdatum: keine Quelle gefunden.
- **Phasen-Schwerpunkte** je Sportart: aus den Profilen abgeleitet, keine Studie zur Periodisierung im einzelnen Kampfsport.
- **Wechselwirkung mit dem Vereinstraining**: aus den Profilen abgeleitet (z. B. viel spezifische Kraftausdauer im Randori), nicht gemessen.
- **Fallback-Profile für „Andere“**: Mischung der passenden Profile.

## 9. Für die Fachprüfung (zuerst ansehen)

1. Die Gewichtung 0–3 in jedem Profil, besonders Maximalkraft im Schlagsport und Beweglichkeit im Ringen.
2. Die Conditioning-Formate: Passen die Belastung:Pause-Verhältnisse und die Wiederholungen?
3. Muay Thai: Hier ist am meisten `APP_STANDARD` (Clinch, Nacken).
4. Prehab-Schwerpunkte und die Übungen, die vorsichtig dosiert werden.
5. Der Kraft-Schwerpunkt je Sportart (`strengthEmphasis`): für Kickboxen und Muay Thai aus dem Boxen übertragen. Mindestalter 18 für schwere Maximalkraft ist App-Standard (vorsichtig, weil ohne Trainer-Aufsicht).
5a. Die Parameter der Methoden in `training-methods.ts`, besonders „Wie oft pro Woche“ und die Methoden ohne Review.
6. Der Taper: 2 Wochen, Intensität im Vortaper gehalten, Kampfwoche leicht (App-Standard).
7. Die Übungsbibliothek (`src/data/exercises/`): Relevanz 0–2 je Sportart, Gegenanzeigen, „für Jugendliche geeignet“ und die Schwierigkeit. Am meisten App-Standard: Griff, kampfspezifische Übungen, Waden/Schienbein.

## 10. Übungsbibliothek (Teil A, `src/data/exercises/`)

Jede Übung gehört zu einer Belegs-Gruppe (`EVIDENCE` in `src/data/exercises/types.ts`). Ausdauer- und Intervallformen werden nicht einzeln geprüft: Sie sind bei passender Intensität austauschbar (Entscheidung Ole). Übungen mit schwachem Beleg bleiben drin und sind so gekennzeichnet; sie werden als Ergänzung eingesetzt, nicht als Kernübung.

| Kürzel | Quelle | DOI | Kernaussage → Regel in der App | Stufe |
|---|---|---|---|---|
| `seitz2014` | Seitz LB et al. (2014) Increases in lower-body strength transfer positively to sprint performance: systematic review with meta-analysis. Sports Med 44(12):1693–702 | [10.1007/s40279-014-0227-1](https://doi.org/10.1007/s40279-014-0227-1) | Mehr Kniebeuge-Kraft → schnellere Sprints. → Beidbeinige Grundübungen haben Relevanz 2. | SR/MA |
| `asghari2025` | Asghari et al. (2025) Squat vs. hip thrust training: jump, sprint, change of direction. Sports Biomech | [10.1080/14763141.2025.2553700](https://doi.org/10.1080/14763141.2025.2553700) | Kniebeuge besser für den Sprung als Hip Thrust; beim Sprint kein Unterschied. | RCT |
| `lin2026` | Lin et al. (2026) Hip thrust training: systematic review and meta-analysis. PeerJ 14:e20785 | [10.7717/peerj.20785](https://doi.org/10.7717/peerj.20785) | Hip Thrust stärkt vor allem sich selbst; kaum Übertragung auf Kniebeuge und Sprung → nur Ergänzung. | SR/MA |
| `ramirezcampillo2023` | Ramirez-Campillo R et al. (2023) Plyometric-jump training in youth: effects by maturation. Sports Med Open 9:23 | [10.1186/s40798-023-00568-6](https://doi.org/10.1186/s40798-023-00568-6) | Sprungtraining wirkt bei Jugendlichen unabhängig von der Reife → Sprünge sind für Jugendliche erlaubt (außer Niedersprung). | SR/MA |
| `berton2018` | Berton R et al. (2018) Weightlifting exercises vs. traditional resistance training and plyometrics on jump: meta-analysis. J Sports Sci 36(18):2038–44 | [10.1080/02640414.2018.1434746](https://doi.org/10.1080/02640414.2018.1434746) | Gewichtheben-Übungen steigern die Sprunghöhe mehr als normales Krafttraining. | SR/MA |
| `suchomel2018` | Suchomel TJ et al. (2018) The importance of muscular strength: training considerations. Sports Med 48(4):765–85 | [10.1007/s40279-018-0862-z](https://doi.org/10.1007/s40279-018-0862-z) | Beidbeinig, exzentrisch: größter Kraftzuwachs; Körpergewicht, einbeinig, Kettlebell: begrenzt für Maximalkraft, gut für schnelle Kraft; Schwächere erst Kraft aufbauen. | Review |
| `liao2022` | Liao KF et al. (2022) Unilateral vs. bilateral resistance training: meta-analysis. Biol Sport 39(3):485–97 | [10.5114/biolsport.2022.107024](https://doi.org/10.5114/biolsport.2022.107024) | Einbeinig → einbeinige Sprünge; beidbeinig → beidbeinige Kraft; Sprint und Richtungswechsel gleich. | SR/MA |
| `zhang2023` | Zhang W et al. (2023) Effect of unilateral and bilateral training on physical performance: meta-analysis. Front Physiol 14:1128250 | [10.3389/fphys.2023.1128250](https://doi.org/10.3389/fphys.2023.1128250) | Jede Form verbessert vor allem das eigene Bewegungsmuster. | MA |
| `rodriguezperea2023` | Rodríguez-Perea Á et al. (2023) Core training and performance: systematic review with meta-analysis. Biol Sport 40(4):975–92 | [10.5114/biolsport.2023.123319](https://doi.org/10.5114/biolsport.2023.123319) | Rumpftraining verbessert Gleichgewicht, Wurfweite und Sprung. | SR/MA |
| `dong2023` | Dong K et al. (2023) Core training on sport-specific performance: meta-analysis. Behav Sci 13(2):148 | [10.3390/bs13020148](https://doi.org/10.3390/bs13020148) | Große Wirkung auf Rumpfausdauer und Gleichgewicht, wenig auf sportspezifische Schnellkraft → Rumpf als Ergänzung. | SR/MA |
| `lin2024` | Lin et al. (2024) Core training and throwing velocity. Am J Phys Med Rehabil 103(10):897–903 | [10.1097/PHM.0000000000002469](https://doi.org/10.1097/PHM.0000000000002469) | Rumpftraining erhöht die Wurfgeschwindigkeit im Stand. | SR/MA |
| `zhang2025` | Zhang S et al. (2025) Core strength training in striking combat sports: systematic review. PeerJ 13:e19615 | [10.7717/peerj.19615](https://doi.org/10.7717/peerj.19615) | Kleine Studien: mehr Schlag-/Trittkraft und -tempo nach Rumpftraining (8 Studien, geringe Qualität). | SR |
| `vandyk2019` | van Dyk N et al. (2019) Including the Nordic hamstring exercise in injury prevention programmes halves the rate of hamstring injuries. Br J Sports Med 53(21):1362–70 | [10.1136/bjsports-2018-100045](https://doi.org/10.1136/bjsports-2018-100045) | Nordic halbiert Oberschenkel-Verletzungen. | SR/MA |
| `haroy2019` | Harøy J et al. (2019) The Adductor Strengthening Programme prevents groin problems: cluster-randomised trial. Br J Sports Med 53(3):150–7 | [10.1136/bjsports-2017-098937](https://doi.org/10.1136/bjsports-2017-098937) | Kopenhagen-Programm: 41 % weniger Leistenprobleme. | RCT |
| `seitzhaff2016` | Seitz LB, Haff GG (2016) Factors modulating post-activation potentiation of jump, sprint, throw and upper-body ballistic performances: meta-analysis. Sports Med 46(2):231–40 | [10.1007/s40279-015-0415-7](https://doi.org/10.1007/s40279-015-0415-7) | Schwere Übung vor explosiver Übung kann diese kurzfristig verbessern (Kontrastpaare). | SR/MA |
| `alattar2022` | Al Attar WSA et al. (2022) Injury prevention programs with balance training reduce ankle injury rates: systematic review. J Physiother 68(3):165–73 | [10.1016/j.jphys.2022.05.019](https://doi.org/10.1016/j.jphys.2022.05.019) | Gleichgewichtstraining: 36–42 % weniger Sprunggelenkverletzungen. | SR/MA |
| `rivera2017` | Rivera MJ et al. (2017) Proprioceptive training for the prevention of ankle sprains: evidence-based review (zu Schiftan 2015). J Athl Train 52(11):1065–7 | [10.4085/1062-6050-52.11.16](https://doi.org/10.4085/1062-6050-52.11.16) | Gleichgewichtstraining senkt Verstauchungen, auch Wiederholungen nach früheren Verletzungen. | Review |
| `andersson2017` | Andersson SH et al. (2017) Preventing overuse shoulder injuries among throwing athletes: cluster-RCT in 660 elite handball players. Br J Sports Med 51(14):1073–80 | [10.1136/bjsports-2016-096226](https://doi.org/10.1136/bjsports-2016-096226) | Schulterprogramm: 28 % weniger Schulterprobleme. | RCT |
| `wright2021` | Wright AA et al. (2021) Effectiveness of shoulder injury prevention programs in overhead athletes: systematic review. Phys Ther Sport 52:189–93 | [10.1016/j.ptsp.2021.09.004](https://doi.org/10.1016/j.ptsp.2021.09.004) | Studienlage zu Schulterprogrammen insgesamt dünn → Beleg „mittel“. | SR |
| `fernandezgalvan2022` | Fernández-Galván LM et al. (2022) Vest and sled resisted sprint training in young soccer players: meta-analysis. JSCR 36(7):2023–34 | [10.1519/JSC.0000000000004255](https://doi.org/10.1519/JSC.0000000000004255) | Widerstandssprints wirken, aber nicht besser als normale Sprints. | SR/MA |
| `calatayud2015` | Calatayud J et al. (2015) Bench press and push-up at comparable levels of muscle activity results in similar strength gains. JSCR 29(1):246–53 | [10.1519/JSC.0000000000000589](https://doi.org/10.1519/JSC.0000000000000589) | Liegestütz mit Band ≈ Bankdrücken bei gleicher Anstrengung. | RCT |
| `konrad2024` | Konrad A et al. (2024) Chronic effects of stretching on range of motion: meta-analysis. J Sport Health Sci 13(2):186–94 | [10.1016/j.jshs.2023.06.002](https://doi.org/10.1016/j.jshs.2023.06.002) | Dehnen vergrößert die Beweglichkeit deutlich; statisch und PNF am meisten. | SR/MA |
| `arntz2023` | Arntz F et al. (2023) Chronic effects of static stretching on muscle strength and power: multi-level meta-analysis. Sports Med 53(3):723–45 | [10.1007/s40279-022-01806-9](https://doi.org/10.1007/s40279-022-01806-9) | Regelmäßiges Dehnen schadet Kraft und Schnellkraft nicht (eher klein positiv). | SR/MA |
| `lum2020` | Lum D et al. (2020) The relationship between isometric force-time characteristics and dynamic performance: systematic review. Sports (Basel) 8(5):63 | [10.3390/sports8050063](https://doi.org/10.3390/sports8050063) | Haltekraft hängt mit Sprung-, Sprint- und Wurfleistung zusammen. | SR |
| `garciacarrillo2023` | García-Carrillo E et al. (2023) Effects of upper-body plyometric training on physical fitness: meta-analysis. Sports Med Open 9:93 | [10.1186/s40798-023-00631-2](https://doi.org/10.1186/s40798-023-00631-2) | Explosives Oberkörpertraining verbessert Kraft und Wurfleistung; geringe Beweissicherheit. | SR/MA |
| `hadjisavvas2024` | Hadjisavvas S et al. (2024) Can resistance training improve throwing performance in handball players? Meta-analysis. BMC Sports Sci Med Rehabil 16:85 | [10.1186/s13102-024-00872-y](https://doi.org/10.1186/s13102-024-00872-y) | Starker Beleg nur für Langhantel-Training; Medizinball/Band positiv, aber zu wenige Studien. | SR/MA |
| `ivanic2024` | Ivanic B et al. (2024) Exercise interventions on prevention of sport-related concussion: meta-analysis. Br J Sports Med 58(23):1441–51 | [10.1136/bjsports-2024-108260](https://doi.org/10.1136/bjsports-2024-108260) | Krafttraining steigert die Nackenkraft deutlich (hohe Beweissicherheit); Schutz vor Gehirnerschütterung unbekannt. | SR/MA |
| `kons2020` | Kons RL et al. (2020) Acute performance responses during repeated matches in combat sports: systematic review. J Sci Med Sport 23(5):512–8 | [10.1016/j.jsams.2019.12.004](https://doi.org/10.1016/j.jsams.2019.12.004) | Griffkraft und Sprung sinken über mehrere Grappling-Kämpfe. → Griff ist im Grappling gefordert. | SR |
| `kons2018` | Kons RL et al. (2018) Female judo athletes' physical test performances are unrelated to technical-tactical competition skills. Percept Mot Skills 125(4):802–16 | [10.1177/0031512518777586](https://doi.org/10.1177/0031512518777586) | Griffkraft hing mit der effektiven Kampfzeit zusammen (kleine Studie). | NR |
| `serafim2023` | Serafim TT et al. (2023) Which resistance training is safest to practice? Systematic review. J Orthop Surg Res 18:296 | [10.1186/s13018-023-03781-x](https://doi.org/10.1186/s13018-023-03781-x) | Klassisches Krafttraining am sichersten, Strongman am wenigsten → nur leichte Trag- und Wurfübungen, keine Steine. | SR |

**Belegstärke der Gruppen (Kurzfassung):** stark – beidbeinige Beinkraft, Gewichtheben, Sprünge, Oberkörper-Druck, Nacken (für Nackenkraft), Nordic, Kopenhagen, Gleichgewicht, Dehnen. Mittel – einbeinig, Oberkörper explosiv, Rotationswürfe, Zug, Rumpf, Halten, Schulterprogramm, Kontrastpaare, Widerstandssprints. Schwach – Hip Thrust/Hüftheben, Griff, Kettlebell, Tragen. App-Standard – kampfspezifische Übungen, Waden/Schienbein.

**Schwach belegte Übungen nur als letzte Wahl (Entscheidung Ole, 21.12.2026, `preferBetterEvidence` in `src/lib/training/exercise-filter.ts`):** Hüftheben/Hip Thrust, Kettlebell und Tragen/Strongman (Risiko, `serafim2023`) bekommt die KI nur, wenn es für denselben Zweck keine besser belegte Übung gibt. Gleicher Zweck = dieselbe Methode und mindestens eine gemeinsame belastete Körperregion (APP_STANDARD). Beispiel: Hüftheben bleibt nur, wenn Kniebeuge, Kreuzheben und Co. wegen Beschwerden oder fehlender Ausrüstung wegfallen. Griff-Übungen sind die besten verfügbaren und bleiben bei Sportarten mit Ringen oder Bodenkampf (MMA, Ringen, Judo, BJJ); bei Boxen, Kickboxen und Muay Thai werden sie nicht vorgeschlagen.

**Bewusst nicht aufgenommen:** Sit-ups/Crunches und Russian Twist mit Last (Rumpfstudien sprechen eher für Stabilisations- und Wurfübungen; Wirbelsäule unter Beugung und Drehung), Kniebeugen auf wackligem Untergrund (weniger Kraft, kein Vorteil belegt), Nackenbrücke auf dem Kopf (hohe Last auf die Halswirbelsäule, ohne Trainer zu riskant), schwere Strongman-Steine (`serafim2023`), Schattenboxen mit Hanteln (verändert die Schlagtechnik, kein Beleg), Schlitten (keine passende Ausrüstung in der App; Widerstandssprints mit Band stattdessen).

**App-Standard in der Bibliothek:** Relevanz 0–2 je Sportart, Schwierigkeit 1–3, „für Jugendliche geeignet“ (ohne Trainer-Aufsicht vorsichtig: keine Gewichtheben-Übungen mit Langhantel, kein Niedersprung, keine schweren Klimmzüge mit Zusatzgewicht), Höchstschwierigkeit 2 für Anfänger und im Wiedereinstieg nach Verletzung/Krankheit oder ab 1 Monat Pause, „Komplettes Fitnessstudio“ = Kurz- und Langhantel, Kettlebell, Klimmzugstange, Band, Medizinball, Handtuch, Ergometer, Rudergerät.

## 11. Anschluss an die KI und Prüfregeln (Paket 4)

Seit Paket 4 bekommt die KI pro Anfrage nur die vorgefilterte Übungsliste (`planExercises` in `src/lib/training/plan-exercises.ts` = Filter aus Abschnitt 10, zusätzlich ohne Übungen, deren Name einen bei Beschwerden gesperrten Begriff enthält), das Sportprofil und die erlaubten Methoden je Phase mit ihren Parameterbereichen (Abschnitt 6). Sie antwortet pro Übung nur mit `exercise_id` + `methode` + Parametern; Name, Ausführung und Technik zeigt die App aus der Bibliothek. Der Leitfaden `src/ai/training-guide.md` fasst diese Datei und die Config in eigenen Worten zusammen (keine neuen Zahlen).

Neue Prüfregeln in `validate-plan.ts` – Quelle bzw. `APP_STANDARD`:

| Regel | Wert | Quelle |
|---|---|---|
| Übung nur aus der gefilterten Liste, Methode muss zur Übung passen und für Erfahrung/Alter erlaubt sein | – | Abschnitte 6 und 10 |
| Methode nur in ihren Phasen und nur, wenn ihre Mindest-Intensität unter der Phasen-Grenze liegt | – | `training-methods.ts` (Phasen je Methode) |
| Parameter (Sätze, Wdh., Halten, Belastung, Pause, Dauer, % 1RM, Reserve, Intensität) im Bereich der Methode; fremde Parameter nicht erlaubt; % 1RM darf fehlen (Körpergewicht) | Bereiche aus `training-methods.ts` | Abschnitt 6; „% 1RM darf fehlen“ `APP_STANDARD` |
| Intensität einer Übung ≤ Intensität der Einheit | – | `APP_STANDARD` |
| Schnellkraft-Methoden und harte Intervalle nicht in derselben Einheit | Gruppen `POWER_METHODS`, `HARD_ENDURANCE_METHODS` | `schumann2022`; Zuordnung der Methoden zu den Gruppen `APP_STANDARD` |
| Keine Zusatzeinheit mit Intensität ≥ 8 am Vortag einer harten regulären Einheit | Schwelle = `hardSessionIntensity` (8) | `LOAD_RULES.noHardBeforeHardClubSession` (`APP_STANDARD`) |
| Sport-Passung 1: Qualitäten mit Gewichtung 3 müssen in einer Belastungsphase (Aufbau, Spezifik, Peak, Belastung) mit einer passenden Methode vorkommen – nur wenn das machbar ist | `SPORT_FIT.topQualityWeight`, `SPORT_FIT.qualityPhases` | `APP_STANDARD` (Gewichtungen selbst: Abschnitte 2–4) |
| Sport-Passung 2: mindestens 40 % der Übungen mit Relevanz 2 für die Sportart, wenn die Liste mindestens 5 solche Übungen enthält | `SPORT_FIT.minShareTopRelevance`, `minTopRelevanceOptions` | `APP_STANDARD` |

**Fitness-Ermüdungs-Modell im Leitfaden:** als einfaches Denkmodell beschrieben (ohne Zahlen, `APP_STANDARD`); keine eigene Quelle in dieser Liste. Die praktische Folgerung (Umfang runter, Intensität halten) ist durch `bosquet2007` und `mujika2003` belegt.

## 12. Qualitätsprüfung mit Testpersonen (Paket 5)

Testpersonen: `tests/fixtures/personas.ts` (2 je Sportart). Kennzahlen: `src/lib/training/plan-metrics.ts`. Alles hier ist `APP_STANDARD`:
- **Grappling-Anteil** = Übungen mit Methode Griff oder Halten bzw. aus den Gruppen Griff, Zug, Tragen, Isometrie. **Schlag/Tritt-Anteil** = Methode Rotation oder Medizinball bzw. Gruppen Rotationswürfe, Oberkörper explosiv, Oberkörper-Druck.
- **Unterscheidbarkeit:** Für dieselbe Person dürfen sich die Übungen eines Schlag- und eines Grappling-Plans höchstens zu 50 % überschneiden (Jaccard ≤ 0,5); der Grappler-Plan hat den höheren Grappling-Anteil, der Schlag-Plan den höheren Schlag/Tritt-Anteil; der Plan der einen Sportart wird für die andere abgelehnt.
- Echte Testpläne: `npm run eval:plans -- --bestaetigt` (kostet Guthaben, nur manuell), Bewertung mit `docs/plan-review-rubric.md`.

## 13. Ernährung (Schritt 5)

| Kürzel | Quelle | DOI | Was wir daraus nehmen |
|---|---|---|---|
| `jaeger2017` | Jäger R et al. (2017) ISSN Position Stand: protein and exercise. J Int Soc Sports Nutr 14:20 | [10.1186/s12970-017-0177-8](https://doi.org/10.1186/s12970-017-0177-8) | 1,4–2,0 g/kg Protein am Tag; im Defizit eher mehr; pro Mahlzeit ca. 0,25 g/kg bzw. 20–40 g, gleichmäßig alle 3–4 Stunden. |
| `schoenfeld2018` | Schoenfeld BJ, Aragon AA (2018) How much protein can the body use in a single meal for muscle-building? J Int Soc Sports Nutr 15:10 | [10.1186/s12970-018-0215-1](https://doi.org/10.1186/s12970-018-0215-1) | Ca. 0,4 g/kg pro Mahlzeit über mindestens 4 Mahlzeiten, höchstens ca. 0,55 g/kg. → Mindestens 4 Mahlzeiten (`MEALS` in `safety-config.ts`). |
| `jeukendrup2010` | Jeukendrup AE, Killer SC (2010) The myths surrounding pre-exercise carbohydrate feeding. Ann Nutr Metab 57 Suppl 2:18–25 | [10.1159/000322698](https://doi.org/10.1159/000322698) | Zucker in der Stunde vor dem Training: Leistung fast immer gleich oder besser; einzelne fühlen sich flau. Übersicht, vor allem Ausdauer (Zusammenfassung gelesen). Snack-Menge und Auslöser sind App-Standard. |
| `ricci2025` | Ricci A et al. (2025) ISSN Position Stand: nutrition and weight cut strategies for MMA and other combat sports. J Int Soc Sports Nutr 22:2467909 | siehe `docs/GEWICHTSLIMIT.md` | Untergrenzen: Kohlenhydrate 3–4 g/kg, Protein 1,2–2,0 g/kg, Fett 0,5–1,0 g/kg; Bedarf nach Mifflin-St-Jeor oder Cunningham. |
| `efsa2023selen` | EFSA NDA Panel (2023) Scientific opinion on the tolerable upper intake level for selenium. EFSA Journal 21(1):e07704 | [10.2903/j.efsa.2023.7704](https://doi.org/10.2903/j.efsa.2023.7704) | Tageshöchstmenge Selen 255 µg → Paranüsse (~1.900 µg/100 g) höchstens 10 g pro Zutat (Prüfbericht 5.6). |
| `efsa2015calcium` | EFSA NDA Panel (2015) Scientific Opinion on Dietary Reference Values for calcium. EFSA Journal 13(5):4101 | [10.2903/j.efsa.2015.4101](https://doi.org/10.2903/j.efsa.2015.4101) | Calcium-Ziel im Wochenschnitt: 1.150 mg (unter 18), 1.000 mg (18–24), 950 mg (ab 25). Vom Code geprüft (Entscheidung Ole, 21.12.2026). |
| `efsa2015iron` | EFSA NDA Panel (2015) Scientific Opinion on Dietary Reference Values for iron. EFSA Journal 13(10):4254 | [10.2903/j.efsa.2015.4254](https://doi.org/10.2903/j.efsa.2015.4254) | Eisen-Ziel: Männer 11 mg, Frauen vor den Wechseljahren 16 mg (App: unter 50), Mädchen 13 mg, ab 50 11 mg. Vom Code geprüft. |

**Mahlzeiten pro Tag:** 4–6, im Formular wählbar (Ole, 21.12.2026). Mindestens 4 nach `schoenfeld2018`/`jaeger2017`: Bei 1,8–2,0 g/kg Protein ergäben 3 Mahlzeiten 0,6–0,67 g/kg pro Mahlzeit. Höchstens 6 ist App-Standard. Mikronährstoffe hängen von der Vielfalt ab, nicht von der Zahl der Mahlzeiten.

**Lebensmittel-Liste (Schritt 5.2):** 165 Lebensmittel, `src/data/foods/foods.generated.ts`, erzeugt mit `node scripts/lebensmittel.mjs <USDA-Ordner>`. Nährwerte pro 100 g aus **USDA FoodData Central, SR Legacy (April 2018)**, U.S. Department of Agriculture, Agricultural Research Service (https://fdc.nal.usda.gov/, gemeinfrei). Die Rohdaten liegen nicht im Repository.
- `APP_STANDARD`: Auswahl der Lebensmittel, deutsche Namen, Abteilung, Herkunft und Allergen-Zuordnung (von Hand, nach den 14 EU-Hauptallergenen). Bei verarbeiteten Produkten (Brot, Wraps, Hummus, Müsli, Schokolade, Brühe, Saucen) schwanken Zutaten und Spuren je nach Marke: Packung prüfen.
- Mengen gelten so, wie sie gewogen werden: roh, trocken (ungekocht), abgetropft (Dose) oder fertig.
- Halal: Schwein wird ausgeschlossen; bei Fleisch zusätzlich auf Halal-Kennzeichnung achten.

## 14. Weightcut (Schritt 6, Plan – noch nicht im Code)

Gefunden über PubMed, Consensus und Websuche. In Klammern steht, was gelesen wurde.

| Kürzel | Quelle | Link | Was wir daraus nehmen |
|---|---|---|---|
| `ricci2025` | Ricci A et al. (2025) ISSN Position Stand: nutrition and weight cut strategies. J Int Soc Sports Nutr | [10.1080/15502783.2025.2467909](https://doi.org/10.1080/15502783.2025.2467909) | Bausteine der Kampfwoche, Cut-Größe nach Stunden, Auffüllen. Volltext, Teile Kampfwoche bis Kampftag. |
| `burke2021` | Burke LM et al. (2021) ACSM Expert Consensus: Weight Loss in Weight-Category Sports. Curr Sports Med Rep 20(4):199–217 | [10.1249/JSR.0000000000000831](https://doi.org/10.1249/JSR.0000000000000831) | 2–3 % Wasserverlust vertretbar, darüber deutliche Nachteile. Auffüllen, Infusionen, Todesfälle. Manuskript-Volltext, Hauptteil und Tabellen. |
| `reale2018` | Reale R (2018) Acute weight management in combat sports. GSSI SSE #183 | [Artikel](https://www.gssiweb.org/en/sports-science-exchange/article/acute-weight-management-in-combat-sports-pre-weigh-in-weight-loss-post-weigh-in-recovery-and-competition-nutrition-strategies) | Ballaststoffe, unter 50 g Kohlenhydrate für 3–7 Tage, Trinken, Auffüllen. Volltext ohne Tabelle 1 (Bild). |
| `reale2024` | Reale R et al. (2024) Weight-making in professional MMA: 33 athletes, 80 fights. Int J Sport Nutr Exerc Metab | PubMed 38871343 | Gestaffelt senken verringert das nötige Schwitzen (Zusammenfassung). |
| `reale2018wl` | Reale R et al. (2017/2018) Water loading. Int J Sport Nutr Exerc Metab | [10.1123/ijsnem.2017-0183](https://doi.org/10.1123/ijsnem.2017-0183) | 100 ml/kg für 3 Tage, dann 15 ml/kg: 0,6 % mehr Verlust, 21 Männer (Zusammenfassung). |
| `naulleau2020` | Naulleau C et al. (2020) Water-loading in elite judo athletes. Med Sci Sports Exerc | nur Kongress-Zusammenfassung | 80 ml/kg: 2,4 % statt 1,8 % Verlust, 18 Männer. |
| `foo2022` | Foo WL et al. (2022) A short-term low-fiber diet reduces body mass. Int J Sport Nutr Exerc Metab | [10.1123/ijsnem.2021-0324](https://doi.org/10.1123/ijsnem.2021-0324) | Unter 10 g/Tag: 0,49 % nach 4 Tagen, 0,74 % am 5. Morgen (Zusammenfassung). |
| `sawyer2013` | Sawyer JC et al. (2013) Short-term carbohydrate-restricted diet. J Strength Cond Res 27(8):2255–62 | [10.1519/JSC.0b013e31827da314](https://doi.org/10.1519/JSC.0b013e31827da314) | 7 Tage sehr wenig Kohlenhydrate: leichter, Kraft und Schnellkraft gehalten, 31 Personen, auch weniger kcal (Zusammenfassung). |
| `koenders2016` | Koenders EE et al. (2016) Restricting dietary sodium. Scand J Med Sci Sports | [Consensus](https://consensus.app/papers/details/w:af3e212b-6051-4f17-9064-39721390bf69/?utm_source=claude_desktop) | Salzarm: leichter, aber unter Hitze höherer Puls und höhere Körpertemperatur, 9 Männer (Zusammenfassung). |
| `connor2020` | Connor J et al. (2020) Hot water immersion with or without salt. J Sports Sci / Biol Sport | [10.1080/02640414.2020.1721231](https://doi.org/10.1080/02640414.2020.1721231), [10.5114/biolsport.2020.96947](https://doi.org/10.5114/biolsport.2020.96947) | Heißes Bad mit Einwickeln: etwa 2 %, Salz ohne Zusatznutzen (Zusammenfassungen). |
| `connor2022` | Connor J et al. (2022) Rapid weight loss incorporating hot salt water immersion. Eur J Appl Physiol 122(10):2243–57 | [10.1007/s00421-022-05000-7](https://doi.org/10.1007/s00421-022-05000-7) | Bad mit 40,3 °C und Einwickeln: etwa 2,7 %, Puls im Schnitt bis 128 (Teile des Volltexts). |
| `podstawski2024` | Podstawski R et al. (2024) Extreme thermal stress in young women who sporadically use the sauna. Front Public Health | [Consensus](https://consensus.app/papers/details/w:3c560f1e-019a-45b4-aea7-c3bc536e6b82/?utm_source=claude_desktop) | 80 °C vertragen, bei 120 °C Ohnmachten (Zusammenfassung). |
| `rodhe2008` | Rodhe A et al. (2008) Sauna Deaths in Sweden, 1992–2003. Am J Forensic Med Pathol | [Consensus](https://consensus.app/papers/details/w:e4be3ca7-4276-44e6-a9e7-5e31908feb26/?utm_source=claude_desktop) | Allein sein und Alkohol als Risiken (Zusammenfassung). |
| `cdc1998` | CDC (1998) Deaths associated with intentional rapid weight loss in three collegiate wrestlers. MMWR | [MMWR](https://www.cdc.gov/mmwr/preview/mmwrhtml/00051388.htm) | Drei Todesfälle 1997: Schwitzanzug, Hitze, kaum Trinken. |
| `helvaci2019` | Helvacı Ö et al. (2019) Another Victim of Rapid Weight Loss? Kidney Int Rep | [Consensus](https://consensus.app/papers/details/w:b6127934-15f3-4ca8-8213-842fb02ea209/?utm_source=claude_desktop) | Todesfall nach Sauna, Risiko Sichelzell-Anlage (Zusammenfassung). |
| `hammer2022` | Hammer E et al. (2022) Injury risk and rapid weight cutting in wrestlers. Br J Sports Med | [Consensus](https://consensus.app/papers/details/w:2985ac72-db42-4f6d-b120-0c9ae9caa1d6/?utm_source=claude_desktop) | 11 % höheres Verletzungsrisiko je 1 % Verlust, Beobachtung (Zusammenfassung). |
| `martinez2023` | Martínez-Aranda LM et al. (2023) Rapid weight loss strategies: systematic review. Int J Environ Res Public Health | [Consensus](https://consensus.app/papers/details/w:5dd912be-9217-49d5-918a-6b2814fce65d/?utm_source=claude_desktop) | Höchstens 3–5 % und mindestens 24 h Erholung (Zusammenfassung). |
| `mauricio2022` | de Albuquerque Maurício C et al. (2022) Rapid weight loss up to 5 %: meta-analysis. Front Physiol | über Consensus gefunden | Bis 5 % kein messbarer Verlust an Kraft und Leistung (Zusammenfassung). |
| `ceylan2022` | Ceylan B et al. (2022) Rapid weight loss, hydration and performance in elite judo. Biology | über Consensus gefunden | 5 % in 48 h: nach 15 h nicht wieder hydriert (Zusammenfassung). |
| `ceylan2026` | Ceylan B et al. (2026) Acute weight cycling in elite kickboxers. BMC Sports Sci Med Rehabil | [Consensus](https://consensus.app/papers/details/w:c83937a6-b852-420e-bf14-e5804e2264f1/?utm_source=claude_desktop) | Gewicht zurück, am Kampftag trotzdem alle zu trocken, 10 Männer (Zusammenfassung). |
| `sun2026` | Sun J et al. (2026) Rehydration and recovery after rapid weight loss: meta-analysis. Front Nutr | [10.3389/fnut.2026.1943678](https://doi.org/10.3389/fnut.2026.1943678) | Keine Auffüll-Methode nachweislich überlegen (Zusammenfassung). |

Weitere Belege: WADA-Verbotsliste 2026 (Infusionen über 100 ml in 12 h, [Liste](https://www.usada.org/durl/premier-sports-prohibited-list/)); WHO-Trinklösung 75 mmol/l Natrium ([MSD Manual](https://www.msdmanuals.com/professional/pediatrics/dehydration-and-fluid-therapy-in-children/oral-rehydration)); Hitzschlag erst kühlen, dann transportieren ([Konsens 2018](https://pubmed.ncbi.nlm.nih.gov/29336710/)). Die Ausschluss-Liste der Anleitung ist zum Teil `APP_STANDARD` und muss von einer Ärztin oder einem Arzt geprüft werden.

## 15. Auffüllen nach dem Wiegen (Schritt 6.4, `WEIGHT_LOSS.refuel`)

Am 21.12.2026 in der ISSN-Leitlinie `ricci2025` nachgelesen (Volltext über PubMed Central, PMC11894756; gelesen wurden die Stellen zum Auffüllen, nicht der ganze Artikel).

| Wert | Quelle | Was dort steht | Was die App nimmt |
|---|---|---|---|
| Verlorenes Wasser ersetzen | `ricci2025` | 125–150 %; bei 24–36 Std. machbar, am selben Tag oft nicht | 125–150 %, bei wenig Zeit weniger mit ehrlichem Hinweis |
| Trinken pro Stunde | `ricci2025` | 1–1,5 Liter; über 1 Liter auf einmal leert sich der Magen langsamer | höchstens 1 Liter |
| Natrium im Getränk | `ricci2025`, WHO-Trinklösung (Abschnitt 14) | 50–90 „mmol/dL“ (sehr wahrscheinlich Druckfehler) | 50–90 mmol pro **Liter** |
| Kohlenhydrate pro Stunde | `ricci2025` | höchstens 60 g | höchstens 60 g, neben der Elektrolytlösung 45 g (`APP_STANDARD`) |
| Kohlenhydrate insgesamt | `ricci2025` | 8–12 g/kg nach starker, 4–7 g/kg nach mäßiger Senkung | 8–10 und 4–7 g/kg |
| Ohne gesenkte Kohlenhydrate | `ricci2025` | 3–5 g/kg an leichten Tagen (allgemeiner Wert, nicht fürs Auffüllen) | 3–5 g/kg |
| Wenig Fett und Ballaststoffe, kleine Portionen Eiweiß | `ricci2025` | sonst leert sich der Magen langsamer, Bauchweh | Lebensmittel bis 5 g Ballaststoffe und 9 g Fett je 100 g, etwa 20 g Eiweiß pro Mahlzeit (`APP_STANDARD`) |

`APP_STANDARD` (Vorgabe aus dem Plan oder vorsichtige Festlegung, keine Zahl nachgelesen): erste Portion 10 ml/kg (500–750 ml), 250–350 ml alle 30 Minuten, Abstand und Größe der Mahlzeiten, letzte Mahlzeit 3 Std. vor dem Kampf, letzte Stunde nur Schlucke, angenommene Schlafzeit von 8 Std., Plan nur für die ersten 24 Std., Rechnung zur Gewichtszunahme.

**Widerspruch:** `ricci2025` rät zu mindestens 10 % Zunahme. Die App füllt höchstens bis zum Gewicht vom Beginn der Kampfwoche auf (Entscheidung Ole).

**Nicht nachgelesen:** `reale2018` (Seite aus der Cloud nicht erreichbar) und der Volltext von `burke2021`.
