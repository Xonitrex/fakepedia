export type PokemonType =
  | 'Normal'
  | 'Feu'
  | 'Eau'
  | 'Plante'
  | 'Électrik'
  | 'Glace'
  | 'Combat'
  | 'Poison'
  | 'Sol'
  | 'Vol'
  | 'Psy'
  | 'Insecte'
  | 'Roche'
  | 'Spectre'
  | 'Dragon'
  | 'Ténèbres'
  | 'Acier'
  | 'Fée';

export interface AbilityEntry {
  name: string;
  isHidden: boolean;
}

export interface GenderInfo {
  male: number | null;
  female: number | null;
  genderless: boolean;
  raw: string;
}

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface EvolutionStage {
  species: string;
  condition: string;
}

export interface MoveEntry {
  level: string;
  name: string;
  type: PokemonType | string;
  category: 'Physique' | 'Spécial' | 'Statut';
  power: string;
  accuracy: string;
  pp: string;
}

export interface Fakemon {
  id: string;
  slideNumber: number;
  dexNumber: number;
  dexDisplay: string;
  name: string;
  englishName: string;
  japaneseName: string;
  category: string;
  types: string[];
  abilities: AbilityEntry[];
  gender: GenderInfo;
  stats: BaseStats;
  height: string;
  weight: string;
  heldItem: string;
  eggGroups: string[];
  eggCycles?: string;
  evYield?: string;
  expYield?: string;
  expMax?: string;
  captureRate?: string;
  color: string;
  physionomy?: string;
  etymology: string;
  description: string;
  descriptionRaw?: string;
  evolutions: EvolutionStage[];
  evolutionNote: string;
  image: string | null;
  altImages: string[];
  moves: MoveEntry[];
  locations: string;
  notes: string;
  sourceFormat?: 'table' | 'text' | 'custom';
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'local' | 'error';

export type EditableSection =
  | 'header'
  | 'infobox'
  | 'physionomy'
  | 'description'
  | 'etymology'
  | 'talents'
  | 'evolutions'
  | 'locations'
  | 'stats'
  | 'moves'
  | 'gallery'
  | 'notes';
