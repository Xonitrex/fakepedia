import type { BaseStats, PokemonType } from '../types/fakemon';
import { assetUrl } from '../utils/assets';

export const ALL_TYPES: PokemonType[] = [
  'Normal',
  'Plante',
  'Feu',
  'Eau',
  'Électrik',
  'Glace',
  'Combat',
  'Poison',
  'Sol',
  'Vol',
  'Psy',
  'Insecte',
  'Roche',
  'Spectre',
  'Dragon',
  'Ténèbres',
  'Acier',
  'Fée',
];

export interface TypeTheme {
  color: string;          // Exact Poképédia th background-color
  light: string;          // Exact Poképédia table background-color
  border: string;         // Exact Poképédia td.{type} border color
  headerText: string;     // Exact Poképédia th text color
  className: string;      // lowercase CSS class name
  horizontalIcon: string; // Official Poképédia horizontal EV pill PNG (200x40, rendered 80x16 in infobox)
  verticalIcon: string;   // Official Poképédia vertical EV tile PNG (124x64, rendered 62x32 in Sensibilités)
}

// EXACT values extracted from Bulbizarre — Poképédia_files/load_vShp.css
export const TYPE_THEMES: Record<PokemonType, TypeTheme> = {
  Normal:   { color: '#A0A2A0', light: '#eeede9', border: '#A0A2A0', headerText: '#000000', className: 'normal',   horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Normal_EV.png'),   verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Normal_EV_vertical_vShp.png') },
  Feu:      { color: '#E72324', light: '#fddcd5', border: '#E72324', headerText: '#ffffff', className: 'feu',      horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Feu_EV.png'),      verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Feu_EV_vertical_vShp.png') },
  Eau:      { color: '#2481EF', light: '#d7ebff', border: '#2481EF', headerText: '#ffffff', className: 'eau',      horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Eau_EV.png'),      verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Eau_EV_vertical_vShp.png') },
  Plante:   { color: '#3DA224', light: '#e4f5dc', border: '#3DA224', headerText: '#000000', className: 'plante',   horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Plante_EV.png'),   verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Plante_EV_vertical_vShp.png') },
  Électrik: { color: '#FAC100', light: '#fff3d5', border: '#FAC100', headerText: '#000000', className: 'électrik', horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Électrik_EV.png'), verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Électrik_EV_vertical_vShp.png') },
  Glace:    { color: '#3DD9FF', light: '#def5fa', border: '#3DD9FF', headerText: '#000000', className: 'glace',    horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Glace_EV.png'),    verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Glace_EV_vertical_vShp.png') },
  Combat:   { color: '#FF8100', light: '#FFEDDD', border: '#FF8100', headerText: '#000000', className: 'combat',   horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Combat_EV.png'),   verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Combat_EV_vertical_vShp.png') },
  Poison:   { color: '#923FCC', light: '#f0deed', border: '#923FCC', headerText: '#ffffff', className: 'poison',   horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Poison_EV.png'),   verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Poison_EV_vertical_vShp.png') },
  Sol:      { color: '#92501B', light: '#f6f0de', border: '#92501B', headerText: '#ffffff', className: 'sol',      horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Sol_EV.png'),      verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Sol_EV_vertical_vShp.png') },
  Vol:      { color: '#82BAEF', light: '#ebeefd', border: '#82BAEF', headerText: '#000000', className: 'vol',      horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Vol_EV.png'),      verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Vol_EV_vertical_vShp.png') },
  Psy:      { color: '#EF3F7A', light: '#ffe3ed', border: '#EF3F7A', headerText: '#000000', className: 'psy',      horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Psy_EV.png'),      verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Psy_EV_vertical_vShp.png') },
  Insecte:  { color: '#92A212', light: '#eef1d2', border: '#92A212', headerText: '#000000', className: 'insecte',  horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Insecte_EV.png'),  verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Insecte_EV_vertical_vShp.png') },
  Roche:    { color: '#B0AA82', light: '#f1edde', border: '#B0AA82', headerText: '#000000', className: 'roche',    horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Roche_EV.png'),    verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Roche_EV_vertical_vShp.png') },
  Spectre:  { color: '#703F70', light: '#F7E1F7', border: '#703F70', headerText: '#ffffff', className: 'spectre',  horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Spectre_EV.png'),  verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Spectre_EV_vertical_vShp.png') },
  Dragon:   { color: '#4F60E2', light: '#e7ddfd', border: '#4F60E2', headerText: '#ffffff', className: 'dragon',   horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Dragon_EV.png'),   verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Dragon_EV_vertical_vShp.png') },
  Ténèbres: { color: '#4F3F3D', light: '#e3deda', border: '#4F3F3D', headerText: '#ffffff', className: 'ténèbres', horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Ténèbres_EV.png'), verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Ténèbres_EV_vertical_vShp.png') },
  Acier:    { color: '#60A2B9', light: '#eeeef3', border: '#60A2B9', headerText: '#000000', className: 'acier',    horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Acier_EV.png'),    verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Acier_EV_vertical_vShp.png') },
  Fée:      { color: '#EF70EF', light: '#f8eaf9', border: '#EF70EF', headerText: '#000000', className: 'fée',      horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Fée_EV.png'),      verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Fée_EV_vertical_vShp.png') },
};

