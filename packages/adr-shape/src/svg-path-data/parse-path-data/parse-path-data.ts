import { vec2, vec2Add, vec2Lerp, vec2Sub, type IVec2 } from "../../vector";
import { NumberScanner } from "../path-data-scanner";
import type { SvgPathSegment } from "../svg-path-segment";

/** État de la lecture : point courant, début du sous-tracé, contrôles à refléter. */
interface IPathState {
  readonly segments: SvgPathSegment[];
  current: IVec2;
  start: IVec2;
  /** Un `Z` a fermé le sous-tracé : la prochaine commande de tracé repart de `start`. */
  closed: boolean;
  /** Second contrôle de la dernière commande s'il s'agit d'une cubique (`C`, `S`). */
  cubic?: IVec2 | undefined;
  /** Contrôle de la dernière commande s'il s'agit d'une quadratique (`Q`, `T`). */
  quad?: IVec2 | undefined;
}

/** Contrôles de la commande précédente, que `S` et `T` reflètent. */
interface IPreviousControls {
  readonly cubic?: IVec2 | undefined;
  readonly quad?: IVec2 | undefined;
}

/** Lecture d'une commande : arguments lus sur le curseur, segments ajoutés à l'état. */
type CommandReader = (
  scanner: NumberScanner,
  state: IPathState,
  relative: boolean,
  previous: IPreviousControls,
) => void;

/**
 * Lit un point, relatif au point courant si besoin.
 *
 * @param scanner - Curseur.
 * @param state - État.
 * @param relative - Commande en minuscule.
 * @returns Le point absolu.
 */
function readPoint(scanner: NumberScanner, state: IPathState, relative: boolean): IVec2 {
  const point = vec2(scanner.number(), scanner.number());
  return relative ? vec2Add(state.current, point) : point;
}

/**
 * Reflète un contrôle autour du point courant (ou le point courant lui-même s'il n'y en a
 * pas), comme le demandent `S` et `T`.
 *
 * @param state - État.
 * @param control - Contrôle précédent.
 * @returns Le contrôle reflété.
 */
function reflect(state: IPathState, control: IVec2 | undefined): IVec2 {
  return control ? vec2Sub(vec2Add(state.current, state.current), control) : state.current;
}

/**
 * Ajoute un segment de tracé et avance le point courant ; après un `Z`, rouvre d'abord un
 * sous-tracé au point de départ.
 *
 * @param state - État.
 * @param segment - Segment.
 */
function draw(state: IPathState, segment: Exclude<SvgPathSegment, { kind: "close" }>): void {
  if (state.closed && segment.kind !== "move") {
    state.segments.push({ kind: "move", to: state.start });
  }
  state.closed = false;
  state.segments.push(segment);
  state.current = segment.to;
}

/**
 * Ajoute une cubique.
 *
 * @param state - État.
 * @param c1 - Premier contrôle.
 * @param c2 - Second contrôle.
 * @param to - Arrivée.
 */
function cubicTo(state: IPathState, c1: IVec2, c2: IVec2, to: IVec2): void {
  draw(state, { kind: "cubic", c1, c2, to });
  state.cubic = c2;
}

/**
 * Ajoute une quadratique, élevée en cubique (exacte : contrôles aux deux tiers).
 *
 * @param state - État.
 * @param control - Contrôle.
 * @param to - Arrivée.
 */
function quadTo(state: IPathState, control: IVec2, to: IVec2): void {
  const from = state.current;
  draw(state, {
    kind: "cubic",
    c1: vec2Lerp(from, control, 2 / 3),
    c2: vec2Lerp(to, control, 2 / 3),
    to,
  });
  state.quad = control;
}

/**
 * Lit les arguments d'un arc. Un arc vers le point courant est omis et un rayon nul le
 * change en droite, comme le prévoit la spécification (SVG 1.1, F.6.2).
 *
 * @param scanner - Curseur.
 * @param state - État.
 * @param relative - Commande en minuscule.
 */
