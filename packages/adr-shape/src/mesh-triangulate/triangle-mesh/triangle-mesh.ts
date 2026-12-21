import { numberAt, valueOf } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { EdgeTable } from "../edge-table";

/** Nombre maximal de sommets par défaut. */
const MAX_VERTICES = 2 ** 26;

/** Double aire (mm²) en deçà de laquelle un triangle est dégénéré ou retourné. */
const MIN_AREA = 1e-9;

/**
 * Triangulation 2D modifiable en place : sommets, triangles orientés dans le sens
 * trigonométrique, arêtes orientées indexées par leur triangle, arêtes contraintes (pourtour,
 * lignes de pli) et pourtour chaîné. Supporte les deux opérations du raffinement de Delaunay :
 * bascule d'une arête intérieure et découpe d'une arête (intérieure ou du pourtour).
 *
 * Le triangle qui porte l'arête orientée a → b a le domaine à gauche de a → b ; l'arête
 * opposée b → a appartient au triangle voisin, ou n'existe pas sur le pourtour.
 *
 * @internal
 */
export class TriangleMesh {
  /** Nombre maximal de sommets. */
  private readonly maxVertices: number;
  /** Abscisses des sommets (mm). */
  readonly xs: number[] = [];
  /** Ordonnées des sommets (mm). */
  readonly ys: number[] = [];
  /** Sommets des triangles, trois par triangle. */
  readonly triangles: number[] = [];
  /** Triangle de chaque arête orientée. */
  private readonly owners = new EdgeTable();
  /** Arêtes contraintes (jamais basculées), rangées du plus petit sommet au plus grand. */
  private readonly constraints = new EdgeTable();
  /** Sommets des triangles ajoutés ou modifiés (voir `takeTouched`). */
  private readonly touched: number[] = [];
  /** Sommet suivant sur le pourtour, dans le sens des triangles. */
  private readonly boundaryNext = new Map<number, number>();

  /**
   * Crée une triangulation vide.
   *
   * @param maxVertices - Nombre maximal de sommets.
   */
  constructor(maxVertices = MAX_VERTICES) {
    this.maxVertices = maxVertices;
  }

  /**
   * Ajoute un sommet.
   *
   * @param x - Abscisse (mm).
   * @param y - Ordonnée (mm).
   * @returns L'index du sommet.
   * @throws {@link ShapeError} `INVALID_ARGUMENT` au-delà du nombre maximal de sommets.
   */
  addVertex(x: number, y: number): number {
    if (this.xs.length >= this.maxVertices) {
      throw new ShapeError(
        EShapeErrorCode.INVALID_ARGUMENT,
        `Maillage trop dense (plus de ${String(this.maxVertices)} sommets) : augmentez la tolérance ou la longueur des arêtes.`,
        { maxVertices: this.maxVertices },
      );
    }
    this.xs.push(x);
    this.ys.push(y);
    return this.xs.length - 1;
  }

  /**
   * Nombre de triangles.
   *
   * @returns Le nombre de triangles.
   */
  get triangleCount(): number {
    return this.triangles.length / 3;
  }

  /**
   * Sommets d'un triangle.
   *
   * @param triangle - Index du triangle.
   * @returns Ses trois sommets, dans le sens trigonométrique.
   */
  vertices(triangle: number): [number, number, number] {
    const offset = triangle * 3;
    return [
      numberAt(this.triangles, offset),
      numberAt(this.triangles, offset + 1),
      numberAt(this.triangles, offset + 2),
    ];
  }

  /**
   * Ajoute un triangle, orienté dans le sens trigonométrique.
   *
   * @param a - Premier sommet.
   * @param b - Deuxième sommet.
   * @param c - Troisième sommet.
   * @returns L'index du triangle.
   */
  addTriangle(a: number, b: number, c: number): number {
    const triangle = this.triangleCount;
    this.triangles.push(a, b, c);
    this.register(triangle);
    return triangle;
  }

  /**
   * Triangle qui porte l'arête orientée a → b.
   *
   * @param a - Origine.
   * @param b - Extrémité.
   * @returns L'index du triangle, ou `undefined`.
   */
  ownerOf(a: number, b: number): number | undefined {
    return this.owners.get(a, b);
  }

  /**
   * Triangle qui porte l'arête orientée a → b, qui doit exister.
   *
   * @param a - Origine.
   * @param b - Extrémité.
   * @returns L'index du triangle.
   * @throws {@link ShapeError} `INVALID_ARGUMENT` si aucun triangle ne la porte.
   */
  requireOwner(a: number, b: number): number {
    return this.owners.require(a, b);
  }

  /**
   * Un triangle qui a ce sommet pour coin.
   *
   * @param vertex - Sommet d'au moins un triangle.
   * @returns L'index du triangle.
   * @throws {@link ShapeError} `INVALID_ARGUMENT` si aucun triangle n'a ce sommet.
   */
  triangleAt(vertex: number): number {
    return this.owners.require(vertex, numberAt(this.owners.targets(vertex), 0));
  }

