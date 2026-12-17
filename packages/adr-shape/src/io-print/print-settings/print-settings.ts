import { assertArgument, assertPositive } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPaperDimensions } from "../paper-dimensions";
import { EPaperOrientation } from "../paper-orientation";
import { EPaperSize } from "../paper-size";
import type { IPrintTemplateOptions } from "../print-template-options";
import type { IPrintTemplateTexts } from "../print-template-texts";

/**
 * Taille des textes imprimés (mm) : hauteur courante en dessin technique.
 *
 * @internal
 */
export const PRINT_FONT_SIZE = 3.5;

/**
 * Hauteur de la bande du bas de chaque page, réservée à son libellé (mm).
 *
 * @internal
 */
export const PRINT_FOOTER_HEIGHT = 2 * PRINT_FONT_SIZE;

/** Dimensions des formats normalisés, en portrait (mm). */
const PAPER_SIZES: Readonly<Record<EPaperSize, IPaperDimensions>> = {
  [EPaperSize.A4]: { width: 210, height: 297 },
  [EPaperSize.A3]: { width: 297, height: 420 },
  [EPaperSize.LETTER]: { width: 215.9, height: 279.4 },
  [EPaperSize.LEGAL]: { width: 215.9, height: 355.6 },
};

/** Textes français par défaut. */
const DEFAULT_TEXTS: IPrintTemplateTexts = {
  calibration: "Ce carré doit mesurer {size} mm. Imprimez à 100 %, sans ajustement à la page.",
  page: "Page {label} ({index} / {count})",
  assembly: "Assemblez les pages en superposant les repères.",
};

/**
 * Réglages d'un gabarit : options validées et complétées, papier en portrait.
 *
 * @internal
 */
export interface IPrintSettings {
  readonly paper: IPaperDimensions;
  readonly orientation: EPaperOrientation;
  readonly margin: number;
  readonly overlap: number;
  readonly calibrationSize: number;
  readonly dimensions: boolean;
  readonly title: string | undefined;
  readonly texts: IPrintTemplateTexts;
}

/**
 * Papier en portrait (côté court en largeur).
 *
 * @param paper - Format normalisé ou dimensions.
 * @returns Les dimensions.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour un format inconnu ou des dimensions qui
 * ne sont pas strictement positives.
 */
function paperOf(paper: EPaperSize | IPaperDimensions): IPaperDimensions {
  if (typeof paper === "string") {
    const sizes: readonly string[] = Object.values(EPaperSize);
    assertArgument(sizes.includes(paper), "paper", paper, `un format (${sizes.join(", ")})`);
    return PAPER_SIZES[paper];
  }
  assertPositive(paper.width, "paper.width");
  assertPositive(paper.height, "paper.height");
  return {
    width: Math.min(paper.width, paper.height),
    height: Math.max(paper.width, paper.height),
  };
}

/**
 * Vérifie une longueur positive ou nulle.
 *
 * @param value - Valeur.
 * @param name - Nom de l'option.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si elle est négative ou n'est pas finie.
 */
function assertNonNegative(value: number, name: string): void {
  assertArgument(Number.isFinite(value) && value >= 0, name, value, "un nombre positif ou nul");
}

/**
 * Valide les options d'un gabarit et complète les valeurs par défaut.
 *
 * La plus petite zone utile, toutes orientations confondues, est le côté court du papier moins
 * les marges et la bande du libellé : le recouvrement doit y être inférieur et le carré de
 * calibration y tenir, pour que la mise en page fonctionne dans les deux orientations.
 *
 * @param options - Options.
 * @returns Les réglages.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour un format, une orientation, une marge, un
 * recouvrement ou un carré invalides, ou un papier trop petit pour eux.
 * @internal
 */
export function printSettings(options: IPrintTemplateOptions): IPrintSettings {
  const {
    margin = 10,
    overlap = 10,
    calibrationSize = 50,
    orientation = EPaperOrientation.AUTO,
  } = options;
  const paper = paperOf(options.paper ?? EPaperSize.A4);
  const orientations: readonly string[] = Object.values(EPaperOrientation);
  assertArgument(
    orientations.includes(orientation),
    "orientation",
    orientation,
    `une orientation (${orientations.join(", ")})`,
  );
  assertNonNegative(margin, "margin");
  assertNonNegative(overlap, "overlap");
  assertPositive(calibrationSize, "calibrationSize");
  const usable = paper.width - 2 * margin - PRINT_FOOTER_HEIGHT;
  if (!(overlap < usable && calibrationSize <= usable)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Papier trop petit : ${String(usable)} mm utiles, pour un recouvrement de ${String(overlap)} mm et un carré de ${String(calibrationSize)} mm.`,
      { name: "paper", usable, overlap, calibrationSize },
    );
  }
  return {
    paper,
    orientation,
    margin,
    overlap,
    calibrationSize,
    dimensions: options.dimensions ?? true,
    title: options.title,
    texts: { ...DEFAULT_TEXTS, ...options.texts },
  };
}

/**
 * Remplace les jetons `{nom}` d'un texte imprimé.
 *
 * @param text - Texte.
 * @param values - Valeurs des jetons.
 * @returns Le texte complété (un jeton inconnu reste tel quel).
 * @internal
 */
export function fillPrintText(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(/\{(\w+)\}/g, (token, name: string) => values[name] ?? token);
}