export function getTypeTheme(typeName?: string): TypeTheme {
  if (!typeName) {
    return {
      color: '#cfe4f2',
      light: '#e4f0f7',
      border: '#a2a9b1',
      headerText: '#000000',
      className: 'default-type',
      horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Normal_EV.png'),
      verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Normal_EV_vertical_vShp.png'),
    };
  }
  const found = ALL_TYPES.find((t) => t.toLowerCase() === typeName.toLowerCase());
  return found
    ? TYPE_THEMES[found]
    : {
        color: '#cfe4f2',
        light: '#e4f0f7',
        border: '#a2a9b1',
        headerText: '#000000',
        className: 'default-type',
        horizontalIcon: assetUrl('/pokepedia/Miniature_Type_Normal_EV.png'),
        verticalIcon: assetUrl('/pokepedia/124px-Miniature_Type_Normal_EV_vertical_vShp.png'),
      };
}

export const CATEGORY_ICONS: Record<'Physique' | 'Spécial' | 'Statut', string> = {
  Physique: assetUrl('/pokepedia/Miniature_Catégorie_Physique_HOME_vShp.png'),
  Spécial: assetUrl('/pokepedia/Miniature_Catégorie_Spéciale_HOME_vShp.png'),
  Statut: assetUrl('/pokepedia/Miniature_Catégorie_Statut_HOME_vShp.png'),
};

// EXACT Poképédia fixed bar colors per stat!
export const STAT_COLORS: Record<keyof BaseStats, string> = {
  hp: '#a0f0a0',
  atk: '#F6E979',
  def: '#F8B277',
  spa: '#81DEE6',
  spd: '#86A5F7',
  spe: '#CB81F2',
};