  /**
   * Vrai si l'arête existe, dans un sens ou dans l'autre.
   *
   * @param a - Une extrémité.
   * @param b - L'autre.
   * @returns `true` si un triangle porte l'arête.
   */
  hasEdge(a: number, b: number): boolean {
    return this.owners.has(a, b) || this.owners.has(b, a);
  }

  /**
   * Sommet d'un triangle opposé à son arête a → b.
   *
   * @param triangle - Index du triangle.
   * @param a - Origine de l'arête (son extrémité suit dans le triangle).
   * @returns Le troisième sommet.
   */
  apex(triangle: number, a: number): number {
    // a → b est une arête du triangle : b suit a, le sommet opposé vient après b.
    const offset = 3 * triangle;
    if (numberAt(this.triangles, offset) === a) return numberAt(this.triangles, offset + 2);
    if (numberAt(this.triangles, offset + 1) === a) return numberAt(this.triangles, offset);
    return numberAt(this.triangles, offset + 1);
  }

  /**
   * Contraint une arête : elle ne sera plus basculée.
   *
   * @param a - Une extrémité.
   * @param b - L'autre.
   */
  constrain(a: number, b: number): void {
    this.constraints.set(Math.min(a, b), Math.max(a, b), 1);
  }

  /**
   * Vrai si l'arête est contrainte.
   *
   * @param a - Une extrémité.
   * @param b - L'autre.
   * @returns `true` pour une arête du pourtour ou d'une ligne de pli.
   */
  isConstrained(a: number, b: number): boolean {
    return this.constraints.has(Math.min(a, b), Math.max(a, b));
  }

  /**
   * Repère le pourtour : chaque arête orientée sans arête opposée devient contrainte et
   * chaînée. À appeler une fois, après l'ajout des triangles initiaux.
   */
  markBoundary(): void {
    this.owners.forEach((a, b) => {
      if (!this.owners.has(b, a)) {
        this.constrain(a, b);
        this.boundaryNext.set(a, b);
      }
    });
  }

  /**
   * Sommet suivant sur le pourtour.
   *
   * @param vertex - Sommet du pourtour.
   * @returns Le suivant.
   * @throws {@link ShapeError} `INVALID_ARGUMENT` pour un sommet hors du pourtour.
   */
  nextOnBoundary(vertex: number): number {
    return valueOf(this.boundaryNext, vertex);
  }

  /**
   * Vrai si un sommet est sur le pourtour.
   *
   * @param vertex - Sommet.
   * @returns Le résultat.
   */
  isOnBoundary(vertex: number): boolean {
    return this.boundaryNext.has(vertex);
  }

  /**
   * Vrai si une arête contrainte part d'un sommet.
   *
   * @param vertex - Sommet.
   * @returns Le résultat.
   */
  hasConstraint(vertex: number): boolean {
    return this.owners.targets(vertex).some((target) => this.isConstrained(vertex, target));
  }

  /**
   * Déplace un sommet, sans changer les triangles (voir `isFanValid`).
   *
   * @param vertex - Sommet.
   * @param x - Nouvelle abscisse (mm).
   * @param y - Nouvelle ordonnée (mm).
   */
  moveVertex(vertex: number, x: number, y: number): void {
    this.xs[vertex] = x;
    this.ys[vertex] = y;
    this.touched.push(vertex);
  }

  /**
   * Vrai si tous les triangles autour d'un sommet gardent leur orientation (aire positive).
   *
   * @param vertex - Sommet.
   * @returns Le résultat.
   */
  isFanValid(vertex: number): boolean {
    const ax = numberAt(this.xs, vertex);
    const ay = numberAt(this.ys, vertex);
    return this.owners.targets(vertex).every((b) => {
      const c = this.apex(this.owners.require(vertex, b), vertex);
      const area =
        (numberAt(this.xs, b) - ax) * (numberAt(this.ys, c) - ay) -
        (numberAt(this.ys, b) - ay) * (numberAt(this.xs, c) - ax);
      return area > MIN_AREA;
    });
  }

  /**
   * Arêtes non orientées, chacune une fois.
   *
   * @returns Les paires de sommets.
   */
  edges(): [number, number][] {
    const edges: [number, number][] = [];
    this.owners.forEach((a, b) => {
      if (a < b || !this.owners.has(b, a)) edges.push([a, b]);
    });
    return edges;
  }

  /**
   * Arêtes non orientées qui partent de sommets donnés (arêtes de leurs triangles), chacune
   * une fois. Une arête du pourtour n'est rangée qu'à son origine : pour avoir toutes les
   * arêtes de triangles, donner tous leurs sommets (c'est le cas de `takeTouched`).
   *
   * @param vertices - Sommets.
   * @returns Les paires de sommets.
   */
  edgesAround(vertices: Iterable<number>): [number, number][] {
    const edges: [number, number][] = [];
    const seen = new EdgeTable();
    for (const vertex of vertices) {
      for (const target of this.owners.targets(vertex)) {
        const low = Math.min(vertex, target);
        const high = Math.max(vertex, target);
        if (seen.has(low, high)) continue;
        seen.set(low, high, 1);
        edges.push([vertex, target]);
      }
    }
    return edges;
  }

