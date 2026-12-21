// AUTOMATISCH ERZEUGT mit scripts/lebensmittel.mjs – nicht von Hand ändern.
// Nährwerte pro 100 g aus USDA FoodData Central, SR Legacy (April 2018), gemeinfrei.
// Quelle: U.S. Department of Agriculture, Agricultural Research Service. https://fdc.nal.usda.gov/
// 165 Lebensmittel.

import type { Food } from './types';

export const FOODS: readonly Food[] = [
  {
    "id": "haehnchenbrust",
    "fdc": 171077,
    "name": "Hähnchenbrust",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "gefluegel",
    "zustand": "roh",
    "allergene": [],
    "usda": "Chicken, broiler or fryers, breast, skinless, boneless, meat only, raw",
    "pro100g": {
      "kcal": 120,
      "protein": 22.5,
      "fett": 2.6,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 5,
      "eisen_mg": 0.4,
      "natrium_mg": 45
    }
  },
  {
    "id": "haehnchenschenkel",
    "fdc": 173627,
    "name": "Hähnchenschenkel ohne Haut",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "gefluegel",
    "zustand": "roh",
    "allergene": [],
    "usda": "Chicken, broilers or fryers, dark meat, thigh, meat only, raw",
    "pro100g": {
      "kcal": 121,
      "protein": 19.7,
      "fett": 4.1,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 7,
      "eisen_mg": 0.8,
      "natrium_mg": 95
    }
  },
  {
    "id": "putenbrust",
    "fdc": 174515,
    "name": "Putenbrust",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "gefluegel",
    "zustand": "roh",
    "allergene": [],
    "usda": "Turkey, retail parts, breast, meat only, raw",
    "pro100g": {
      "kcal": 114,
      "protein": 23.3,
      "fett": 2.3,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 9,
      "eisen_mg": 0.8,
      "natrium_mg": 74
    }
  },
  {
    "id": "putenhack",
    "fdc": 172850,
    "name": "Putenhackfleisch",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "gefluegel",
    "zustand": "roh",
    "allergene": [],
    "usda": "Turkey, ground, 93% lean, 7% fat, raw",
    "pro100g": {
      "kcal": 150,
      "protein": 18.7,
      "fett": 8.3,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 21,
      "eisen_mg": 1.2,
      "natrium_mg": 69
    }
  },
  {
    "id": "rinderhack_mager",
    "fdc": 171790,
    "name": "Rinderhackfleisch, mager (5 % Fett)",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "rind",
    "zustand": "roh",
    "allergene": [],
    "usda": "Beef, ground, 95% lean meat / 5% fat, raw",
    "pro100g": {
      "kcal": 137,
      "protein": 21.4,
      "fett": 5,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 9,
      "eisen_mg": 2.4,
      "natrium_mg": 66
    }
  },
  {
    "id": "rinderhack",
    "fdc": 174030,
    "name": "Rinderhackfleisch (10 % Fett)",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "rind",
    "zustand": "roh",
    "allergene": [],
    "usda": "Beef, ground, 90% lean meat / 10% fat, raw",
    "pro100g": {
      "kcal": 176,
      "protein": 20,
      "fett": 10,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 12,
      "eisen_mg": 2.2,
      "natrium_mg": 66
    }
  },
  {
    "id": "rindersteak",
    "fdc": 174055,
    "name": "Rindersteak (Hüfte), mager",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "rind",
    "zustand": "roh",
    "allergene": [],
    "usda": "Beef, top sirloin, steak, separable lean only, trimmed to 1/8 fat, all grades, raw",
    "pro100g": {
      "kcal": 131,
      "protein": 22.1,
      "fett": 4.1,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 25,
      "eisen_mg": 1.6,
      "natrium_mg": 56
    }
  },
  {
    "id": "lammkeule",
    "fdc": 174313,
    "name": "Lammkeule, mager",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "lamm",
    "zustand": "roh",
    "allergene": [],
    "usda": "Lamb, leg, whole (shank and sirloin), separable lean only, trimmed to 1/4 fat, choice, raw",
    "pro100g": {
      "kcal": 128,
      "protein": 20.6,
      "fett": 4.5,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": null,
      "calcium_mg": 6,
      "eisen_mg": 1.8,
      "natrium_mg": 62
    }
  },
  {
    "id": "schweinefilet",
    "fdc": 168249,
    "name": "Schweinefilet",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "schwein",
    "zustand": "roh",
    "allergene": [],
    "usda": "Pork, fresh, loin, tenderloin, separable lean only, raw",
    "pro100g": {
      "kcal": 109,
      "protein": 21,
      "fett": 2.2,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 5,
      "eisen_mg": 1,
      "natrium_mg": 53
    }
  },
  {
    "id": "kochschinken",
    "fdc": 173864,
    "name": "Kochschinken",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "schwein",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Ham, sliced, regular (approximately 11% fat)",
    "pro100g": {
      "kcal": 164,
      "protein": 16.6,
      "fett": 8.8,
      "kh": 3.6,
      "ballaststoffe": 1.3,
      "zucker": 1,
      "calcium_mg": 24,
      "eisen_mg": 1,
      "natrium_mg": 814
    }
  },
  {
    "id": "lachs",
    "fdc": 175167,
    "name": "Lachs",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "fisch",
    "zustand": "roh",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, salmon, Atlantic, farmed, raw",
    "pro100g": {
      "kcal": 208,
      "protein": 20.4,
      "fett": 13.4,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 9,
      "eisen_mg": 0.3,
      "natrium_mg": 59
    }
  },
  {
    "id": "thunfisch_dose",
    "fdc": 173709,
    "name": "Thunfisch in eigenem Saft (Dose)",
    "gruppe": "protein",
    "abteilung": "konserven",
    "herkunft": "fisch",
    "zustand": "abgetropft",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, tuna, light, canned in water, drained solids (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 86,
      "protein": 19.4,
      "fett": 1,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 17,
      "eisen_mg": 1.6,
      "natrium_mg": 247
    }
  },
  {
    "id": "thunfisch_frisch",
    "fdc": 175159,
    "name": "Thunfisch, frisch",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "fisch",
    "zustand": "roh",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, tuna, fresh, yellowfin, raw",
    "pro100g": {
      "kcal": 109,
      "protein": 24.4,
      "fett": 0.5,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 4,
      "eisen_mg": 0.8,
      "natrium_mg": 45
    }
  },
  {
    "id": "kabeljau",
    "fdc": 171955,
    "name": "Kabeljau",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "fisch",
    "zustand": "roh",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, cod, Atlantic, raw",
    "pro100g": {
      "kcal": 82,
      "protein": 17.8,
      "fett": 0.7,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 16,
      "eisen_mg": 0.4,
      "natrium_mg": 54
    }
  },
  {
    "id": "seelachs",
    "fdc": 173725,
    "name": "Seelachs (Alaska-Seelachs)",
    "gruppe": "protein",
    "abteilung": "tiefkuehl",
    "herkunft": "fisch",
    "zustand": "roh",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, pollock, Alaska, raw",
    "pro100g": {
      "kcal": 76,
      "protein": 17.2,
      "fett": 0.8,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": null,
      "calcium_mg": 12,
      "eisen_mg": 0.3,
      "natrium_mg": 159
    }
  },
  {
    "id": "makrele",
    "fdc": 175119,
    "name": "Makrele",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "fisch",
    "zustand": "roh",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, mackerel, Atlantic, raw",
    "pro100g": {
      "kcal": 205,
      "protein": 18.6,
      "fett": 13.9,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 12,
      "eisen_mg": 1.6,
      "natrium_mg": 90
    }
  },
  {
    "id": "forelle",
    "fdc": 173717,
    "name": "Forelle",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "fisch",
    "zustand": "roh",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, trout, rainbow, farmed, raw",
    "pro100g": {
      "kcal": 141,
      "protein": 19.9,
      "fett": 6.2,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 25,
      "eisen_mg": 0.3,
      "natrium_mg": 51
    }
  },
  {
    "id": "hering",
    "fdc": 175116,
    "name": "Hering",
    "gruppe": "protein",
    "abteilung": "fleisch_fisch",
    "herkunft": "fisch",
    "zustand": "roh",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, herring, Atlantic, raw",
    "pro100g": {
      "kcal": 158,
      "protein": 18,
      "fett": 9,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 57,
      "eisen_mg": 1.1,
      "natrium_mg": 90
    }
  },
  {
    "id": "sardinen_dose",
    "fdc": 175139,
    "name": "Sardinen in Öl (Dose)",
    "gruppe": "protein",
    "abteilung": "konserven",
    "herkunft": "fisch",
    "zustand": "abgetropft",
    "allergene": [
      "fisch"
    ],
    "usda": "Fish, sardine, Atlantic, canned in oil, drained solids with bone",
    "pro100g": {
      "kcal": 208,
      "protein": 24.6,
      "fett": 11.5,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 382,
      "eisen_mg": 2.9,
      "natrium_mg": 307
    }
  },
  {
    "id": "garnelen",
    "fdc": 175179,
    "name": "Garnelen",
    "gruppe": "protein",
    "abteilung": "tiefkuehl",
    "herkunft": "meeresfruechte",
    "zustand": "roh",
    "allergene": [
      "krebstiere"
    ],
    "usda": "Crustaceans, shrimp, raw",
    "pro100g": {
      "kcal": 85,
      "protein": 20.1,
      "fett": 0.5,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": null,
      "calcium_mg": 64,
      "eisen_mg": 0.5,
      "natrium_mg": 119
    }
  },
  {
    "id": "ei",
    "fdc": 171287,
    "name": "Ei",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "ei",
    "zustand": "roh",
    "allergene": [
      "ei"
    ],
    "usda": "Egg, whole, raw, fresh",
    "pro100g": {
      "kcal": 143,
      "protein": 12.6,
      "fett": 9.5,
      "kh": 0.7,
      "ballaststoffe": 0,
      "zucker": 0.4,
      "calcium_mg": 56,
      "eisen_mg": 1.8,
      "natrium_mg": 142
    }
  },
  {
    "id": "eiklar",
    "fdc": 172183,
    "name": "Eiklar",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "ei",
    "zustand": "roh",
    "allergene": [
      "ei"
    ],
    "usda": "Egg, white, raw, fresh",
    "pro100g": {
      "kcal": 52,
      "protein": 10.9,
      "fett": 0.2,
      "kh": 0.7,
      "ballaststoffe": 0,
      "zucker": 0.7,
      "calcium_mg": 7,
      "eisen_mg": 0.1,
      "natrium_mg": 166
    }
  },
  {
    "id": "griech_joghurt_mager",
    "fdc": 170894,
    "name": "Griechischer Joghurt, fettarm (0 %)",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Yogurt, Greek, plain, nonfat (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 59,
      "protein": 10.2,
      "fett": 0.4,
      "kh": 3.6,
      "ballaststoffe": 0,
      "zucker": 3.2,
      "calcium_mg": 110,
      "eisen_mg": 0.1,
      "natrium_mg": 36
    }
  },
  {
    "id": "griech_joghurt",
    "fdc": 171304,
    "name": "Griechischer Joghurt, 5 % Fett (mindestens 8 g Eiweiß)",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Yogurt, Greek, plain, whole milk",
    "pro100g": {
      "kcal": 97,
      "protein": 9,
      "fett": 5,
      "kh": 4,
      "ballaststoffe": 0,
      "zucker": 4,
      "calcium_mg": 100,
      "eisen_mg": 0,
      "natrium_mg": 35
    }
  },
  {
    "id": "joghurt_natur",
    "fdc": 170886,
    "name": "Naturjoghurt, fettarm",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Yogurt, plain, low fat",
    "pro100g": {
      "kcal": 63,
      "protein": 5.3,
      "fett": 1.6,
      "kh": 7,
      "ballaststoffe": 0,
      "zucker": 7,
      "calcium_mg": 183,
      "eisen_mg": 0.1,
      "natrium_mg": 70
    }
  },
  {
    "id": "huettenkaese",
    "fdc": 172182,
    "name": "Hüttenkäse",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, cottage, lowfat, 2% milkfat",
    "pro100g": {
      "kcal": 81,
      "protein": 10.5,
      "fett": 2.3,
      "kh": 4.8,
      "ballaststoffe": 0,
      "zucker": 4,
      "calcium_mg": 111,
      "eisen_mg": 0.1,
      "natrium_mg": 308
    }
  },
  {
    "id": "ricotta",
    "fdc": 171248,
    "name": "Ricotta, halbfett",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, ricotta, part skim milk",
    "pro100g": {
      "kcal": 138,
      "protein": 11.4,
      "fett": 7.9,
      "kh": 5.1,
      "ballaststoffe": 0,
      "zucker": 0.3,
      "calcium_mg": 272,
      "eisen_mg": 0.4,
      "natrium_mg": 99
    }
  },
  {
    "id": "mozzarella_light",
    "fdc": 170847,
    "name": "Mozzarella, halbfett",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, mozzarella, part skim milk",
    "pro100g": {
      "kcal": 254,
      "protein": 24.3,
      "fett": 15.9,
      "kh": 2.8,
      "ballaststoffe": 0,
      "zucker": 1.1,
      "calcium_mg": 782,
      "eisen_mg": 0.2,
      "natrium_mg": 619
    }
  },
  {
    "id": "cheddar",
    "fdc": 170899,
    "name": "Cheddar",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, cheddar, sharp, sliced",
    "pro100g": {
      "kcal": 410,
      "protein": 24.3,
      "fett": 33.8,
      "kh": 2.1,
      "ballaststoffe": 0,
      "zucker": 0.3,
      "calcium_mg": 711,
      "eisen_mg": 0.2,
      "natrium_mg": 644
    }
  },
  {
    "id": "gouda",
    "fdc": 171241,
    "name": "Gouda",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, gouda",
    "pro100g": {
      "kcal": 356,
      "protein": 24.9,
      "fett": 27.4,
      "kh": 2.2,
      "ballaststoffe": 0,
      "zucker": 2.2,
      "calcium_mg": 700,
      "eisen_mg": 0.2,
      "natrium_mg": 819
    }
  },
  {
    "id": "emmentaler",
    "fdc": 171251,
    "name": "Emmentaler",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, swiss",
    "pro100g": {
      "kcal": 393,
      "protein": 27,
      "fett": 31,
      "kh": 1.4,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 890,
      "eisen_mg": 0.1,
      "natrium_mg": 187
    }
  },
  {
    "id": "parmesan",
    "fdc": 171247,
    "name": "Parmesan, gerieben",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, parmesan, grated",
    "pro100g": {
      "kcal": 420,
      "protein": 28.4,
      "fett": 27.8,
      "kh": 13.9,
      "ballaststoffe": 0,
      "zucker": 0.1,
      "calcium_mg": 853,
      "eisen_mg": 0.5,
      "natrium_mg": 1804
    }
  },
  {
    "id": "feta",
    "fdc": 173420,
    "name": "Feta",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, feta",
    "pro100g": {
      "kcal": 265,
      "protein": 14.2,
      "fett": 21.5,
      "kh": 3.9,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 493,
      "eisen_mg": 0.7,
      "natrium_mg": 1139
    }
  },
  {
    "id": "frischkaese",
    "fdc": 173418,
    "name": "Frischkäse",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cheese, cream",
    "pro100g": {
      "kcal": 350,
      "protein": 6.2,
      "fett": 34.4,
      "kh": 5.5,
      "ballaststoffe": 0,
      "zucker": 3.8,
      "calcium_mg": 97,
      "eisen_mg": 0.1,
      "natrium_mg": 314
    }
  },
  {
    "id": "milch_1_5",
    "fdc": 170872,
    "name": "Fettarme Milch",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Milk, lowfat, fluid, 1% milkfat, with added vitamin A and vitamin D",
    "pro100g": {
      "kcal": 42,
      "protein": 3.4,
      "fett": 1,
      "kh": 5,
      "ballaststoffe": 0,
      "zucker": 5.2,
      "calcium_mg": 125,
      "eisen_mg": 0,
      "natrium_mg": 44
    }
  },
  {
    "id": "milch_3_5",
    "fdc": 171265,
    "name": "Vollmilch",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Milk, whole, 3.25% milkfat, with added vitamin D",
    "pro100g": {
      "kcal": 61,
      "protein": 3.2,
      "fett": 3.3,
      "kh": 4.8,
      "ballaststoffe": 0,
      "zucker": 5.1,
      "calcium_mg": 113,
      "eisen_mg": 0,
      "natrium_mg": 43
    }
  },
  {
    "id": "saure_sahne",
    "fdc": 173442,
    "name": "Saure Sahne, fettarm",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Sour cream, reduced fat",
    "pro100g": {
      "kcal": 181,
      "protein": 7,
      "fett": 14.1,
      "kh": 7,
      "ballaststoffe": 0,
      "zucker": 0.3,
      "calcium_mg": 141,
      "eisen_mg": 0.1,
      "natrium_mg": 70
    }
  },
  {
    "id": "sahne",
    "fdc": 170859,
    "name": "Schlagsahne",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Cream, fluid, heavy whipping",
    "pro100g": {
      "kcal": 340,
      "protein": 2.8,
      "fett": 36.1,
      "kh": 2.8,
      "ballaststoffe": 0,
      "zucker": 2.9,
      "calcium_mg": 66,
      "eisen_mg": 0.1,
      "natrium_mg": 27
    }
  },
  {
    "id": "butter",
    "fdc": 173410,
    "name": "Butter",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch"
    ],
    "usda": "Butter, salted",
    "pro100g": {
      "kcal": 717,
      "protein": 0.9,
      "fett": 81.1,
      "kh": 0.1,
      "ballaststoffe": 0,
      "zucker": 0.1,
      "calcium_mg": 24,
      "eisen_mg": 0,
      "natrium_mg": 643
    }
  },
  {
    "id": "tofu",
    "fdc": 172475,
    "name": "Tofu natur",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "soja"
    ],
    "usda": "Tofu, raw, firm, prepared with calcium sulfate",
    "pro100g": {
      "kcal": 144,
      "protein": 17.3,
      "fett": 8.7,
      "kh": 2.8,
      "ballaststoffe": 2.3,
      "zucker": null,
      "calcium_mg": 683,
      "eisen_mg": 2.7,
      "natrium_mg": 14
    }
  },
  {
    "id": "tempeh",
    "fdc": 174272,
    "name": "Tempeh",
    "gruppe": "protein",
    "abteilung": "kuehlregal",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "soja"
    ],
    "usda": "Tempeh",
    "pro100g": {
      "kcal": 192,
      "protein": 20.3,
      "fett": 10.8,
      "kh": 7.6,
      "ballaststoffe": 0,
      "zucker": null,
      "calcium_mg": 111,
      "eisen_mg": 2.7,
      "natrium_mg": 9
    }
  },
  {
    "id": "edamame",
    "fdc": 168410,
    "name": "Edamame",
    "gruppe": "protein",
    "abteilung": "tiefkuehl",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [
      "soja"
    ],
    "usda": "Edamame, frozen, unprepared",
    "pro100g": {
      "kcal": 109,
      "protein": 11.2,
      "fett": 4.7,
      "kh": 7.6,
      "ballaststoffe": 4.8,
      "zucker": 2.5,
      "calcium_mg": 60,
      "eisen_mg": 2.1,
      "natrium_mg": 6
    }
  },
  {
    "id": "sojadrink",
    "fdc": 172456,
    "name": "Sojadrink mit Calcium",
    "gruppe": "protein",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "soja"
    ],
    "usda": "Soymilk, original and vanilla, with added calcium, vitamins A and D",
    "pro100g": {
      "kcal": 43,
      "protein": 2.6,
      "fett": 1.5,
      "kh": 4.9,
      "ballaststoffe": 0.2,
      "zucker": 3.7,
      "calcium_mg": 123,
      "eisen_mg": 0.4,
      "natrium_mg": 47
    }
  },
  {
    "id": "linsen",
    "fdc": 172420,
    "name": "Linsen (braun)",
    "gruppe": "protein",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Lentils, raw",
    "pro100g": {
      "kcal": 352,
      "protein": 24.6,
      "fett": 1.1,
      "kh": 63.4,
      "ballaststoffe": 10.7,
      "zucker": 2,
      "calcium_mg": 35,
      "eisen_mg": 6.5,
      "natrium_mg": 6
    }
  },
  {
    "id": "rote_linsen",
    "fdc": 174284,
    "name": "Rote Linsen",
    "gruppe": "protein",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Lentils, pink or red, raw",
    "pro100g": {
      "kcal": 358,
      "protein": 23.9,
      "fett": 2.2,
      "kh": 63.1,
      "ballaststoffe": 10.8,
      "zucker": null,
      "calcium_mg": 48,
      "eisen_mg": 7.4,
      "natrium_mg": 7
    }
  },
  {
    "id": "kichererbsen_dose",
    "fdc": 173800,
    "name": "Kichererbsen (Dose)",
    "gruppe": "protein",
    "abteilung": "konserven",
    "herkunft": "pflanzlich",
    "zustand": "abgetropft",
    "allergene": [],
    "usda": "Chickpeas (garbanzo beans, bengal gram), mature seeds, canned, drained solids",
    "pro100g": {
      "kcal": 139,
      "protein": 7.1,
      "fett": 2.8,
      "kh": 22.5,
      "ballaststoffe": 6.4,
      "zucker": 4,
      "calcium_mg": 45,
      "eisen_mg": 1.1,
      "natrium_mg": 246
    }
  },
  {
    "id": "kichererbsen",
    "fdc": 173756,
    "name": "Kichererbsen, getrocknet",
    "gruppe": "protein",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Chickpeas (garbanzo beans, bengal gram), mature seeds, raw",
    "pro100g": {
      "kcal": 378,
      "protein": 20.5,
      "fett": 6,
      "kh": 63,
      "ballaststoffe": 12.2,
      "zucker": 10.7,
      "calcium_mg": 57,
      "eisen_mg": 4.3,
      "natrium_mg": 24
    }
  },
  {
    "id": "kidneybohnen_dose",
    "fdc": 174285,
    "name": "Kidneybohnen (Dose)",
    "gruppe": "protein",
    "abteilung": "konserven",
    "herkunft": "pflanzlich",
    "zustand": "abgetropft",
    "allergene": [],
    "usda": "Beans, kidney, red, mature seeds, canned, drained solids",
    "pro100g": {
      "kcal": 124,
      "protein": 8,
      "fett": 1.1,
      "kh": 21.5,
      "ballaststoffe": 5.5,
      "zucker": 3.8,
      "calcium_mg": 57,
      "eisen_mg": 1.5,
      "natrium_mg": 231
    }
  },
  {
    "id": "schwarze_bohnen",
    "fdc": 173734,
    "name": "Schwarze Bohnen, getrocknet",
    "gruppe": "protein",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Beans, black, mature seeds, raw",
    "pro100g": {
      "kcal": 341,
      "protein": 21.6,
      "fett": 1.4,
      "kh": 62.4,
      "ballaststoffe": 15.5,
      "zucker": 2.1,
      "calcium_mg": 123,
      "eisen_mg": 5,
      "natrium_mg": 5
    }
  },
  {
    "id": "hummus",
    "fdc": 174289,
    "name": "Hummus",
    "gruppe": "fett",
    "abteilung": "kuehlregal",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "sesam"
    ],
    "usda": "Hummus, commercial",
    "pro100g": {
      "kcal": 237,
      "protein": 7.8,
      "fett": 17.8,
      "kh": 15,
      "ballaststoffe": 5.5,
      "zucker": 0.6,
      "calcium_mg": 47,
      "eisen_mg": 2.5,
      "natrium_mg": 426
    }
  },
  {
    "id": "haferflocken",
    "fdc": 173904,
    "name": "Haferflocken",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [
      "gluten"
    ],
    "usda": "Cereals, oats, regular and quick, not fortified, dry",
    "pro100g": {
      "kcal": 379,
      "protein": 13.2,
      "fett": 6.5,
      "kh": 67.7,
      "ballaststoffe": 10.1,
      "zucker": 1,
      "calcium_mg": 52,
      "eisen_mg": 4.3,
      "natrium_mg": 6
    }
  },
  {
    "id": "reis",
    "fdc": 169756,
    "name": "Reis, weiß (Langkorn)",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Rice, white, long-grain, regular, raw, unenriched",
    "pro100g": {
      "kcal": 365,
      "protein": 7.1,
      "fett": 0.7,
      "kh": 80,
      "ballaststoffe": 1.3,
      "zucker": 0.1,
      "calcium_mg": 28,
      "eisen_mg": 0.8,
      "natrium_mg": 5
    }
  },
  {
    "id": "vollkornreis",
    "fdc": 169703,
    "name": "Vollkornreis",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Rice, brown, long-grain, raw (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 367,
      "protein": 7.5,
      "fett": 3.2,
      "kh": 76.3,
      "ballaststoffe": 3.6,
      "zucker": 0.7,
      "calcium_mg": 9,
      "eisen_mg": 1.3,
      "natrium_mg": 5
    }
  },
  {
    "id": "wildreis",
    "fdc": 169726,
    "name": "Wildreis",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Wild rice, raw",
    "pro100g": {
      "kcal": 357,
      "protein": 14.7,
      "fett": 1.1,
      "kh": 74.9,
      "ballaststoffe": 6.2,
      "zucker": 2.5,
      "calcium_mg": 21,
      "eisen_mg": 2,
      "natrium_mg": 7
    }
  },
  {
    "id": "nudeln",
    "fdc": 168927,
    "name": "Nudeln (Hartweizen)",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [
      "gluten"
    ],
    "usda": "Pasta, dry, unenriched",
    "pro100g": {
      "kcal": 371,
      "protein": 13,
      "fett": 1.5,
      "kh": 74.7,
      "ballaststoffe": 3.2,
      "zucker": 2.7,
      "calcium_mg": 21,
      "eisen_mg": 1.3,
      "natrium_mg": 6
    }
  },
  {
    "id": "vollkornnudeln",
    "fdc": 169738,
    "name": "Vollkornnudeln",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [
      "gluten"
    ],
    "usda": "Pasta, whole-wheat, dry (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 352,
      "protein": 13.9,
      "fett": 2.9,
      "kh": 73.4,
      "ballaststoffe": 9.2,
      "zucker": 2.7,
      "calcium_mg": 29,
      "eisen_mg": 3.6,
      "natrium_mg": 6
    }
  },
  {
    "id": "eiernudeln",
    "fdc": 169755,
    "name": "Eiernudeln",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "ei",
    "zustand": "trocken",
    "allergene": [
      "gluten",
      "ei"
    ],
    "usda": "Noodles, egg, dry, unenriched",
    "pro100g": {
      "kcal": 384,
      "protein": 14.2,
      "fett": 4.4,
      "kh": 71.3,
      "ballaststoffe": 3.3,
      "zucker": 1.9,
      "calcium_mg": 35,
      "eisen_mg": 1.9,
      "natrium_mg": 21
    }
  },
  {
    "id": "reisnudeln",
    "fdc": 169742,
    "name": "Reisnudeln",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Rice noodles, dry",
    "pro100g": {
      "kcal": 364,
      "protein": 6,
      "fett": 0.6,
      "kh": 80.2,
      "ballaststoffe": 1.6,
      "zucker": 0.1,
      "calcium_mg": 18,
      "eisen_mg": 0.7,
      "natrium_mg": 182
    }
  },
  {
    "id": "quinoa",
    "fdc": 168874,
    "name": "Quinoa",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Quinoa, uncooked",
    "pro100g": {
      "kcal": 368,
      "protein": 14.1,
      "fett": 6.1,
      "kh": 64.2,
      "ballaststoffe": 7,
      "zucker": null,
      "calcium_mg": 47,
      "eisen_mg": 4.6,
      "natrium_mg": 5
    }
  },
  {
    "id": "couscous",
    "fdc": 169699,
    "name": "Couscous",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [
      "gluten"
    ],
    "usda": "Couscous, dry",
    "pro100g": {
      "kcal": 376,
      "protein": 12.8,
      "fett": 0.6,
      "kh": 77.4,
      "ballaststoffe": 5,
      "zucker": null,
      "calcium_mg": 24,
      "eisen_mg": 1.1,
      "natrium_mg": 10
    }
  },
  {
    "id": "bulgur",
    "fdc": 170688,
    "name": "Bulgur",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [
      "gluten"
    ],
    "usda": "Bulgur, dry",
    "pro100g": {
      "kcal": 342,
      "protein": 12.3,
      "fett": 1.3,
      "kh": 75.9,
      "ballaststoffe": 12.5,
      "zucker": 0.4,
      "calcium_mg": 35,
      "eisen_mg": 2.5,
      "natrium_mg": 17
    }
  },
  {
    "id": "buchweizen",
    "fdc": 170685,
    "name": "Buchweizen",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Buckwheat groats, roasted, dry",
    "pro100g": {
      "kcal": 346,
      "protein": 11.7,
      "fett": 2.7,
      "kh": 75,
      "ballaststoffe": 10.3,
      "zucker": null,
      "calcium_mg": 17,
      "eisen_mg": 2.5,
      "natrium_mg": 11
    }
  },
  {
    "id": "hirse",
    "fdc": 169702,
    "name": "Hirse",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Millet, raw",
    "pro100g": {
      "kcal": 378,
      "protein": 11,
      "fett": 4.2,
      "kh": 72.9,
      "ballaststoffe": 8.5,
      "zucker": null,
      "calcium_mg": 8,
      "eisen_mg": 3,
      "natrium_mg": 5
    }
  },
  {
    "id": "graupen",
    "fdc": 170284,
    "name": "Gerstengraupen",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [
      "gluten"
    ],
    "usda": "Barley, pearled, raw",
    "pro100g": {
      "kcal": 352,
      "protein": 9.9,
      "fett": 1.2,
      "kh": 77.7,
      "ballaststoffe": 15.6,
      "zucker": 0.8,
      "calcium_mg": 29,
      "eisen_mg": 2.5,
      "natrium_mg": 9
    }
  },
  {
    "id": "dinkel",
    "fdc": 169745,
    "name": "Dinkel (Körner)",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [
      "gluten"
    ],
    "usda": "Spelt, uncooked",
    "pro100g": {
      "kcal": 338,
      "protein": 14.6,
      "fett": 2.4,
      "kh": 70.2,
      "ballaststoffe": 10.7,
      "zucker": 6.8,
      "calcium_mg": 27,
      "eisen_mg": 4.4,
      "natrium_mg": 8
    }
  },
  {
    "id": "polenta",
    "fdc": 169697,
    "name": "Maisgrieß (Polenta)",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "trocken",
    "allergene": [],
    "usda": "Cornmeal, whole-grain, yellow",
    "pro100g": {
      "kcal": 362,
      "protein": 8.1,
      "fett": 3.6,
      "kh": 76.9,
      "ballaststoffe": 7.3,
      "zucker": 0.6,
      "calcium_mg": 6,
      "eisen_mg": 3.5,
      "natrium_mg": 35
    }
  },
  {
    "id": "vollkornbrot",
    "fdc": 172688,
    "name": "Vollkornbrot",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Bread, whole-wheat, commercially prepared",
    "pro100g": {
      "kcal": 252,
      "protein": 12.5,
      "fett": 3.5,
      "kh": 42.7,
      "ballaststoffe": 6,
      "zucker": 4.3,
      "calcium_mg": 161,
      "eisen_mg": 2.5,
      "natrium_mg": 455
    }
  },
  {
    "id": "roggenbrot",
    "fdc": 172684,
    "name": "Roggenbrot",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Bread, rye",
    "pro100g": {
      "kcal": 259,
      "protein": 8.5,
      "fett": 3.3,
      "kh": 48.3,
      "ballaststoffe": 5.8,
      "zucker": 3.9,
      "calcium_mg": 73,
      "eisen_mg": 2.8,
      "natrium_mg": 603
    }
  },
  {
    "id": "mehrkornbrot",
    "fdc": 168013,
    "name": "Mehrkornbrot",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Bread, multi-grain (includes whole-grain)",
    "pro100g": {
      "kcal": 265,
      "protein": 13.4,
      "fett": 4.2,
      "kh": 43.3,
      "ballaststoffe": 7.4,
      "zucker": 6.4,
      "calcium_mg": 103,
      "eisen_mg": 2.5,
      "natrium_mg": 381
    }
  },
  {
    "id": "toastbrot",
    "fdc": 174924,
    "name": "Toastbrot",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Bread, white, commercially prepared (includes soft bread crumbs)",
    "pro100g": {
      "kcal": 266,
      "protein": 8.9,
      "fett": 3.3,
      "kh": 49.4,
      "ballaststoffe": 2.7,
      "zucker": 5.7,
      "calcium_mg": 144,
      "eisen_mg": 3.6,
      "natrium_mg": 490
    }
  },
  {
    "id": "knaeckebrot",
    "fdc": 172739,
    "name": "Roggen-Knäckebrot",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Crackers, crispbread, rye",
    "pro100g": {
      "kcal": 366,
      "protein": 7.9,
      "fett": 1.3,
      "kh": 82.2,
      "ballaststoffe": 16.5,
      "zucker": 1.1,
      "calcium_mg": 31,
      "eisen_mg": 2.4,
      "natrium_mg": 410
    }
  },
  {
    "id": "vollkornwrap",
    "fdc": 174081,
    "name": "Vollkorn-Tortilla (Wrap)",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Tortillas, ready-to-bake or -fry, whole wheat",
    "pro100g": {
      "kcal": 310,
      "protein": 9.8,
      "fett": 9.8,
      "kh": 45.9,
      "ballaststoffe": 9.8,
      "zucker": 2.4,
      "calcium_mg": 244,
      "eisen_mg": 2.6,
      "natrium_mg": 617
    }
  },
  {
    "id": "pita",
    "fdc": 174916,
    "name": "Vollkorn-Fladenbrot (Pita)",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Bread, pita, whole-wheat",
    "pro100g": {
      "kcal": 262,
      "protein": 9.8,
      "fett": 1.7,
      "kh": 55.9,
      "ballaststoffe": 6.1,
      "zucker": 2.9,
      "calcium_mg": 15,
      "eisen_mg": 3.1,
      "natrium_mg": 421
    }
  },
  {
    "id": "bagel",
    "fdc": 175049,
    "name": "Bagel",
    "gruppe": "kohlenhydrate",
    "abteilung": "brot",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "gluten"
    ],
    "usda": "Bagels, plain, enriched, without calcium propionate (includes onion, poppy, sesame)",
    "pro100g": {
      "kcal": 275,
      "protein": 10.5,
      "fett": 1.6,
      "kh": 53.4,
      "ballaststoffe": 2.3,
      "zucker": null,
      "calcium_mg": 18,
      "eisen_mg": 3.6,
      "natrium_mg": 534
    }
  },
  {
    "id": "reiswaffeln",
    "fdc": 170250,
    "name": "Reiswaffeln",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Snacks, rice cakes, brown rice, plain, unsalted",
    "pro100g": {
      "kcal": 387,
      "protein": 8.2,
      "fett": 2.8,
      "kh": 81.5,
      "ballaststoffe": 4.2,
      "zucker": 0.9,
      "calcium_mg": 11,
      "eisen_mg": 1.5,
      "natrium_mg": 26
    }
  },
  {
    "id": "granola",
    "fdc": 171646,
    "name": "Knuspermüsli (Granola)",
    "gruppe": "kohlenhydrate",
    "abteilung": "trocken",
    "herkunft": "honig",
    "zustand": "fertig",
    "allergene": [
      "gluten",
      "schalenfruechte"
    ],
    "usda": "Cereals ready-to-eat, granola, homemade",
    "pro100g": {
      "kcal": 489,
      "protein": 13.7,
      "fett": 24.3,
      "kh": 53.9,
      "ballaststoffe": 8.9,
      "zucker": 19.8,
      "calcium_mg": 76,
      "eisen_mg": 4,
      "natrium_mg": 26
    }
  },
  {
    "id": "kartoffeln",
    "fdc": 170026,
    "name": "Kartoffeln",
    "gruppe": "kohlenhydrate",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Potatoes, flesh and skin, raw",
    "pro100g": {
      "kcal": 77,
      "protein": 2.1,
      "fett": 0.1,
      "kh": 17.5,
      "ballaststoffe": 2.1,
      "zucker": 0.8,
      "calcium_mg": 12,
      "eisen_mg": 0.8,
      "natrium_mg": 6
    }
  },
  {
    "id": "suesskartoffeln",
    "fdc": 168482,
    "name": "Süßkartoffeln",
    "gruppe": "kohlenhydrate",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Sweet potato, raw, unprepared (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 86,
      "protein": 1.6,
      "fett": 0.1,
      "kh": 20.1,
      "ballaststoffe": 3,
      "zucker": 4.2,
      "calcium_mg": 30,
      "eisen_mg": 0.6,
      "natrium_mg": 55
    }
  },
  {
    "id": "brokkoli",
    "fdc": 170379,
    "name": "Brokkoli",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Broccoli, raw",
    "pro100g": {
      "kcal": 34,
      "protein": 2.8,
      "fett": 0.4,
      "kh": 6.6,
      "ballaststoffe": 2.6,
      "zucker": 1.7,
      "calcium_mg": 47,
      "eisen_mg": 0.7,
      "natrium_mg": 33
    }
  },
  {
    "id": "spinat",
    "fdc": 168462,
    "name": "Spinat",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Spinach, raw",
    "pro100g": {
      "kcal": 23,
      "protein": 2.9,
      "fett": 0.4,
      "kh": 3.6,
      "ballaststoffe": 2.2,
      "zucker": 0.4,
      "calcium_mg": 99,
      "eisen_mg": 2.7,
      "natrium_mg": 79
    }
  },
  {
    "id": "karotten",
    "fdc": 170393,
    "name": "Karotten",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Carrots, raw",
    "pro100g": {
      "kcal": 41,
      "protein": 0.9,
      "fett": 0.2,
      "kh": 9.6,
      "ballaststoffe": 2.8,
      "zucker": 4.7,
      "calcium_mg": 33,
      "eisen_mg": 0.3,
      "natrium_mg": 69
    }
  },
  {
    "id": "tomaten",
    "fdc": 170457,
    "name": "Tomaten",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Tomatoes, red, ripe, raw, year round average",
    "pro100g": {
      "kcal": 18,
      "protein": 0.9,
      "fett": 0.2,
      "kh": 3.9,
      "ballaststoffe": 1.2,
      "zucker": 2.6,
      "calcium_mg": 10,
      "eisen_mg": 0.3,
      "natrium_mg": 5
    }
  },
  {
    "id": "paprika_rot",
    "fdc": 170108,
    "name": "Paprika, rot",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Peppers, sweet, red, raw",
    "pro100g": {
      "kcal": 26,
      "protein": 1,
      "fett": 0.3,
      "kh": 6,
      "ballaststoffe": 2.1,
      "zucker": 4.2,
      "calcium_mg": 7,
      "eisen_mg": 0.4,
      "natrium_mg": 4
    }
  },
  {
    "id": "gurke",
    "fdc": 168409,
    "name": "Gurke",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Cucumber, with peel, raw",
    "pro100g": {
      "kcal": 15,
      "protein": 0.7,
      "fett": 0.1,
      "kh": 3.6,
      "ballaststoffe": 0.5,
      "zucker": 1.7,
      "calcium_mg": 16,
      "eisen_mg": 0.3,
      "natrium_mg": 2
    }
  },
  {
    "id": "zwiebeln",
    "fdc": 170000,
    "name": "Zwiebeln",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Onions, raw",
    "pro100g": {
      "kcal": 40,
      "protein": 1.1,
      "fett": 0.1,
      "kh": 9.3,
      "ballaststoffe": 1.7,
      "zucker": 4.2,
      "calcium_mg": 23,
      "eisen_mg": 0.2,
      "natrium_mg": 4
    }
  },
  {
    "id": "fruehlingszwiebeln",
    "fdc": 170005,
    "name": "Frühlingszwiebeln",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Onions, spring or scallions (includes tops and bulb), raw",
    "pro100g": {
      "kcal": 32,
      "protein": 1.8,
      "fett": 0.2,
      "kh": 7.3,
      "ballaststoffe": 2.6,
      "zucker": 2.3,
      "calcium_mg": 72,
      "eisen_mg": 1.5,
      "natrium_mg": 16
    }
  },
  {
    "id": "knoblauch",
    "fdc": 169230,
    "name": "Knoblauch",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Garlic, raw",
    "pro100g": {
      "kcal": 149,
      "protein": 6.4,
      "fett": 0.5,
      "kh": 33.1,
      "ballaststoffe": 2.1,
      "zucker": 1,
      "calcium_mg": 181,
      "eisen_mg": 1.7,
      "natrium_mg": 17
    }
  },
  {
    "id": "zucchini",
    "fdc": 169291,
    "name": "Zucchini",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Squash, summer, zucchini, includes skin, raw",
    "pro100g": {
      "kcal": 17,
      "protein": 1.2,
      "fett": 0.3,
      "kh": 3.1,
      "ballaststoffe": 1,
      "zucker": 2.5,
      "calcium_mg": 16,
      "eisen_mg": 0.4,
      "natrium_mg": 8
    }
  },
  {
    "id": "blumenkohl",
    "fdc": 169986,
    "name": "Blumenkohl",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Cauliflower, raw",
    "pro100g": {
      "kcal": 25,
      "protein": 1.9,
      "fett": 0.3,
      "kh": 5,
      "ballaststoffe": 2,
      "zucker": 1.9,
      "calcium_mg": 22,
      "eisen_mg": 0.4,
      "natrium_mg": 30
    }
  },
  {
    "id": "weisskohl",
    "fdc": 169975,
    "name": "Weißkohl",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Cabbage, raw",
    "pro100g": {
      "kcal": 25,
      "protein": 1.3,
      "fett": 0.1,
      "kh": 5.8,
      "ballaststoffe": 2.5,
      "zucker": 3.2,
      "calcium_mg": 40,
      "eisen_mg": 0.5,
      "natrium_mg": 18
    }
  },
  {
    "id": "rotkohl",
    "fdc": 169977,
    "name": "Rotkohl",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Cabbage, red, raw",
    "pro100g": {
      "kcal": 31,
      "protein": 1.4,
      "fett": 0.2,
      "kh": 7.4,
      "ballaststoffe": 2.1,
      "zucker": 3.8,
      "calcium_mg": 45,
      "eisen_mg": 0.8,
      "natrium_mg": 27
    }
  },
  {
    "id": "wirsing",
    "fdc": 170388,
    "name": "Wirsing",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Cabbage, savoy, raw",
    "pro100g": {
      "kcal": 27,
      "protein": 2,
      "fett": 0.1,
      "kh": 6.1,
      "ballaststoffe": 3.1,
      "zucker": 2.3,
      "calcium_mg": 35,
      "eisen_mg": 0.4,
      "natrium_mg": 28
    }
  },
  {
    "id": "chinakohl",
    "fdc": 169979,
    "name": "Chinakohl",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Cabbage, chinese (pe-tsai), raw",
    "pro100g": {
      "kcal": 16,
      "protein": 1.2,
      "fett": 0.2,
      "kh": 3.2,
      "ballaststoffe": 1.2,
      "zucker": 1.4,
      "calcium_mg": 77,
      "eisen_mg": 0.3,
      "natrium_mg": 9
    }
  },
  {
    "id": "gruenkohl",
    "fdc": 168421,
    "name": "Grünkohl",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Kale, raw",
    "pro100g": {
      "kcal": 35,
      "protein": 2.9,
      "fett": 1.5,
      "kh": 4.4,
      "ballaststoffe": 4.1,
      "zucker": 1,
      "calcium_mg": 254,
      "eisen_mg": 1.6,
      "natrium_mg": 53
    }
  },
  {
    "id": "champignons",
    "fdc": 169251,
    "name": "Champignons",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Mushrooms, white, raw",
    "pro100g": {
      "kcal": 22,
      "protein": 3.1,
      "fett": 0.3,
      "kh": 3.3,
      "ballaststoffe": 1,
      "zucker": 2,
      "calcium_mg": 3,
      "eisen_mg": 0.5,
      "natrium_mg": 5
    }
  },
  {
    "id": "kopfsalat",
    "fdc": 169249,
    "name": "Blattsalat",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Lettuce, green leaf, raw",
    "pro100g": {
      "kcal": 15,
      "protein": 1.4,
      "fett": 0.2,
      "kh": 2.9,
      "ballaststoffe": 1.3,
      "zucker": 0.8,
      "calcium_mg": 36,
      "eisen_mg": 0.9,
      "natrium_mg": 28
    }
  },
  {
    "id": "romanasalat",
    "fdc": 169247,
    "name": "Romanasalat",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Lettuce, cos or romaine, raw",
    "pro100g": {
      "kcal": 17,
      "protein": 1.2,
      "fett": 0.3,
      "kh": 3.3,
      "ballaststoffe": 2.1,
      "zucker": 1.2,
      "calcium_mg": 33,
      "eisen_mg": 1,
      "natrium_mg": 8
    }
  },
  {
    "id": "rucola",
    "fdc": 169387,
    "name": "Rucola",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Arugula, raw",
    "pro100g": {
      "kcal": 25,
      "protein": 2.6,
      "fett": 0.7,
      "kh": 3.7,
      "ballaststoffe": 1.6,
      "zucker": 2.1,
      "calcium_mg": 160,
      "eisen_mg": 1.5,
      "natrium_mg": 27
    }
  },
  {
    "id": "erbsen",
    "fdc": 170016,
    "name": "Erbsen",
    "gruppe": "gemuese",
    "abteilung": "tiefkuehl",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Peas, green, frozen, unprepared (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 77,
      "protein": 5.2,
      "fett": 0.4,
      "kh": 13.6,
      "ballaststoffe": 4.5,
      "zucker": 5,
      "calcium_mg": 22,
      "eisen_mg": 1.5,
      "natrium_mg": 108
    }
  },
  {
    "id": "gruene_bohnen",
    "fdc": 169961,
    "name": "Grüne Bohnen",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Beans, snap, green, raw",
    "pro100g": {
      "kcal": 31,
      "protein": 1.8,
      "fett": 0.2,
      "kh": 7,
      "ballaststoffe": 2.7,
      "zucker": 3.3,
      "calcium_mg": 37,
      "eisen_mg": 1,
      "natrium_mg": 6
    }
  },
  {
    "id": "spargel",
    "fdc": 168389,
    "name": "Grüner Spargel",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Asparagus, raw",
    "pro100g": {
      "kcal": 20,
      "protein": 2.2,
      "fett": 0.1,
      "kh": 3.9,
      "ballaststoffe": 2.1,
      "zucker": 1.9,
      "calcium_mg": 24,
      "eisen_mg": 2.1,
      "natrium_mg": 2
    }
  },
  {
    "id": "aubergine",
    "fdc": 169228,
    "name": "Aubergine",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Eggplant, raw",
    "pro100g": {
      "kcal": 25,
      "protein": 1,
      "fett": 0.2,
      "kh": 5.9,
      "ballaststoffe": 3,
      "zucker": 3.5,
      "calcium_mg": 9,
      "eisen_mg": 0.2,
      "natrium_mg": 2
    }
  },
  {
    "id": "rote_bete",
    "fdc": 169145,
    "name": "Rote Bete",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Beets, raw",
    "pro100g": {
      "kcal": 43,
      "protein": 1.6,
      "fett": 0.2,
      "kh": 9.6,
      "ballaststoffe": 2.8,
      "zucker": 6.8,
      "calcium_mg": 16,
      "eisen_mg": 0.8,
      "natrium_mg": 78
    }
  },
  {
    "id": "rosenkohl",
    "fdc": 170383,
    "name": "Rosenkohl",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Brussels sprouts, raw",
    "pro100g": {
      "kcal": 43,
      "protein": 3.4,
      "fett": 0.3,
      "kh": 9,
      "ballaststoffe": 3.8,
      "zucker": 2.2,
      "calcium_mg": 42,
      "eisen_mg": 1.4,
      "natrium_mg": 25
    }
  },
  {
    "id": "lauch",
    "fdc": 169246,
    "name": "Lauch",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Leeks, (bulb and lower leaf-portion), raw",
    "pro100g": {
      "kcal": 61,
      "protein": 1.5,
      "fett": 0.3,
      "kh": 14.2,
      "ballaststoffe": 1.8,
      "zucker": 3.9,
      "calcium_mg": 59,
      "eisen_mg": 2.1,
      "natrium_mg": 20
    }
  },
  {
    "id": "mais",
    "fdc": 169998,
    "name": "Mais",
    "gruppe": "gemuese",
    "abteilung": "tiefkuehl",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Corn, sweet, yellow, raw",
    "pro100g": {
      "kcal": 86,
      "protein": 3.3,
      "fett": 1.4,
      "kh": 18.7,
      "ballaststoffe": 2,
      "zucker": 6.3,
      "calcium_mg": 2,
      "eisen_mg": 0.5,
      "natrium_mg": 15
    }
  },
  {
    "id": "butternut",
    "fdc": 169295,
    "name": "Butternut-Kürbis",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Squash, winter, butternut, raw",
    "pro100g": {
      "kcal": 45,
      "protein": 1,
      "fett": 0.1,
      "kh": 11.7,
      "ballaststoffe": 2,
      "zucker": 2.2,
      "calcium_mg": 48,
      "eisen_mg": 0.7,
      "natrium_mg": 4
    }
  },
  {
    "id": "staudensellerie",
    "fdc": 169988,
    "name": "Staudensellerie",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [
      "sellerie"
    ],
    "usda": "Celery, raw",
    "pro100g": {
      "kcal": 14,
      "protein": 0.7,
      "fett": 0.2,
      "kh": 3,
      "ballaststoffe": 1.6,
      "zucker": 1.3,
      "calcium_mg": 40,
      "eisen_mg": 0.2,
      "natrium_mg": 80
    }
  },
  {
    "id": "radieschen",
    "fdc": 169276,
    "name": "Radieschen",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Radishes, raw",
    "pro100g": {
      "kcal": 16,
      "protein": 0.7,
      "fett": 0.1,
      "kh": 3.4,
      "ballaststoffe": 1.6,
      "zucker": 1.9,
      "calcium_mg": 25,
      "eisen_mg": 0.3,
      "natrium_mg": 39
    }
  },
  {
    "id": "fenchel",
    "fdc": 169385,
    "name": "Fenchel",
    "gruppe": "gemuese",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Fennel, bulb, raw",
    "pro100g": {
      "kcal": 31,
      "protein": 1.2,
      "fett": 0.2,
      "kh": 7.3,
      "ballaststoffe": 3.1,
      "zucker": 3.9,
      "calcium_mg": 49,
      "eisen_mg": 0.7,
      "natrium_mg": 52
    }
  },
  {
    "id": "tomaten_dose",
    "fdc": 170051,
    "name": "Gehackte Tomaten (Dose)",
    "gruppe": "gemuese",
    "abteilung": "konserven",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Tomatoes, red, ripe, canned, packed in tomato juice",
    "pro100g": {
      "kcal": 16,
      "protein": 0.8,
      "fett": 0.3,
      "kh": 3.5,
      "ballaststoffe": 1.9,
      "zucker": 2.6,
      "calcium_mg": 33,
      "eisen_mg": 0.6,
      "natrium_mg": 115
    }
  },
  {
    "id": "tomatensauce",
    "fdc": 170054,
    "name": "Passierte Tomaten",
    "gruppe": "gemuese",
    "abteilung": "konserven",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Tomato products, canned, sauce",
    "pro100g": {
      "kcal": 24,
      "protein": 1.2,
      "fett": 0.3,
      "kh": 5.3,
      "ballaststoffe": 1.5,
      "zucker": 3.6,
      "calcium_mg": 14,
      "eisen_mg": 1,
      "natrium_mg": 474
    }
  },
  {
    "id": "banane",
    "fdc": 173944,
    "name": "Banane",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Bananas, raw",
    "pro100g": {
      "kcal": 89,
      "protein": 1.1,
      "fett": 0.3,
      "kh": 22.8,
      "ballaststoffe": 2.6,
      "zucker": 12.2,
      "calcium_mg": 5,
      "eisen_mg": 0.3,
      "natrium_mg": 1
    }
  },
  {
    "id": "apfel",
    "fdc": 171688,
    "name": "Apfel",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 52,
      "protein": 0.3,
      "fett": 0.2,
      "kh": 13.8,
      "ballaststoffe": 2.4,
      "zucker": 10.4,
      "calcium_mg": 6,
      "eisen_mg": 0.1,
      "natrium_mg": 1
    }
  },
  {
    "id": "orange",
    "fdc": 169097,
    "name": "Orange",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Oranges, raw, all commercial varieties",
    "pro100g": {
      "kcal": 47,
      "protein": 0.9,
      "fett": 0.1,
      "kh": 11.8,
      "ballaststoffe": 2.4,
      "zucker": 9.4,
      "calcium_mg": 40,
      "eisen_mg": 0.1,
      "natrium_mg": 0
    }
  },
  {
    "id": "erdbeeren",
    "fdc": 167762,
    "name": "Erdbeeren",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Strawberries, raw",
    "pro100g": {
      "kcal": 32,
      "protein": 0.7,
      "fett": 0.3,
      "kh": 7.7,
      "ballaststoffe": 2,
      "zucker": 4.9,
      "calcium_mg": 16,
      "eisen_mg": 0.4,
      "natrium_mg": 1
    }
  },
  {
    "id": "heidelbeeren",
    "fdc": 171711,
    "name": "Heidelbeeren",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Blueberries, raw",
    "pro100g": {
      "kcal": 57,
      "protein": 0.7,
      "fett": 0.3,
      "kh": 14.5,
      "ballaststoffe": 2.4,
      "zucker": 10,
      "calcium_mg": 6,
      "eisen_mg": 0.3,
      "natrium_mg": 1
    }
  },
  {
    "id": "himbeeren",
    "fdc": 167755,
    "name": "Himbeeren",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Raspberries, raw",
    "pro100g": {
      "kcal": 52,
      "protein": 1.2,
      "fett": 0.7,
      "kh": 11.9,
      "ballaststoffe": 6.5,
      "zucker": 4.4,
      "calcium_mg": 25,
      "eisen_mg": 0.7,
      "natrium_mg": 1
    }
  },
  {
    "id": "brombeeren",
    "fdc": 173946,
    "name": "Brombeeren",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Blackberries, raw",
    "pro100g": {
      "kcal": 43,
      "protein": 1.4,
      "fett": 0.5,
      "kh": 9.6,
      "ballaststoffe": 5.3,
      "zucker": 4.9,
      "calcium_mg": 29,
      "eisen_mg": 0.6,
      "natrium_mg": 1
    }
  },
  {
    "id": "beeren_tk",
    "fdc": 168173,
    "name": "Erdbeeren, tiefgekühlt",
    "gruppe": "obst",
    "abteilung": "tiefkuehl",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Strawberries, frozen, unsweetened (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 35,
      "protein": 0.4,
      "fett": 0.1,
      "kh": 9.1,
      "ballaststoffe": 2.1,
      "zucker": 4.6,
      "calcium_mg": 16,
      "eisen_mg": 0.8,
      "natrium_mg": 2
    }
  },
  {
    "id": "trauben",
    "fdc": 174683,
    "name": "Weintrauben",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Grapes, red or green (European type, such as Thompson seedless), raw",
    "pro100g": {
      "kcal": 69,
      "protein": 0.7,
      "fett": 0.2,
      "kh": 18.1,
      "ballaststoffe": 0.9,
      "zucker": 15.5,
      "calcium_mg": 10,
      "eisen_mg": 0.4,
      "natrium_mg": 2
    }
  },
  {
    "id": "birne",
    "fdc": 167776,
    "name": "Birne",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Pears, raw, bartlett (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 63,
      "protein": 0.4,
      "fett": 0.2,
      "kh": 15,
      "ballaststoffe": 3.1,
      "zucker": 9.7,
      "calcium_mg": 9,
      "eisen_mg": 0.2,
      "natrium_mg": 1
    }
  },
  {
    "id": "kiwi",
    "fdc": 168153,
    "name": "Kiwi",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Kiwifruit, green, raw",
    "pro100g": {
      "kcal": 61,
      "protein": 1.1,
      "fett": 0.5,
      "kh": 14.7,
      "ballaststoffe": 3,
      "zucker": 9,
      "calcium_mg": 34,
      "eisen_mg": 0.3,
      "natrium_mg": 3
    }
  },
  {
    "id": "mango",
    "fdc": 169910,
    "name": "Mango",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Mangos, raw",
    "pro100g": {
      "kcal": 60,
      "protein": 0.8,
      "fett": 0.4,
      "kh": 15,
      "ballaststoffe": 1.6,
      "zucker": 13.7,
      "calcium_mg": 11,
      "eisen_mg": 0.2,
      "natrium_mg": 1
    }
  },
  {
    "id": "ananas",
    "fdc": 169124,
    "name": "Ananas",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Pineapple, raw, all varieties",
    "pro100g": {
      "kcal": 50,
      "protein": 0.5,
      "fett": 0.1,
      "kh": 13.1,
      "ballaststoffe": 1.4,
      "zucker": 9.9,
      "calcium_mg": 13,
      "eisen_mg": 0.3,
      "natrium_mg": 1
    }
  },
  {
    "id": "kirschen",
    "fdc": 171719,
    "name": "Kirschen",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Cherries, sweet, raw",
    "pro100g": {
      "kcal": 63,
      "protein": 1.1,
      "fett": 0.2,
      "kh": 16,
      "ballaststoffe": 2.1,
      "zucker": 12.8,
      "calcium_mg": 13,
      "eisen_mg": 0.4,
      "natrium_mg": 0
    }
  },
  {
    "id": "pfirsich",
    "fdc": 169928,
    "name": "Pfirsich",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Peaches, yellow, raw",
    "pro100g": {
      "kcal": 39,
      "protein": 0.9,
      "fett": 0.3,
      "kh": 9.5,
      "ballaststoffe": 1.5,
      "zucker": 8.4,
      "calcium_mg": 6,
      "eisen_mg": 0.3,
      "natrium_mg": 0
    }
  },
  {
    "id": "nektarine",
    "fdc": 169914,
    "name": "Nektarine",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Nectarines, raw",
    "pro100g": {
      "kcal": 44,
      "protein": 1.1,
      "fett": 0.3,
      "kh": 10.6,
      "ballaststoffe": 1.7,
      "zucker": 7.9,
      "calcium_mg": 6,
      "eisen_mg": 0.3,
      "natrium_mg": 0
    }
  },
  {
    "id": "pflaumen",
    "fdc": 169949,
    "name": "Pflaumen",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Plums, raw",
    "pro100g": {
      "kcal": 46,
      "protein": 0.7,
      "fett": 0.3,
      "kh": 11.4,
      "ballaststoffe": 1.4,
      "zucker": 9.9,
      "calcium_mg": 6,
      "eisen_mg": 0.2,
      "natrium_mg": 0
    }
  },
  {
    "id": "wassermelone",
    "fdc": 167765,
    "name": "Wassermelone",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Watermelon, raw",
    "pro100g": {
      "kcal": 30,
      "protein": 0.6,
      "fett": 0.2,
      "kh": 7.6,
      "ballaststoffe": 0.4,
      "zucker": 6.2,
      "calcium_mg": 7,
      "eisen_mg": 0.2,
      "natrium_mg": 1
    }
  },
  {
    "id": "honigmelone",
    "fdc": 169092,
    "name": "Cantaloupe-Melone",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Melons, cantaloupe, raw",
    "pro100g": {
      "kcal": 34,
      "protein": 0.8,
      "fett": 0.2,
      "kh": 8.2,
      "ballaststoffe": 0.9,
      "zucker": 7.9,
      "calcium_mg": 9,
      "eisen_mg": 0.2,
      "natrium_mg": 16
    }
  },
  {
    "id": "granatapfel",
    "fdc": 169134,
    "name": "Granatapfel",
    "gruppe": "obst",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Pomegranates, raw",
    "pro100g": {
      "kcal": 83,
      "protein": 1.7,
      "fett": 1.2,
      "kh": 18.7,
      "ballaststoffe": 4,
      "zucker": 13.7,
      "calcium_mg": 10,
      "eisen_mg": 0.3,
      "natrium_mg": 3
    }
  },
  {
    "id": "avocado",
    "fdc": 171705,
    "name": "Avocado",
    "gruppe": "fett",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "roh",
    "allergene": [],
    "usda": "Avocados, raw, all commercial varieties",
    "pro100g": {
      "kcal": 160,
      "protein": 2,
      "fett": 14.7,
      "kh": 8.5,
      "ballaststoffe": 6.7,
      "zucker": 0.7,
      "calcium_mg": 12,
      "eisen_mg": 0.6,
      "natrium_mg": 7
    }
  },
  {
    "id": "datteln",
    "fdc": 168191,
    "name": "Datteln (Medjool)",
    "gruppe": "obst",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Dates, medjool",
    "pro100g": {
      "kcal": 277,
      "protein": 1.8,
      "fett": 0.2,
      "kh": 75,
      "ballaststoffe": 6.7,
      "zucker": 66.5,
      "calcium_mg": 64,
      "eisen_mg": 0.9,
      "natrium_mg": 1
    }
  },
  {
    "id": "rosinen",
    "fdc": 168165,
    "name": "Rosinen",
    "gruppe": "obst",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Raisins, dark, seedless (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 299,
      "protein": 3.3,
      "fett": 0.3,
      "kh": 79.3,
      "ballaststoffe": 4.5,
      "zucker": 65.2,
      "calcium_mg": 62,
      "eisen_mg": 1.8,
      "natrium_mg": 26
    }
  },
  {
    "id": "aprikosen_getr",
    "fdc": 173941,
    "name": "Getrocknete Aprikosen (geschwefelt)",
    "gruppe": "obst",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "sulfite"
    ],
    "usda": "Apricots, dried, sulfured, uncooked",
    "pro100g": {
      "kcal": 241,
      "protein": 3.4,
      "fett": 0.5,
      "kh": 62.6,
      "ballaststoffe": 7.3,
      "zucker": 53.4,
      "calcium_mg": 55,
      "eisen_mg": 2.7,
      "natrium_mg": 10
    }
  },
  {
    "id": "feigen_getr",
    "fdc": 174665,
    "name": "Getrocknete Feigen",
    "gruppe": "obst",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Figs, dried, uncooked",
    "pro100g": {
      "kcal": 249,
      "protein": 3.3,
      "fett": 0.9,
      "kh": 63.9,
      "ballaststoffe": 9.8,
      "zucker": 47.9,
      "calcium_mg": 162,
      "eisen_mg": 2,
      "natrium_mg": 10
    }
  },
  {
    "id": "orangensaft",
    "fdc": 169098,
    "name": "Orangensaft",
    "gruppe": "obst",
    "abteilung": "kuehlregal",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Orange juice, raw (Includes foods for USDA's Food Distribution Program)",
    "pro100g": {
      "kcal": 45,
      "protein": 0.7,
      "fett": 0.2,
      "kh": 10.4,
      "ballaststoffe": 0.2,
      "zucker": 8.4,
      "calcium_mg": 11,
      "eisen_mg": 0.2,
      "natrium_mg": 1
    }
  },
  {
    "id": "zitronensaft",
    "fdc": 167747,
    "name": "Zitronensaft",
    "gruppe": "extra",
    "abteilung": "obst_gemuese",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Lemon juice, raw",
    "pro100g": {
      "kcal": 22,
      "protein": 0.4,
      "fett": 0.2,
      "kh": 6.9,
      "ballaststoffe": 0.3,
      "zucker": 2.5,
      "calcium_mg": 6,
      "eisen_mg": 0.1,
      "natrium_mg": 1
    }
  },
  {
    "id": "mandeln",
    "fdc": 170158,
    "name": "Mandeln (geröstet, ungesalzen)",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "schalenfruechte"
    ],
    "usda": "Nuts, almonds, dry roasted, without salt added",
    "pro100g": {
      "kcal": 598,
      "protein": 21,
      "fett": 52.5,
      "kh": 21,
      "ballaststoffe": 10.9,
      "zucker": 4.9,
      "calcium_mg": 268,
      "eisen_mg": 3.7,
      "natrium_mg": 3
    }
  },
  {
    "id": "walnuesse",
    "fdc": 170187,
    "name": "Walnüsse",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "schalenfruechte"
    ],
    "usda": "Nuts, walnuts, english",
    "pro100g": {
      "kcal": 654,
      "protein": 15.2,
      "fett": 65.2,
      "kh": 13.7,
      "ballaststoffe": 6.7,
      "zucker": 2.6,
      "calcium_mg": 98,
      "eisen_mg": 2.9,
      "natrium_mg": 2
    }
  },
  {
    "id": "cashews",
    "fdc": 170162,
    "name": "Cashewkerne",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "schalenfruechte"
    ],
    "usda": "Nuts, cashew nuts, raw",
    "pro100g": {
      "kcal": 553,
      "protein": 18.2,
      "fett": 43.9,
      "kh": 30.2,
      "ballaststoffe": 3.3,
      "zucker": 5.9,
      "calcium_mg": 37,
      "eisen_mg": 6.7,
      "natrium_mg": 12
    }
  },
  {
    "id": "haselnuesse",
    "fdc": 170581,
    "name": "Haselnüsse",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "schalenfruechte"
    ],
    "usda": "Nuts, hazelnuts or filberts",
    "pro100g": {
      "kcal": 628,
      "protein": 15,
      "fett": 60.8,
      "kh": 16.7,
      "ballaststoffe": 9.7,
      "zucker": 4.3,
      "calcium_mg": 114,
      "eisen_mg": 4.7,
      "natrium_mg": 0
    }
  },
  {
    "id": "paranuesse",
    "fdc": 170569,
    "name": "Paranüsse",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "schalenfruechte"
    ],
    "usda": "Nuts, brazilnuts, dried, unblanched",
    "pro100g": {
      "kcal": 659,
      "protein": 14.3,
      "fett": 67.1,
      "kh": 11.7,
      "ballaststoffe": 7.5,
      "zucker": 2.3,
      "calcium_mg": 160,
      "eisen_mg": 2.4,
      "natrium_mg": 3
    }
  },
  {
    "id": "erdnuesse",
    "fdc": 172430,
    "name": "Erdnüsse",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "erdnuss"
    ],
    "usda": "Peanuts, all types, raw",
    "pro100g": {
      "kcal": 567,
      "protein": 25.8,
      "fett": 49.2,
      "kh": 16.1,
      "ballaststoffe": 8.5,
      "zucker": 4.7,
      "calcium_mg": 92,
      "eisen_mg": 4.6,
      "natrium_mg": 18
    }
  },
  {
    "id": "erdnussmus",
    "fdc": 172470,
    "name": "Erdnussmus (ungesalzen)",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "erdnuss"
    ],
    "usda": "Peanut butter, smooth style, without salt",
    "pro100g": {
      "kcal": 598,
      "protein": 22.2,
      "fett": 51.4,
      "kh": 22.3,
      "ballaststoffe": 5,
      "zucker": 10.5,
      "calcium_mg": 49,
      "eisen_mg": 1.7,
      "natrium_mg": 17
    }
  },
  {
    "id": "chiasamen",
    "fdc": 170554,
    "name": "Chiasamen",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Seeds, chia seeds, dried",
    "pro100g": {
      "kcal": 486,
      "protein": 16.5,
      "fett": 30.7,
      "kh": 42.1,
      "ballaststoffe": 34.4,
      "zucker": null,
      "calcium_mg": 631,
      "eisen_mg": 7.7,
      "natrium_mg": 16
    }
  },
  {
    "id": "leinsamen",
    "fdc": 169414,
    "name": "Leinsamen",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Seeds, flaxseed",
    "pro100g": {
      "kcal": 534,
      "protein": 18.3,
      "fett": 42.2,
      "kh": 28.9,
      "ballaststoffe": 27.3,
      "zucker": 1.6,
      "calcium_mg": 255,
      "eisen_mg": 5.7,
      "natrium_mg": 30
    }
  },
  {
    "id": "kuerbiskerne",
    "fdc": 170556,
    "name": "Kürbiskerne",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Seeds, pumpkin and squash seed kernels, dried",
    "pro100g": {
      "kcal": 559,
      "protein": 30.2,
      "fett": 49.1,
      "kh": 10.7,
      "ballaststoffe": 6,
      "zucker": 1.4,
      "calcium_mg": 46,
      "eisen_mg": 8.8,
      "natrium_mg": 7
    }
  },
  {
    "id": "sonnenblumenkerne",
    "fdc": 170562,
    "name": "Sonnenblumenkerne",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Seeds, sunflower seed kernels, dried",
    "pro100g": {
      "kcal": 584,
      "protein": 20.8,
      "fett": 51.5,
      "kh": 20,
      "ballaststoffe": 8.6,
      "zucker": 2.6,
      "calcium_mg": 78,
      "eisen_mg": 5.3,
      "natrium_mg": 9
    }
  },
  {
    "id": "sesam",
    "fdc": 170150,
    "name": "Sesam",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "sesam"
    ],
    "usda": "Seeds, sesame seeds, whole, dried",
    "pro100g": {
      "kcal": 573,
      "protein": 17.7,
      "fett": 49.7,
      "kh": 23.5,
      "ballaststoffe": 11.8,
      "zucker": 0.3,
      "calcium_mg": 975,
      "eisen_mg": 14.6,
      "natrium_mg": 11
    }
  },
  {
    "id": "tahini",
    "fdc": 170189,
    "name": "Tahini (Sesammus)",
    "gruppe": "fett",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "sesam"
    ],
    "usda": "Seeds, sesame butter, tahini, from roasted and toasted kernels (most common type)",
    "pro100g": {
      "kcal": 595,
      "protein": 17,
      "fett": 53.8,
      "kh": 21.2,
      "ballaststoffe": 9.3,
      "zucker": 0.5,
      "calcium_mg": 426,
      "eisen_mg": 9,
      "natrium_mg": 115
    }
  },
  {
    "id": "olivenoel",
    "fdc": 171413,
    "name": "Olivenöl",
    "gruppe": "fett",
    "abteilung": "gewuerze_oele",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Oil, olive, salad or cooking",
    "pro100g": {
      "kcal": 884,
      "protein": 0,
      "fett": 100,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 1,
      "eisen_mg": 0.6,
      "natrium_mg": 2
    }
  },
  {
    "id": "rapsoel",
    "fdc": 172336,
    "name": "Rapsöl",
    "gruppe": "fett",
    "abteilung": "gewuerze_oele",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Oil, canola",
    "pro100g": {
      "kcal": 884,
      "protein": 0,
      "fett": 100,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 0,
      "eisen_mg": 0,
      "natrium_mg": 0
    }
  },
  {
    "id": "kokosoel",
    "fdc": 171412,
    "name": "Kokosöl",
    "gruppe": "fett",
    "abteilung": "gewuerze_oele",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Oil, coconut",
    "pro100g": {
      "kcal": 892,
      "protein": 0,
      "fett": 99.1,
      "kh": 0,
      "ballaststoffe": 0,
      "zucker": 0,
      "calcium_mg": 1,
      "eisen_mg": 0.1,
      "natrium_mg": 0
    }
  },
  {
    "id": "honig",
    "fdc": 169640,
    "name": "Honig",
    "gruppe": "extra",
    "abteilung": "trocken",
    "herkunft": "honig",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Honey",
    "pro100g": {
      "kcal": 304,
      "protein": 0.3,
      "fett": 0,
      "kh": 82.4,
      "ballaststoffe": 0.2,
      "zucker": 82.1,
      "calcium_mg": 6,
      "eisen_mg": 0.4,
      "natrium_mg": 4
    }
  },
  {
    "id": "ahornsirup",
    "fdc": 169661,
    "name": "Ahornsirup",
    "gruppe": "extra",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Syrups, maple",
    "pro100g": {
      "kcal": 260,
      "protein": 0,
      "fett": 0.1,
      "kh": 67,
      "ballaststoffe": 0,
      "zucker": 60.5,
      "calcium_mg": 102,
      "eisen_mg": 0.1,
      "natrium_mg": 12
    }
  },
  {
    "id": "marmelade",
    "fdc": 169641,
    "name": "Marmelade",
    "gruppe": "extra",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Jams and preserves",
    "pro100g": {
      "kcal": 278,
      "protein": 0.4,
      "fett": 0.1,
      "kh": 68.9,
      "ballaststoffe": 1.1,
      "zucker": 48.5,
      "calcium_mg": 20,
      "eisen_mg": 0.5,
      "natrium_mg": 32
    }
  },
  {
    "id": "kakao",
    "fdc": 169593,
    "name": "Kakaopulver (ungesüßt)",
    "gruppe": "extra",
    "abteilung": "trocken",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Cocoa, dry powder, unsweetened",
    "pro100g": {
      "kcal": 228,
      "protein": 19.6,
      "fett": 13.7,
      "kh": 57.9,
      "ballaststoffe": 37,
      "zucker": 1.8,
      "calcium_mg": 128,
      "eisen_mg": 13.9,
      "natrium_mg": 21
    }
  },
  {
    "id": "zartbitter",
    "fdc": 170273,
    "name": "Zartbitterschokolade (70–85 %)",
    "gruppe": "extra",
    "abteilung": "trocken",
    "herkunft": "milch",
    "zustand": "fertig",
    "allergene": [
      "milch",
      "soja"
    ],
    "usda": "Chocolate, dark, 70-85% cacao solids",
    "pro100g": {
      "kcal": 598,
      "protein": 7.8,
      "fett": 42.6,
      "kh": 45.9,
      "ballaststoffe": 10.9,
      "zucker": 24,
      "calcium_mg": 73,
      "eisen_mg": 11.9,
      "natrium_mg": 20
    }
  },
  {
    "id": "sojasauce",
    "fdc": 174277,
    "name": "Sojasauce",
    "gruppe": "extra",
    "abteilung": "gewuerze_oele",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "soja",
      "gluten"
    ],
    "usda": "Soy sauce made from soy and wheat (shoyu)",
    "pro100g": {
      "kcal": 53,
      "protein": 8.1,
      "fett": 0.6,
      "kh": 4.9,
      "ballaststoffe": 0.8,
      "zucker": 0.4,
      "calcium_mg": 33,
      "eisen_mg": 1.5,
      "natrium_mg": 5493
    }
  },
  {
    "id": "senf",
    "fdc": 172234,
    "name": "Senf",
    "gruppe": "extra",
    "abteilung": "gewuerze_oele",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "senf"
    ],
    "usda": "Mustard, prepared, yellow",
    "pro100g": {
      "kcal": 60,
      "protein": 3.7,
      "fett": 3.3,
      "kh": 5.8,
      "ballaststoffe": 4,
      "zucker": 0.9,
      "calcium_mg": 63,
      "eisen_mg": 1.6,
      "natrium_mg": 1104
    }
  },
  {
    "id": "balsamico",
    "fdc": 172241,
    "name": "Balsamico-Essig",
    "gruppe": "extra",
    "abteilung": "gewuerze_oele",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "sulfite"
    ],
    "usda": "Vinegar, balsamic",
    "pro100g": {
      "kcal": 88,
      "protein": 0.5,
      "fett": 0,
      "kh": 17,
      "ballaststoffe": 0,
      "zucker": 15,
      "calcium_mg": 27,
      "eisen_mg": 0.7,
      "natrium_mg": 23
    }
  },
  {
    "id": "salsa",
    "fdc": 174524,
    "name": "Salsa",
    "gruppe": "extra",
    "abteilung": "konserven",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [],
    "usda": "Sauce, salsa, ready-to-serve",
    "pro100g": {
      "kcal": 29,
      "protein": 1.5,
      "fett": 0.2,
      "kh": 6.6,
      "ballaststoffe": 1.9,
      "zucker": 4,
      "calcium_mg": 30,
      "eisen_mg": 0.4,
      "natrium_mg": 711
    }
  },
  {
    "id": "gemuesebruehe",
    "fdc": 171583,
    "name": "Gemüsebrühe",
    "gruppe": "extra",
    "abteilung": "konserven",
    "herkunft": "pflanzlich",
    "zustand": "fertig",
    "allergene": [
      "sellerie"
    ],
    "usda": "Soup, vegetable broth, ready to serve",
    "pro100g": {
      "kcal": 5,
      "protein": 0.2,
      "fett": 0.1,
      "kh": 0.9,
      "ballaststoffe": 0,
      "zucker": 0.6,
      "calcium_mg": 3,
      "eisen_mg": 0.1,
      "natrium_mg": 296
    }
  }
];