function arcTo(scanner: NumberScanner, state: IPathState, relative: boolean): void {
  const rx = Math.abs(scanner.number());
  const ry = Math.abs(scanner.number());
  const rotation = (scanner.number() * Math.PI) / 180;
  const largeArc = scanner.flag();
  const sweep = scanner.flag();
  const to = readPoint(scanner, state, relative);
  if (to.x === state.current.x && to.y === state.current.y) return;
  if (rx === 0 || ry === 0) draw(state, { kind: "line", to });
  else draw(state, { kind: "arc", rx, ry, rotation, largeArc, sweep, to });
}

/** Lecture de chaque commande, par lettre majuscule. */
const READERS: Readonly<Record<string, CommandReader>> = {
  M: (scanner, state, relative) => {
    const to = readPoint(scanner, state, relative);
    draw(state, { kind: "move", to });
    state.start = to;
  },
  L: (scanner, state, relative) => {
    draw(state, { kind: "line", to: readPoint(scanner, state, relative) });
  },
  H: (scanner, state, relative) => {
    const x = scanner.number() + (relative ? state.current.x : 0);
    draw(state, { kind: "line", to: vec2(x, state.current.y) });
  },
  V: (scanner, state, relative) => {
    const y = scanner.number() + (relative ? state.current.y : 0);
    draw(state, { kind: "line", to: vec2(state.current.x, y) });
  },
  C: (scanner, state, relative) => {
    const c1 = readPoint(scanner, state, relative);
    const c2 = readPoint(scanner, state, relative);
    cubicTo(state, c1, c2, readPoint(scanner, state, relative));
  },
  S: (scanner, state, relative, previous) => {
    const c1 = reflect(state, previous.cubic);
    const c2 = readPoint(scanner, state, relative);
    cubicTo(state, c1, c2, readPoint(scanner, state, relative));
  },
  Q: (scanner, state, relative) => {
    const control = readPoint(scanner, state, relative);
    quadTo(state, control, readPoint(scanner, state, relative));
  },
  T: (scanner, state, relative, previous) => {
    quadTo(state, reflect(state, previous.quad), readPoint(scanner, state, relative));
  },
  A: arcTo,
  Z: (_scanner, state) => {
    if (!state.closed) state.segments.push({ kind: "close" });
    state.closed = true;
    state.current = state.start;
  },
};

/**
 * Lit les données d'un tracé SVG (attribut `d`) : toutes les commandes, absolues et
 * relatives, avec répétition implicite des arguments (après `M`, les paires suivantes sont
 * des `L`).
 *
 * @param data - Données du tracé.
 * @returns Les segments normalisés (vide pour des données vides).
 * @throws {@link ShapeError} `INVALID_SVG` pour des données mal formées (commande inconnue,
 * argument manquant, tracé qui ne commence pas par `M`).
 * @internal
 */
export function parsePathData(data: string): SvgPathSegment[] {
  const scanner: NumberScanner = new NumberScanner(data, "Données de tracé");
  const origin = vec2(0, 0);
  const state: IPathState = { segments: [], current: origin, start: origin, closed: false };
  let letter = "";
  while (scanner.more()) {
    const char = scanner.text.charAt(scanner.index);
    if (/[a-zA-Z]/.test(char)) {
      letter = char;
      scanner.index += 1;
    } else if (letter === "" || letter.toUpperCase() === "Z") scanner.fail("commande attendue");
    const command = letter.toUpperCase();
    const reader = READERS[command];
    if (!reader) scanner.fail(`commande « ${letter} » inconnue`);
    if (state.segments.length === 0 && command !== "M") scanner.fail("« M » attendu au début");
    const previous: IPreviousControls = { cubic: state.cubic, quad: state.quad };
    state.cubic = undefined;
    state.quad = undefined;
    reader(scanner, state, letter !== command, previous);
    if (command === "M") letter = letter === "M" ? "L" : "l";
  }
  return state.segments;
}