  /**
   * Sommets des triangles ajoutés ou modifiés depuis l'appel précédent, puis oubli de cette
   * liste : un raffinement ne réexamine ainsi que ce qui a changé.
   *
   * @returns Les sommets, chacun une fois.
   */
  takeTouched(): Set<number> {
    const touched = new Set(this.touched);
    this.touched.length = 0;
    return touched;
  }

  /**
   * Bascule l'arête intérieure a → b : les triangles (a, b, c) et (b, a, d) deviennent
   * (c, a, d) et (d, b, c).
   *
   * @param a - Origine.
   * @param b - Extrémité.
   */
  flip(a: number, b: number): void {
    const first = this.owners.require(a, b);
    const second = this.owners.require(b, a);
    const c = this.apex(first, a);
    const d = this.apex(second, b);
    this.replace(first, c, a, d);
    this.replace(second, d, b, c);
  }

  /**
   * Découpe un triangle en trois autour d'un sommet intérieur (déjà ajouté).
   *
   * @param triangle - Triangle qui contient le sommet.
   * @param vertex - Sommet inséré.
   * @returns Les trois côtés du triangle d'origine, à relégaliser.
   */
  splitTriangle(triangle: number, vertex: number): [number, number][] {
    const [a, b, c] = this.vertices(triangle);
    this.replace(triangle, a, b, vertex);
    this.addTriangle(b, c, vertex);
    this.addTriangle(c, a, vertex);
    return [
      [a, b],
      [b, c],
      [c, a],
    ];
  }

  /**
   * Découpe l'arête a – b au sommet `middle` (déjà ajouté, sur l'arête) : deux triangles en
   * deviennent quatre (un en devient deux sur le pourtour). Une contrainte et le chaînage du
   * pourtour sont reportés sur les deux moitiés.
   *
   * @param a - Une extrémité.
   * @param b - L'autre.
   * @param middle - Sommet inséré.
   * @returns Les arêtes opposées au sommet inséré, à relégaliser.
   */
  split(a: number, b: number, middle: number): [number, number][] {
    const outer: [number, number][] = [];
    for (const [from, to] of [
      [a, b],
      [b, a],
    ] as const) {
      const triangle = this.ownerOf(from, to);
      if (triangle === undefined) continue;
      const apex = this.apex(triangle, from);
      this.replace(triangle, from, middle, apex);
      this.addTriangle(middle, to, apex);
      outer.push([apex, from], [to, apex]);
    }
    this.carryConstraint(a, b, middle);
    return outer;
  }

  /**
   * Reporte la contrainte et le chaînage du pourtour d'une arête découpée sur ses moitiés.
   *
   * @param a - Une extrémité.
   * @param b - L'autre.
   * @param middle - Sommet inséré.
   */
  private carryConstraint(a: number, b: number, middle: number): void {
    if (!this.constraints.delete(Math.min(a, b), Math.max(a, b))) return;
    this.constrain(a, middle);
    this.constrain(middle, b);
    const [from, to] = this.boundaryNext.get(a) === b ? [a, b] : [b, a];
    if (this.boundaryNext.get(from) === to) {
      this.boundaryNext.set(from, middle);
      this.boundaryNext.set(middle, to);
    }
  }

  /**
   * Remplace les sommets d'un triangle et met à jour l'index des arêtes.
   *
   * @param triangle - Index du triangle.
   * @param a - Premier sommet.
   * @param b - Deuxième sommet.
   * @param c - Troisième sommet.
   */
  private replace(triangle: number, a: number, b: number, c: number): void {
    const offset = 3 * triangle;
    const p = numberAt(this.triangles, offset);
    const q = numberAt(this.triangles, offset + 1);
    const r = numberAt(this.triangles, offset + 2);
    this.release(p, q, triangle);
    this.release(q, r, triangle);
    this.release(r, p, triangle);
    this.triangles[offset] = a;
    this.triangles[offset + 1] = b;
    this.triangles[offset + 2] = c;
    this.register(triangle);
  }

  /**
   * Retire l'arête orientée de l'index si elle appartient encore au triangle.
   *
   * @param from - Origine.
   * @param to - Extrémité.
   * @param triangle - Triangle.
   */
  private release(from: number, to: number, triangle: number): void {
    if (this.owners.get(from, to) === triangle) this.owners.delete(from, to);
  }

  /**
   * Indexe les trois arêtes orientées d'un triangle.
   *
   * @param triangle - Index du triangle.
   */
  private register(triangle: number): void {
    const offset = 3 * triangle;
    const a = numberAt(this.triangles, offset);
    const b = numberAt(this.triangles, offset + 1);
    const c = numberAt(this.triangles, offset + 2);
    this.owners.set(a, b, triangle);
    this.owners.set(b, c, triangle);
    this.owners.set(c, a, triangle);
    this.touched.push(a, b, c);
  }
}
