import type { IBounds } from "../../measure";
import type { IPaperDimensions } from "../paper-dimensions";
import { EPaperOrientation } from "../paper-orientation";
import type { IPrintLayout } from "../print-layout";
import { PRINT_FOOTER_HEIGHT, type IPrintSettings } from "../print-settings";

/**
 * Grille des pages : mise en page, zone du dessin de chaque page (tuile) et pas entre deux
 * pages voisines (tuile moins le recouvrement).
 *
 * @internal
 */
export interface IPrintGrid extends IPrintLayout {
  readonly tile: IPaperDimensions;
  readonly step: { readonly x: number; readonly y: number };
}

/**
 * Nombre de pages sur un axe : la première couvre une tuile, chaque suivante un pas de plus.
 *
 * @param length - Longueur du contenu (mm).
 * @param tile - Longueur de la tuile (mm).
 * @param step - Pas (mm).
 * @returns Le nombre de pages, au moins 1.
 */
function pagesAlong(length: number, tile: number, step: number): number {
  return Math.max(1, Math.ceil((length - tile) / step - 1e-9) + 1);
}

/**
 * Grille dans une orientation.
 *
 * @param box - Contenu à imprimer.
 * @param settings - Réglages.
 * @param landscape - Paysage.
 * @returns La grille.
 */
function gridFor(box: IBounds, settings: IPrintSettings, landscape: boolean): IPrintGrid {
  const { margin, overlap } = settings;
  const paper = landscape
    ? { width: settings.paper.height, height: settings.paper.width }
    : settings.paper;
  const tile = {
    width: paper.width - 2 * margin,
    height: paper.height - 2 * margin - PRINT_FOOTER_HEIGHT,
  };
  const step = { x: tile.width - overlap, y: tile.height - overlap };
  return {
    paper,
    orientation: landscape ? EPaperOrientation.LANDSCAPE : EPaperOrientation.PORTRAIT,
    columns: pagesAlong(box.maxX - box.minX, tile.width, step.x),
    rows: pagesAlong(box.maxY - box.minY, tile.height, step.y),
    tile,
    step,
  };
}

/**
 * Grille des pages d'un contenu : dans l'orientation demandée, ou en `AUTO` celle qui demande
 * le moins de pages (portrait à égalité).
 *
 * @param box - Contenu à imprimer (mm).
 * @param settings - Réglages.
 * @returns La grille.
 * @internal
 */
export function printGrid(box: IBounds, settings: IPrintSettings): IPrintGrid {
  if (settings.orientation !== EPaperOrientation.AUTO) {
    return gridFor(box, settings, settings.orientation === EPaperOrientation.LANDSCAPE);
  }
  const portrait = gridFor(box, settings, false);
  const landscape = gridFor(box, settings, true);
  const count = ({ columns, rows }: IPrintGrid) => columns * rows;
  return count(landscape) < count(portrait) ? landscape : portrait;
}

/**
 * Lettres d'une rangée : A à Z, puis AA, AB… (numérotation bijective en base 26, comme les
 * colonnes d'un tableur).
 *
 * @param row - Rangée (0 en haut).
 * @returns Les lettres.
 * @internal
 */
export function rowLetters(row: number): string {
  let letters = "";
  for (let rest = row + 1; rest > 0; rest = Math.floor((rest - 1) / 26)) {
    letters = String.fromCharCode(65 + ((rest - 1) % 26)) + letters;
  }
  return letters;
}
