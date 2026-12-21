import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { type ReactElement, useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { createPolylinePath } from "../../create";
import { SHAPE_UI_LOCALE_EN, ShapeUiLocaleProvider } from "../../mui-theme";
import { ELengthUnit } from "../../units";
import { vec2 } from "../../vector";
import { EEdgeFace, type EdgeProfile, EEdgeProfileKind } from "../../volume";
import { EdgeProfileEditor, type IEdgeProfileEditorProps } from "./edge-profile-editor";

const FLAT: EdgeProfile = { kind: EEdgeProfileKind.FLAT, width: 12, edgeThickness: 0.4 };

/**
 * Éditeur contrôlé par un état local, qui transmet chaque profil à l'espion.
 *
 * @param props - Profil initial, espion et props restantes.
 * @returns L'éditeur.
 */
function Controlled(
  props: Omit<IEdgeProfileEditorProps, "value" | "onChange"> & {
    readonly initial: EdgeProfile;
    readonly spy: (profile: EdgeProfile) => void;
  },
): ReactElement {
  const { initial, spy, ...rest } = props;
  const [value, setValue] = useState(initial);
  return (
    <EdgeProfileEditor
      {...rest}
      value={value}
      onChange={(profile) => {
        spy(profile);
        setValue(profile);
      }}
    />
  );
}

/**
 * Rend l'éditeur contrôlé, sans éditeur de formes autour.
 *
 * @param initial - Profil initial.
 * @param options - Props restantes.
 * @returns L'espion et l'utilisateur simulé.
 */
function setup(
  initial: EdgeProfile,
  options: Partial<Omit<IEdgeProfileEditorProps, "value" | "onChange">> = {},
) {
  const spy = vi.fn<(profile: EdgeProfile) => void>();
  const user = userEvent.setup();
  render(
    <Controlled initial={initial} spy={spy} thickness={4} faces={EEdgeFace.BOTH} {...options} />,
  );
  return { spy, user };
}

describe("EdgeProfileEditor", () => {
  it("affiche les cotes du profil et son aperçu, hors de tout éditeur", () => {
    setup(FLAT);
    expect(screen.getByRole("spinbutton", { name: "Largeur" })).toHaveValue("12");
    expect(screen.getByRole("spinbutton", { name: "Épaisseur au bord" })).toHaveValue("0,4");
    expect(
      screen.getByRole("img", { name: "Demi-coupe du profil : Plat, épaisseur au bord 0,4 mm" }),
    ).toBeInTheDocument();
  });

  it("propose des valeurs à l'échelle de l'épaisseur quand on change de nature", async () => {
    const { spy, user } = setup(FLAT);
    await user.click(screen.getByRole("combobox", { name: "Profil" }));
    expect(screen.queryByRole("option", { name: "Courbe libre" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "Chanfrein" }));
    expect(spy).toHaveBeenLastCalledWith({ kind: EEdgeProfileKind.BEVEL, width: 1, height: 1 });
    expect(screen.getByRole("spinbutton", { name: "Hauteur" })).toHaveValue("1");
  });

  it("modifie une cote, en millimètres depuis l'unité d'affichage", async () => {
    const { spy, user } = setup(FLAT, { unit: ELengthUnit.CENTIMETER });
    const width = screen.getByRole("spinbutton", { name: "Largeur" });
    expect(width).toHaveValue("1,2");
    await user.clear(width);
    await user.type(width, "2{Enter}");
    expect(spy).toHaveBeenLastCalledWith({ ...FLAT, width: 20 });
  });

  it("borne le bombé entre 0 et 1, sans unité", async () => {
    const convex: EdgeProfile = {
      kind: EEdgeProfileKind.CONVEX,
      width: 12,
      edgeThickness: 0.4,
      bulge: 0.5,
    };
    const { spy, user } = setup(convex, { unit: ELengthUnit.CENTIMETER });
    const bulge = screen.getByRole("spinbutton", { name: "Bombé (0 à 1)" });
    await user.clear(bulge);
    await user.type(bulge, "3{Enter}");
    expect(spy).toHaveBeenLastCalledWith({ ...convex, bulge: 1 });
  });

  it("active, règle et retire le micro-biseau", async () => {
    const { spy, user } = setup(FLAT);
    await user.click(screen.getByRole("switch", { name: "Micro-biseau" }));
    const bevel = spy.mock.lastCall?.[0];
    expect(bevel).toMatchObject({ microBevel: { width: 0.5 } });
    await user.clear(screen.getByRole("spinbutton", { name: "Largeur du micro-biseau" }));
    await user.type(
      screen.getByRole("spinbutton", { name: "Largeur du micro-biseau" }),
      "1{Enter}",
    );
    expect(spy.mock.lastCall?.[0]).toMatchObject({ microBevel: { width: 1 } });
    const angle = screen.getByRole("spinbutton", { name: "Angle du micro-biseau (°)" });
    expect(angle).toHaveValue("20");
    await user.clear(angle);
    await user.type(angle, "30{Enter}");
    const angled = spy.mock.lastCall?.[0];
    expect(angled?.kind === EEdgeProfileKind.FLAT && angled.microBevel?.angle).toBeCloseTo(
      Math.PI / 6,
      9,
    );
    await user.click(screen.getByRole("switch", { name: "Micro-biseau" }));
    expect(spy).toHaveBeenLastCalledWith(FLAT);
  });

  it("règle le micro-biseau dans l'unité d'affichage", async () => {
    const { spy, user } = setup(
      { ...FLAT, kind: EEdgeProfileKind.CONCAVE, radius: 24, microBevel: { width: 5, angle: 0.3 } },
      { unit: ELengthUnit.CENTIMETER },
    );
    const width = screen.getByRole("spinbutton", { name: "Largeur du micro-biseau" });
    expect(width).toHaveValue("0,5");
    await user.clear(width);
    await user.type(width, "1{Enter}");
    expect(spy.mock.lastCall?.[0]).toMatchObject({ microBevel: { width: 10 } });
  });

  it("garde une courbe libre en lecture, sans micro-biseau", () => {
    const curve = createPolylinePath([vec2(0, 1), vec2(1, 0)], { closed: false });
    setup({ kind: EEdgeProfileKind.CUSTOM, width: 6, depth: 1, curve });
    expect(screen.getByText("Courbe définie par l'application")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Profil" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("spinbutton", { name: "Profondeur" })).toHaveValue("1");
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("signale un profil incalculable et suit la locale", () => {
    render(
      <ShapeUiLocaleProvider locale={SHAPE_UI_LOCALE_EN}>
        <EdgeProfileEditor
          value={FLAT}
          onChange={vi.fn()}
          thickness={0}
          faces={EEdgeFace.TOP}
          disabled
        />
      </ShapeUiLocaleProvider>,
    );
    expect(screen.getByRole("img")).toHaveAccessibleName(/—$/);
    expect(screen.getAllByRole("spinbutton")[0]).toBeDisabled();
  });
});
