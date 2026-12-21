// Erzeugt src/data/foods/foods.generated.ts aus der USDA-Tabelle „FoodData Central – SR Legacy“ (CSV, April 2018).
// Die Daten sind gemeinfrei (U.S. Department of Agriculture, Agricultural Research Service).
// Aufruf: node scripts/lebensmittel.mjs <Ordner mit food.csv und food_nutrient.csv>
// Die Auswahl (welche Lebensmittel, deutscher Name, Abteilung, Allergene, Herkunft) steht unten von Hand gepflegt.
// Nährwerte kommen ausschließlich aus der USDA-Tabelle, pro 100 g essbarem Anteil.

import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir || !fs.existsSync(path.join(dir, 'food_nutrient.csv'))) {
  console.error('Bitte den Ordner der entpackten USDA-Tabelle angeben (mit food.csv und food_nutrient.csv).');
  process.exit(1);
}

// herkunft: pflanzlich | milch | ei | fisch | meeresfruechte | gefluegel | rind | schwein | lamm | honig
// abteilung: obst_gemuese | fleisch_fisch | kuehlregal | trocken | brot | tiefkuehl | konserven | gewuerze_oele
// gruppe: protein | kohlenhydrate | gemuese | obst | fett | extra
// allergene (EU-14, Kurzform): gluten, krebstiere, ei, fisch, erdnuss, soja, milch, schalenfruechte, sellerie, senf, sesam, sulfite, lupine, weichtiere
// zustand: so wird gewogen (roh, trocken, abgetropft, fertig)
const F = (id, fdc, name, gruppe, abteilung, herkunft, zustand, allergene = []) => ({ id, fdc, name, gruppe, abteilung, herkunft, zustand, allergene });

