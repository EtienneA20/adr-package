import { EShapeErrorCode, ShapeError } from "../../errors";
import { NumberScanner } from "../../svg-path-data";
import {
  IDENTITY_MATRIX,
  multiplyMatrices,
  rotationMatrix,
  scalingMatrix,
  translationMatrix,
  type IMatrix2D,
} from "../../transform";
import { degreesToRadians } from "../../units";
import { vec2 } from "../../vector";

/** Une fonction de transformation : nom et arguments entre parenthèses. */
const FUNCTION = /[\s,]*([a-zA-Z]+)\s*\(([^()]*)\)[\s,]*/y;

/** Fonction de transformation : nombres d'arguments permis et matrice. */
interface ITransformFunction {
  readonly arities: readonly number[];
  readonly create: (args: readonly number[]) => IMatrix2D;
}

/**
 * Cisaillement le long d'un axe.
 *
 * @param degrees - Angle (degrés).
 * @param alongX - `skewX` (sinon `skewY`).
 * @returns La matrice.
 */
function skew(degrees: number, alongX: boolean): IMatrix2D {
  const tan = Math.tan(degreesToRadians(degrees));
  return { ...IDENTITY_MATRIX, b: alongX ? 0 : tan, c: alongX ? tan : 0 };
}

/** Fonctions reconnues (SVG 1.1, § 7.6). Les arguments absents ont déjà été refusés. */
const FUNCTIONS: ReadonlyMap<string, ITransformFunction> = new Map<string, ITransformFunction>([
  [
    "matrix",
    {
      arities: [6],
      create: ([a = 0, b = 0, c = 0, d = 0, e = 0, f = 0]) => ({ a, b, c, d, e, f }),
    },
  ],
  ["translate", { arities: [1, 2], create: ([x = 0, y = 0]) => translationMatrix(x, y) }],
  ["scale", { arities: [1, 2], create: ([x = 1, y = x]) => scalingMatrix(x, y) }],
  [
    "rotate",
    {
      arities: [1, 3],
      create: ([angle = 0, x = 0, y = 0]) => rotationMatrix(degreesToRadians(angle), vec2(x, y)),
    },
  ],
  ["skewX", { arities: [1], create: ([angle = 0]) => skew(angle, true) }],
  ["skewY", { arities: [1], create: ([angle = 0]) => skew(angle, false) }],
]);

/**
 * Lève l'erreur d'une transformation illisible.
 *
 * @param text - Attribut.
 * @param cause - Cause.
 * @throws {@link ShapeError} `INVALID_SVG`, toujours.
 */
function fail(text: string, cause: string): never {
  throw new ShapeError(
    EShapeErrorCode.INVALID_SVG,
    `Transformation invalide (« ${text} ») : ${cause}.`,
    { transform: text },
  );
}

/**
 * Lit les arguments d'une fonction.
 *
 * @param text - Arguments, sans les parenthèses.
 * @returns Les nombres.
 * @throws {@link ShapeError} `INVALID_SVG` pour un argument qui n'est pas un nombre.
 */
function readArguments(text: string): number[] {
  const scanner = new NumberScanner(text, "Transformation");
  const values: number[] = [];
  while (scanner.more()) values.push(scanner.number());
  return values;
}

/**
 * Lit l'attribut `transform` d'un élément : liste de `matrix`, `translate`, `scale`,
 * `rotate`, `skewX` et `skewY`, composées de gauche à droite (la dernière s'applique en
 * premier).
 *
 * @param text - Attribut, ou `undefined`.
 * @returns La matrice (l'identité sans attribut).
 * @throws {@link ShapeError} `INVALID_SVG` pour une fonction inconnue, un nombre
 * d'arguments faux ou un texte mal formé.
 * @internal
 */
export function parseTransform(text: string | undefined): IMatrix2D {
  let matrix = IDENTITY_MATRIX;
  let index = 0;
  while (text !== undefined && text.slice(index).trim() !== "") {
    FUNCTION.lastIndex = index;
    const match = FUNCTION.exec(text);
    if (!match) fail(text, "fonction attendue");
    index = FUNCTION.lastIndex;
    const [, name = "", args = ""] = match;
    const values = readArguments(args);
    const definition = FUNCTIONS.get(name);
    if (!definition?.arities.includes(values.length)) {
      fail(text, `« ${name} » inconnue ou appelée avec ${String(values.length)} argument(s)`);
    }
    matrix = multiplyMatrices(matrix, definition.create(values));
  }
  return matrix;
}
