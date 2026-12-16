import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EEdgeFace, type EdgeProfile, EEdgeProfileKind } from "../../volume";
import { edgeThicknessOf, ProfilePreview } from "./profile-preview";

const FLAT: EdgeProfile = { kind: EEdgeProfileKind.FLAT, width: 12, edgeThickness: 0.4 };

/**
 * Attribut `d` du tracé de l'aperçu rendu.
 *
 * @param faces - Faces touchées.
 * @param thickness - Épaisseur.
 * @returns Le tracé.
 */
function pathOf(faces: EEdgeFace, thickness = 4): string {
  const { unmount } = render(
    <ProfilePreview profile={FLAT} thickness={thickness} faces={faces} label="Aperçu" />,
  );
  const d = screen.getByRole("img", { name: "Aperçu" }).querySelector("path")?.getAttribute("d");
  unmount();
  if (!d) throw new Error("tracé attendu");
  return d;
}

/**
 * Ordonnées (repère écran) du dessus et du dessous au bord : premier et dernier point du tracé.
 *
 * @param d - Tracé.
 * @returns Les deux ordonnées.
 */
function edgeOf(d: string): number[] {
  const points = d.slice(1, -1).split("L");
  return [points[0], points.at(-1)].map((point) => Number(point?.split(",")[1]));
}

describe("ProfilePreview", () => {
  it("dessine la demi-coupe, amincie au bord sur les faces touchées", () => {
    expect(edgeOf(pathOf(EEdgeFace.BOTH))).toEqual([expect.closeTo(-0.2), expect.closeTo(0.2)]);
    expect(edgeOf(pathOf(EEdgeFace.TOP))).toEqual([expect.closeTo(1.6), expect.closeTo(2)]);
    expect(edgeOf(pathOf(EEdgeFace.BOTTOM))).toEqual([expect.closeTo(-2), expect.closeTo(-1.6)]);
  });

  it("dessine une plaque pleine si le profil est incalculable", () => {
    expect(pathOf(EEdgeFace.BOTH, 0)).toBe("M0,0L0,0L0,0L0,0Z");
  });
});

describe("edgeThicknessOf", () => {
  it("donne l'épaisseur restante au bord", () => {
    expect(edgeThicknessOf(FLAT, 4, EEdgeFace.BOTH)).toBeCloseTo(0.4, 9);
    expect(edgeThicknessOf(FLAT, 4, EEdgeFace.TOP)).toBeCloseTo(0.4, 9);
    expect(
      edgeThicknessOf({ kind: EEdgeProfileKind.ROUNDED, radius: 1 }, 4, EEdgeFace.TOP),
    ).toBeCloseTo(3, 9);
  });

  it("renvoie undefined pour une épaisseur nulle", () => {
    expect(edgeThicknessOf(FLAT, 0, EEdgeFace.BOTH)).toBeUndefined();
  });
});