// Attacker -> Defender -> Multiplier (only non-1x entries)
const CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  Normal:   { Roche: 0.5, Spectre: 0, Acier: 0.5 },
  Feu:      { Feu: 0.5, Eau: 0.5, Plante: 2, Glace: 2, Insecte: 2, Roche: 0.5, Dragon: 0.5, Acier: 2 },
  Eau:      { Feu: 2, Eau: 0.5, Plante: 0.5, Sol: 2, Roche: 2, Dragon: 0.5 },
  Plante:   { Feu: 0.5, Eau: 2, Plante: 0.5, Poison: 0.5, Sol: 2, Vol: 0.5, Insecte: 0.5, Roche: 2, Dragon: 0.5, Acier: 0.5 },
  Électrik: { Eau: 2, Plante: 0.5, Électrik: 0.5, Sol: 0, Vol: 2, Dragon: 0.5 },
  Glace:    { Feu: 0.5, Eau: 0.5, Plante: 2, Glace: 0.5, Sol: 2, Vol: 2, Dragon: 2, Acier: 0.5 },
  Combat:   { Normal: 2, Glace: 2, Poison: 0.5, Vol: 0.5, Psy: 0.5, Insecte: 0.5, Roche: 2, Spectre: 0, Ténèbres: 2, Acier: 2, Fée: 0.5 },
  Poison:   { Plante: 2, Poison: 0.5, Sol: 0.5, Roche: 0.5, Spectre: 0.5, Acier: 0, Fée: 2 },
  Sol:      { Feu: 2, Plante: 0.5, Électrik: 2, Poison: 2, Vol: 0, Insecte: 0.5, Roche: 2, Acier: 2 },
  Vol:      { Plante: 2, Électrik: 0.5, Combat: 2, Insecte: 2, Roche: 0.5, Acier: 0.5 },
  Psy:      { Combat: 2, Poison: 2, Psy: 0.5, Ténèbres: 0, Acier: 0.5 },
  Insecte:  { Feu: 0.5, Plante: 2, Combat: 0.5, Poison: 0.5, Vol: 0.5, Psy: 2, Spectre: 0.5, Ténèbres: 2, Acier: 0.5, Fée: 0.5 },
  Roche:    { Feu: 2, Glace: 2, Combat: 0.5, Sol: 0.5, Vol: 2, Insecte: 2, Acier: 0.5 },
  Spectre:  { Normal: 0, Psy: 2, Spectre: 2, Ténèbres: 0.5 },
  Dragon:   { Dragon: 2, Acier: 0.5, Fée: 0 },
  Ténèbres: { Combat: 0.5, Psy: 2, Spectre: 2, Ténèbres: 0.5, Fée: 0.5 },
  Acier:    { Feu: 0.5, Eau: 0.5, Électrik: 0.5, Glace: 2, Roche: 2, Acier: 0.5, Fée: 2 },
  Fée:      { Feu: 0.5, Combat: 2, Poison: 0.5, Dragon: 2, Ténèbres: 2, Acier: 0.5 },
};

export function getTypeMultiplier(attackType: PokemonType, defenderTypes: string[]): number {
  const valid = defenderTypes.filter((t): t is PokemonType =>
    ALL_TYPES.includes(t as PokemonType)
  );
  let mult = 1;
  for (const def of valid) {
    const m = CHART[attackType][def];
    if (m !== undefined) mult *= m;
  }
  return mult;
}

export function getBst(stats: BaseStats): number {
  return (stats.hp || 0) + (stats.atk || 0) + (stats.def || 0) + (stats.spa || 0) + (stats.spd || 0) + (stats.spe || 0);
}

// Official Pokémon stat calculation formulas (IV 31, EV 0/252, nature 0.9/1.0/1.1)
export function calcStatRange(base: number, isHp: boolean, level: 50 | 100) {
  if (!base || base <= 0) {
    return { minMinus: '—', min: '—', max: '—', maxPlus: '—' };
  }
  if (isHp) {
    const min = Math.floor(((2 * base + 31) * level) / 100) + level + 10;
    const max = Math.floor(((2 * base + 31 + 63) * level) / 100) + level + 10;
    return { minMinus: String(min), min: String(min), max: String(max), maxPlus: String(max) };
  }
  const rawMin = Math.floor(((2 * base + 31) * level) / 100) + 5;
  const rawMax = Math.floor(((2 * base + 31 + 63) * level) / 100) + 5;
  return {
    minMinus: String(Math.floor(rawMin * 0.9)),
    min: String(rawMin),
    max: String(rawMax),
    maxPlus: String(Math.floor(rawMax * 1.1)),
  };
}
