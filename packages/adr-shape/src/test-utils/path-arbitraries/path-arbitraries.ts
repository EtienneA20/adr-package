import * as fc from "fast-check";

import { EAnchorKind, type IAnchor, type IPath } from "../../path";

/**
 * Générateur d'identifiants déterministe (`a0`, `a1`…).
 *
 * @param prefix - Préfixe des identifiants.
 * @returns Une fonction qui renvoie un nouvel identifiant à chaque appel.
 * @internal
 */
export function sequentialIds(prefix = "a"): () => string {
  let next = 0;
  return () => `${prefix}${String(next++)}`;
}

/**
 * Tracé fermé en étoile autour d'un centre, parcouru dans le sens trigonométrique, donc
 * simple (sans auto-intersection) : angles strictement croissants, rayons de 20 à 100 mm.
 * Avec `curved`, chaque ancre reçoit de petites poignées tangentes (au plus 10 % de la
 * distance aux voisines), qui gardent le tracé simple.
 *
 * @param options - `curved` (ajouter des poignées) et `minAnchors` (nombre minimal
 *   d'ancres, défaut 3).
 * @returns Un générateur de tracés.
 * @internal
 */
export function starPathArbitrary(
  options: { curved?: boolean; minAnchors?: number } = {},
): fc.Arbitrary<IPath> {
  const radius = fc.double({ min: 20, max: 100, noNaN: true });
  const center = fc.record({
    x: fc.double({ min: -500, max: 500, noNaN: true }),
    y: fc.double({ min: -500, max: 500, noNaN: true }),
  });
  return fc
    .tuple(center, fc.array(radius, { minLength: options.minAnchors ?? 3, maxLength: 16 }))
    .map(([c, radii]) => {
      const step = (2 * Math.PI) / radii.length;
      const anchors: IAnchor[] = radii.map((r, index) => {
        const angle = step * index;
        const handle = options.curved ? 0.1 * Math.min(r, 20) * step : 0;
        const tangent = { x: -Math.sin(angle) * handle, y: Math.cos(angle) * handle };
        return {
          id: `a${String(index)}`,
          position: { x: c.x + r * Math.cos(angle), y: c.y + r * Math.sin(angle) },
          handleIn: { x: -tangent.x, y: -tangent.y },
          handleOut: tangent,
          kind: options.curved ? EAnchorKind.SYMMETRIC : EAnchorKind.SHARP,
        };
      });
      return { anchors, closed: true };
    });
}