const LIST = [
  // ---------- Fleisch und Geflügel ----------
  F('haehnchenbrust', 171077, 'Hähnchenbrust', 'protein', 'fleisch_fisch', 'gefluegel', 'roh'),
  F('haehnchenschenkel', 173627, 'Hähnchenschenkel ohne Haut', 'protein', 'fleisch_fisch', 'gefluegel', 'roh'),
  F('putenbrust', 174515, 'Putenbrust', 'protein', 'fleisch_fisch', 'gefluegel', 'roh'),
  F('putenhack', 172850, 'Putenhackfleisch', 'protein', 'fleisch_fisch', 'gefluegel', 'roh'),
  F('rinderhack_mager', 171790, 'Rinderhackfleisch, mager (5 % Fett)', 'protein', 'fleisch_fisch', 'rind', 'roh'),
  F('rinderhack', 174030, 'Rinderhackfleisch (10 % Fett)', 'protein', 'fleisch_fisch', 'rind', 'roh'),
  F('rindersteak', 174055, 'Rindersteak (Hüfte), mager', 'protein', 'fleisch_fisch', 'rind', 'roh'),
  F('lammkeule', 174313, 'Lammkeule, mager', 'protein', 'fleisch_fisch', 'lamm', 'roh'),
  F('schweinefilet', 168249, 'Schweinefilet', 'protein', 'fleisch_fisch', 'schwein', 'roh'),
  F('kochschinken', 173864, 'Kochschinken', 'protein', 'kuehlregal', 'schwein', 'fertig'),
  // ---------- Fisch und Meeresfrüchte ----------
  F('lachs', 175167, 'Lachs', 'protein', 'fleisch_fisch', 'fisch', 'roh', ['fisch']),
  F('thunfisch_dose', 173709, 'Thunfisch in eigenem Saft (Dose)', 'protein', 'konserven', 'fisch', 'abgetropft', ['fisch']),
  F('thunfisch_frisch', 175159, 'Thunfisch, frisch', 'protein', 'fleisch_fisch', 'fisch', 'roh', ['fisch']),
  F('kabeljau', 171955, 'Kabeljau', 'protein', 'fleisch_fisch', 'fisch', 'roh', ['fisch']),
  F('seelachs', 173725, 'Seelachs (Alaska-Seelachs)', 'protein', 'tiefkuehl', 'fisch', 'roh', ['fisch']),
  F('makrele', 175119, 'Makrele', 'protein', 'fleisch_fisch', 'fisch', 'roh', ['fisch']),
  F('forelle', 173717, 'Forelle', 'protein', 'fleisch_fisch', 'fisch', 'roh', ['fisch']),
  F('hering', 175116, 'Hering', 'protein', 'fleisch_fisch', 'fisch', 'roh', ['fisch']),
  F('sardinen_dose', 175139, 'Sardinen in Öl (Dose)', 'protein', 'konserven', 'fisch', 'abgetropft', ['fisch']),
  F('garnelen', 175179, 'Garnelen', 'protein', 'tiefkuehl', 'meeresfruechte', 'roh', ['krebstiere']),
  // ---------- Eier und Milchprodukte ----------
  F('ei', 171287, 'Ei', 'protein', 'kuehlregal', 'ei', 'roh', ['ei']),
  F('eiklar', 172183, 'Eiklar', 'protein', 'kuehlregal', 'ei', 'roh', ['ei']),
  F('griech_joghurt_mager', 170894, 'Griechischer Joghurt, fettarm (0 %)', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('griech_joghurt', 171304, 'Griechischer Joghurt, 5 % Fett (mindestens 8 g Eiweiß)', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('joghurt_natur', 170886, 'Naturjoghurt, fettarm', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('huettenkaese', 172182, 'Hüttenkäse', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('ricotta', 171248, 'Ricotta, halbfett', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('mozzarella_light', 170847, 'Mozzarella, halbfett', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('cheddar', 170899, 'Cheddar', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('gouda', 171241, 'Gouda', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('emmentaler', 171251, 'Emmentaler', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('parmesan', 171247, 'Parmesan, gerieben', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('feta', 173420, 'Feta', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('frischkaese', 173418, 'Frischkäse', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('milch_1_5', 170872, 'Fettarme Milch', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('milch_3_5', 171265, 'Vollmilch', 'protein', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('saure_sahne', 173442, 'Saure Sahne, fettarm', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('sahne', 170859, 'Schlagsahne', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  F('butter', 173410, 'Butter', 'fett', 'kuehlregal', 'milch', 'fertig', ['milch']),
  // ---------- Pflanzliches Eiweiß ----------
  F('tofu', 172475, 'Tofu natur', 'protein', 'kuehlregal', 'pflanzlich', 'fertig', ['soja']),
  F('tempeh', 174272, 'Tempeh', 'protein', 'kuehlregal', 'pflanzlich', 'fertig', ['soja']),
  F('edamame', 168410, 'Edamame', 'protein', 'tiefkuehl', 'pflanzlich', 'roh', ['soja']),
  F('sojadrink', 172456, 'Sojadrink mit Calcium', 'protein', 'trocken', 'pflanzlich', 'fertig', ['soja']),
  F('linsen', 172420, 'Linsen (braun)', 'protein', 'trocken', 'pflanzlich', 'trocken'),
  F('rote_linsen', 174284, 'Rote Linsen', 'protein', 'trocken', 'pflanzlich', 'trocken'),
  F('kichererbsen_dose', 173800, 'Kichererbsen (Dose)', 'protein', 'konserven', 'pflanzlich', 'abgetropft'),
  F('kichererbsen', 173756, 'Kichererbsen, getrocknet', 'protein', 'trocken', 'pflanzlich', 'trocken'),
  F('kidneybohnen_dose', 174285, 'Kidneybohnen (Dose)', 'protein', 'konserven', 'pflanzlich', 'abgetropft'),
  F('schwarze_bohnen', 173734, 'Schwarze Bohnen, getrocknet', 'protein', 'trocken', 'pflanzlich', 'trocken'),
  F('hummus', 174289, 'Hummus', 'fett', 'kuehlregal', 'pflanzlich', 'fertig', ['sesam']),
  // ---------- Getreide, Brot, Kartoffeln ----------
  F('haferflocken', 173904, 'Haferflocken', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken', ['gluten']),
  F('reis', 169756, 'Reis, weiß (Langkorn)', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('vollkornreis', 169703, 'Vollkornreis', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('wildreis', 169726, 'Wildreis', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('nudeln', 168927, 'Nudeln (Hartweizen)', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken', ['gluten']),
  F('vollkornnudeln', 169738, 'Vollkornnudeln', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken', ['gluten']),
  F('eiernudeln', 169755, 'Eiernudeln', 'kohlenhydrate', 'trocken', 'ei', 'trocken', ['gluten', 'ei']),
  F('reisnudeln', 169742, 'Reisnudeln', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('quinoa', 168874, 'Quinoa', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('couscous', 169699, 'Couscous', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken', ['gluten']),
  F('bulgur', 170688, 'Bulgur', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken', ['gluten']),
  F('buchweizen', 170685, 'Buchweizen', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('hirse', 169702, 'Hirse', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('graupen', 170284, 'Gerstengraupen', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken', ['gluten']),
  F('dinkel', 169745, 'Dinkel (Körner)', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken', ['gluten']),
  F('polenta', 169697, 'Maisgrieß (Polenta)', 'kohlenhydrate', 'trocken', 'pflanzlich', 'trocken'),
  F('vollkornbrot', 172688, 'Vollkornbrot', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('roggenbrot', 172684, 'Roggenbrot', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('mehrkornbrot', 168013, 'Mehrkornbrot', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('toastbrot', 174924, 'Toastbrot', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('knaeckebrot', 172739, 'Roggen-Knäckebrot', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('vollkornwrap', 174081, 'Vollkorn-Tortilla (Wrap)', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('pita', 174916, 'Vollkorn-Fladenbrot (Pita)', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('bagel', 175049, 'Bagel', 'kohlenhydrate', 'brot', 'pflanzlich', 'fertig', ['gluten']),
  F('reiswaffeln', 170250, 'Reiswaffeln', 'kohlenhydrate', 'trocken', 'pflanzlich', 'fertig'),
  F('granola', 171646, 'Knuspermüsli (Granola)', 'kohlenhydrate', 'trocken', 'honig', 'fertig', ['gluten', 'schalenfruechte']),
  F('kartoffeln', 170026, 'Kartoffeln', 'kohlenhydrate', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('suesskartoffeln', 168482, 'Süßkartoffeln', 'kohlenhydrate', 'obst_gemuese', 'pflanzlich', 'roh'),
  // ---------- Gemüse ----------
  F('brokkoli', 170379, 'Brokkoli', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('spinat', 168462, 'Spinat', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('karotten', 170393, 'Karotten', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('tomaten', 170457, 'Tomaten', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('paprika_rot', 170108, 'Paprika, rot', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('gurke', 168409, 'Gurke', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('zwiebeln', 170000, 'Zwiebeln', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('fruehlingszwiebeln', 170005, 'Frühlingszwiebeln', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('knoblauch', 169230, 'Knoblauch', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('zucchini', 169291, 'Zucchini', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('blumenkohl', 169986, 'Blumenkohl', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('weisskohl', 169975, 'Weißkohl', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('rotkohl', 169977, 'Rotkohl', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('wirsing', 170388, 'Wirsing', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('chinakohl', 169979, 'Chinakohl', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('gruenkohl', 168421, 'Grünkohl', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('champignons', 169251, 'Champignons', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('kopfsalat', 169249, 'Blattsalat', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('romanasalat', 169247, 'Romanasalat', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('rucola', 169387, 'Rucola', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('erbsen', 170016, 'Erbsen', 'gemuese', 'tiefkuehl', 'pflanzlich', 'roh'),
  F('gruene_bohnen', 169961, 'Grüne Bohnen', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('spargel', 168389, 'Grüner Spargel', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('aubergine', 169228, 'Aubergine', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('rote_bete', 169145, 'Rote Bete', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('rosenkohl', 170383, 'Rosenkohl', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('lauch', 169246, 'Lauch', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('mais', 169998, 'Mais', 'gemuese', 'tiefkuehl', 'pflanzlich', 'roh'),
  F('butternut', 169295, 'Butternut-Kürbis', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('staudensellerie', 169988, 'Staudensellerie', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh', ['sellerie']),
  F('radieschen', 169276, 'Radieschen', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('fenchel', 169385, 'Fenchel', 'gemuese', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('tomaten_dose', 170051, 'Gehackte Tomaten (Dose)', 'gemuese', 'konserven', 'pflanzlich', 'fertig'),
  F('tomatensauce', 170054, 'Passierte Tomaten', 'gemuese', 'konserven', 'pflanzlich', 'fertig'),
  // ---------- Obst ----------
  F('banane', 173944, 'Banane', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('apfel', 171688, 'Apfel', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('orange', 169097, 'Orange', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('erdbeeren', 167762, 'Erdbeeren', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('heidelbeeren', 171711, 'Heidelbeeren', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('himbeeren', 167755, 'Himbeeren', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('brombeeren', 173946, 'Brombeeren', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('beeren_tk', 168173, 'Erdbeeren, tiefgekühlt', 'obst', 'tiefkuehl', 'pflanzlich', 'roh'),
  F('trauben', 174683, 'Weintrauben', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('birne', 167776, 'Birne', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('kiwi', 168153, 'Kiwi', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('mango', 169910, 'Mango', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('ananas', 169124, 'Ananas', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('kirschen', 171719, 'Kirschen', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('pfirsich', 169928, 'Pfirsich', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('nektarine', 169914, 'Nektarine', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('pflaumen', 169949, 'Pflaumen', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('wassermelone', 167765, 'Wassermelone', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('honigmelone', 169092, 'Cantaloupe-Melone', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('granatapfel', 169134, 'Granatapfel', 'obst', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('avocado', 171705, 'Avocado', 'fett', 'obst_gemuese', 'pflanzlich', 'roh'),
  F('datteln', 168191, 'Datteln (Medjool)', 'obst', 'trocken', 'pflanzlich', 'fertig'),
  F('rosinen', 168165, 'Rosinen', 'obst', 'trocken', 'pflanzlich', 'fertig'),
  F('aprikosen_getr', 173941, 'Getrocknete Aprikosen (geschwefelt)', 'obst', 'trocken', 'pflanzlich', 'fertig', ['sulfite']),
  F('feigen_getr', 174665, 'Getrocknete Feigen', 'obst', 'trocken', 'pflanzlich', 'fertig'),
  F('orangensaft', 169098, 'Orangensaft', 'obst', 'kuehlregal', 'pflanzlich', 'fertig'),
  F('zitronensaft', 167747, 'Zitronensaft', 'extra', 'obst_gemuese', 'pflanzlich', 'fertig'),
  // ---------- Nüsse, Samen, Öle ----------
  F('mandeln', 170158, 'Mandeln (geröstet, ungesalzen)', 'fett', 'trocken', 'pflanzlich', 'fertig', ['schalenfruechte']),
  F('walnuesse', 170187, 'Walnüsse', 'fett', 'trocken', 'pflanzlich', 'fertig', ['schalenfruechte']),
  F('cashews', 170162, 'Cashewkerne', 'fett', 'trocken', 'pflanzlich', 'fertig', ['schalenfruechte']),
  F('haselnuesse', 170581, 'Haselnüsse', 'fett', 'trocken', 'pflanzlich', 'fertig', ['schalenfruechte']),
  F('paranuesse', 170569, 'Paranüsse', 'fett', 'trocken', 'pflanzlich', 'fertig', ['schalenfruechte']),
  F('erdnuesse', 172430, 'Erdnüsse', 'fett', 'trocken', 'pflanzlich', 'fertig', ['erdnuss']),
  F('erdnussmus', 172470, 'Erdnussmus (ungesalzen)', 'fett', 'trocken', 'pflanzlich', 'fertig', ['erdnuss']),
  F('chiasamen', 170554, 'Chiasamen', 'fett', 'trocken', 'pflanzlich', 'fertig'),
  F('leinsamen', 169414, 'Leinsamen', 'fett', 'trocken', 'pflanzlich', 'fertig'),
  F('kuerbiskerne', 170556, 'Kürbiskerne', 'fett', 'trocken', 'pflanzlich', 'fertig'),
  F('sonnenblumenkerne', 170562, 'Sonnenblumenkerne', 'fett', 'trocken', 'pflanzlich', 'fertig'),
  F('sesam', 170150, 'Sesam', 'fett', 'trocken', 'pflanzlich', 'fertig', ['sesam']),
  F('tahini', 170189, 'Tahini (Sesammus)', 'fett', 'trocken', 'pflanzlich', 'fertig', ['sesam']),
  F('olivenoel', 171413, 'Olivenöl', 'fett', 'gewuerze_oele', 'pflanzlich', 'fertig'),
  F('rapsoel', 172336, 'Rapsöl', 'fett', 'gewuerze_oele', 'pflanzlich', 'fertig'),
  F('kokosoel', 171412, 'Kokosöl', 'fett', 'gewuerze_oele', 'pflanzlich', 'fertig'),
  // ---------- Sonstiges ----------
  F('honig', 169640, 'Honig', 'extra', 'trocken', 'honig', 'fertig'),
  F('ahornsirup', 169661, 'Ahornsirup', 'extra', 'trocken', 'pflanzlich', 'fertig'),
  F('marmelade', 169641, 'Marmelade', 'extra', 'trocken', 'pflanzlich', 'fertig'),
  F('kakao', 169593, 'Kakaopulver (ungesüßt)', 'extra', 'trocken', 'pflanzlich', 'fertig'),
  F('zartbitter', 170273, 'Zartbitterschokolade (70–85 %)', 'extra', 'trocken', 'milch', 'fertig', ['milch', 'soja']),
  F('sojasauce', 174277, 'Sojasauce', 'extra', 'gewuerze_oele', 'pflanzlich', 'fertig', ['soja', 'gluten']),
  F('senf', 172234, 'Senf', 'extra', 'gewuerze_oele', 'pflanzlich', 'fertig', ['senf']),
  F('balsamico', 172241, 'Balsamico-Essig', 'extra', 'gewuerze_oele', 'pflanzlich', 'fertig', ['sulfite']),
  F('salsa', 174524, 'Salsa', 'extra', 'konserven', 'pflanzlich', 'fertig'),
  F('gemuesebruehe', 171583, 'Gemüsebrühe', 'extra', 'konserven', 'pflanzlich', 'fertig', ['sellerie']),
];

const parse = (line) => {
  const out = [];
  let cur = '';
  let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
};

const NUTRIENTS = { 1008: 'kcal', 1003: 'protein', 1004: 'fett', 1005: 'kh', 1079: 'ballaststoffe', 2000: 'zucker', 1087: 'calcium_mg', 1089: 'eisen_mg', 1093: 'natrium_mg' };
const wanted = new Set(LIST.map((f) => String(f.fdc)));
const ids = new Set(LIST.map((f) => f.id));
if (ids.size !== LIST.length || wanted.size !== LIST.length) throw new Error('Doppelte id oder fdc in der Liste');

const descriptions = new Map();
for (const line of fs.readFileSync(path.join(dir, 'food.csv'), 'utf8').split(/\r?\n/).slice(1)) {
  if (!line) continue;
  const r = parse(line);
  if (wanted.has(r[0])) descriptions.set(r[0], r[2]);
}
const values = new Map();
for (const line of fs.readFileSync(path.join(dir, 'food_nutrient.csv'), 'utf8').split(/\r?\n/).slice(1)) {
  if (!line) continue;
  const r = parse(line);
  if (!wanted.has(r[1]) || !NUTRIENTS[r[2]]) continue;
  const v = values.get(r[1]) ?? {};
  v[NUTRIENTS[r[2]]] = Number(r[3]);
  values.set(r[1], v);
}

const round = (n) => Math.round(n * 10) / 10;
const out = LIST.map((f) => {
  const v = values.get(String(f.fdc));
  const usda = descriptions.get(String(f.fdc));
  if (!v || !usda) throw new Error(`Keine USDA-Daten für ${f.id} (${f.fdc})`);
  for (const k of ['kcal', 'protein', 'fett', 'kh']) if (typeof v[k] !== 'number') throw new Error(`${f.id}: ${k} fehlt`);
  return {
    ...f,
    usda,
    pro100g: {
      kcal: Math.round(v.kcal),
      protein: round(v.protein),
      fett: round(v.fett),
      kh: round(v.kh),
      ballaststoffe: round(v.ballaststoffe ?? 0),
      zucker: v.zucker === undefined ? null : round(v.zucker),
      calcium_mg: v.calcium_mg === undefined ? null : Math.round(v.calcium_mg),
      eisen_mg: v.eisen_mg === undefined ? null : round(v.eisen_mg),
      natrium_mg: v.natrium_mg === undefined ? null : Math.round(v.natrium_mg),
    },
  };
});

const header = `// AUTOMATISCH ERZEUGT mit scripts/lebensmittel.mjs – nicht von Hand ändern.
// Nährwerte pro 100 g aus USDA FoodData Central, SR Legacy (April 2018), gemeinfrei.
// Quelle: U.S. Department of Agriculture, Agricultural Research Service. https://fdc.nal.usda.gov/
// ${out.length} Lebensmittel.

import type { Food } from './types';

export const FOODS: readonly Food[] = `;
const target = path.join(process.cwd(), 'src', 'data', 'foods', 'foods.generated.ts');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, header + JSON.stringify(out, null, 2) + ';\n');
console.log(`${out.length} Lebensmittel geschrieben: ${target}`);
