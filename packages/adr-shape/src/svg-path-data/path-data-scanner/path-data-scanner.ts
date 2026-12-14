import { EShapeErrorCode, ShapeError } from "../../errors";

/** Nombre SVG : `1`, `-.5`, `1.5e-3`… (`1.5.5` se lit `1.5` puis `.5`). */
const NUMBER = /[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/y;

/**
 * Curseur de lecture d'une liste de nombres SVG (données de tracé, `points`, `viewBox`,
 * arguments de transformation), séparés par des espaces et des virgules.
 *
 * @internal
 */
export class NumberScanner {
  /** Position courante. */
  index = 0;
  /** Texte lu. */
  readonly text: string;
  /** Nature du texte, pour les messages d'erreur. */
  readonly what: string;

  /**
   * Place le curseur au début du texte.
   *
   * @param text - Texte lu.
   * @param what - Nature du texte, pour les messages d'erreur.
   */
  constructor(text: string, what: string) {
    this.text = text;
    this.what = what;
  }

  /**
   * Lève l'erreur de lecture, avec la position.
   *
   * @param message - Cause.
   * @throws {@link ShapeError} `INVALID_SVG`, toujours.
   */
  fail(message: string): never {
    throw new ShapeError(
      EShapeErrorCode.INVALID_SVG,
      `${this.what} invalide (position ${String(this.index)}) : ${message}.`,
      { offset: this.index },
    );
  }

  /** Saute espaces et virgules. */
  skipSeparators(): void {
    while (/[\s,]/.test(this.text.charAt(this.index))) this.index += 1;
  }

  /**
   * Indique s'il reste du texte après les séparateurs.
   *
   * @returns `true` s'il reste du texte.
   */
  more(): boolean {
    this.skipSeparators();
    return this.index < this.text.length;
  }

  /**
   * Indique si un nombre commence après les séparateurs.
   *
   * @returns `true` si un nombre suit.
   */
  hasNumber(): boolean {
    this.skipSeparators();
    return /[\d+\-.]/.test(this.text.charAt(this.index));
  }

  /**
   * Lit un nombre fini.
   *
   * @returns Le nombre.
   * @throws {@link ShapeError} `INVALID_SVG` si aucun nombre fini ne commence ici.
   */
  number(): number {
    this.skipSeparators();
    NUMBER.lastIndex = this.index;
    const match = NUMBER.exec(this.text);
    const value = match ? Number(match[0]) : Number.NaN;
    if (!Number.isFinite(value)) this.fail("nombre attendu");
    this.index = NUMBER.lastIndex;
    return value;
  }

  /**
   * Lit un drapeau d'arc : un seul caractère `0` ou `1` (`a1 1 0 011 1` est valide).
   *
   * @returns Le drapeau.
   * @throws {@link ShapeError} `INVALID_SVG` si le caractère n'est ni `0` ni `1`.
   */
  flag(): boolean {
    this.skipSeparators();
    const char = this.text.charAt(this.index);
    if (char !== "0" && char !== "1") this.fail("drapeau 0 ou 1 attendu");
    this.index += 1;
    return char === "1";
  }
}
