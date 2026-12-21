// Lebensmittel-Liste für den Ernährungsplan (Schritt 5.2). Nährwerte: USDA FoodData Central (gemeinfrei).

export type FoodGroup = 'protein' | 'kohlenhydrate' | 'gemuese' | 'obst' | 'fett' | 'extra';
export type Aisle = 'obst_gemuese' | 'fleisch_fisch' | 'kuehlregal' | 'trocken' | 'brot' | 'tiefkuehl' | 'konserven' | 'gewuerze_oele';
export type Origin = 'pflanzlich' | 'milch' | 'ei' | 'fisch' | 'meeresfruechte' | 'gefluegel' | 'rind' | 'schwein' | 'lamm' | 'honig';
/** Wie die Menge gemeint ist: roh, trocken (ungekocht), abgetropft (Dose), fertig (wie gekauft). */
export type WeighedAs = 'roh' | 'trocken' | 'abgetropft' | 'fertig';
/** Die 14 Hauptallergene der EU (Lebensmittelinformations-Verordnung, Anhang II). */
export type Allergen =
  | 'gluten' | 'krebstiere' | 'ei' | 'fisch' | 'erdnuss' | 'soja' | 'milch'
  | 'schalenfruechte' | 'sellerie' | 'senf' | 'sesam' | 'sulfite' | 'lupine' | 'weichtiere';

export interface Per100g {
  kcal: number;
  protein: number;
  fett: number;
  kh: number;
  ballaststoffe: number;
  zucker: number | null;
  calcium_mg: number | null;
  eisen_mg: number | null;
  natrium_mg: number | null;
}

export interface Food {
  id: string;
  /** USDA FoodData Central ID. */
  fdc: number;
  name: string;
  gruppe: FoodGroup;
  abteilung: Aisle;
  herkunft: Origin;
  zustand: WeighedAs;
  allergene: Allergen[];
  /** Englische Original-Bezeichnung in der USDA-Tabelle. */
  usda: string;
  pro100g: Per100g;
}
