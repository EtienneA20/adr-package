import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import { EViewPreset } from "../../view-options";
import { ViewCube } from "./view-cube";

/**
 * Faces que le clavier atteint : celles tournées vers l'utilisateur.
 *
 * @returns Les noms des faces.
 */
function reachable(): (string | null)[] {
  return screen
    .getAllByRole("button")
    .filter((face) => face.tabIndex === 0)
    .map((face) => face.textContent);
}

describe("ViewCube", () => {
  it("tourne avec la caméra ; seules les faces visibles s'atteignent au clavier", () => {
    const onViewChange = vi.fn();
    const { rerender } = renderInEditor(
      <ViewCube
        orientation={{ azimuth: 45, elevation: 30 }}
        onViewChange={onViewChange}
        size={60}
        sx={{ m: 1 }}
      />,
    );
    const cube = screen.getByRole("group", { name: "Cube de vue" });
    expect(cube).toHaveStyle({ width: "90px", margin: "8px" });
    expect(cube.firstElementChild).toHaveStyle({
      transform: "rotateX(-30deg) rotateY(-45deg)",
    });
    expect(reachable()).toEqual(["Face", "Droite", "Dessus"]);
    rerender(
      <ViewCube orientation={{ azimuth: -135, elevation: -30 }} onViewChange={onViewChange} />,
    );
    expect(reachable()).toEqual(["Arrière", "Gauche", "Dessous"]);
  });

  it("donne la vue de la face cliquée et met en avant celle qui est montrée", async () => {
    const onViewChange = vi.fn();
    const { user } = renderInEditor(
      <ViewCube
        orientation={{ azimuth: 0, elevation: 0 }}
        view={EViewPreset.FRONT}
        onViewChange={onViewChange}
      />,
    );
    expect(screen.getByRole("button", { name: "Face" })).toHaveAttribute("aria-pressed", "true");
    for (const name of ["Dessus", "Gauche", "Dessous", "Arrière", "Droite"])
      await user.click(screen.getByRole("button", { name }));
    expect(onViewChange.mock.calls.flat()).toEqual([
      EViewPreset.TOP,
      EViewPreset.LEFT,
      EViewPreset.BOTTOM,
      EViewPreset.BACK,
      EViewPreset.SIDE,
    ]);
  });
});
