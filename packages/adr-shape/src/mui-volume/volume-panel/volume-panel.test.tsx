import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import type { IShapeDocument } from "../../document";
import { renderInEditor } from "../../mui-test-utils";
import { createShapeEditorStore, type IShapeEditorStore } from "../../react";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { createExtrusion, ESectionInterpolation, EVolumeKind, type PartVolume } from "../../volume";
import { VolumePanel } from "./volume-panel";

/**
 * Rend le panneau avec la pièce « a » sélectionnée.
 *
 * @param document - Document (`twoPartDocument()` par défaut).
 * @returns Le rendu.
 */
function setup(document: IShapeDocument = twoPartDocument()) {
  const store = createShapeEditorStore(document);
  store.setSelection([{ kind: ESelectionKind.PART, partId: "a" }]);
  return renderInEditor(<VolumePanel />, { store });
}

/**
 * Volume courant de la pièce « a ».
 *
 * @param store - Store de l'éditeur.
 * @returns Le volume.
 */
function volumeOf(store: IShapeEditorStore): PartVolume | undefined {
  return store.getState().editor.document.parts.find(({ id }) => id === "a")?.volume;
}

/**
 * Remplace la valeur d'un champ texte (collée : les crochets restent littéraux) et valide.
 *
 * @param view - Rendu.
 * @param name - Nom du champ.
 * @param text - Texte saisi.
 */
async function typeInto(view: ReturnType<typeof setup>, name: string, text: string): Promise<void> {
  const field = screen.getByRole("textbox", { name });
  await view.user.clear(field);
  await view.user.paste(text);
  await view.user.keyboard("{Enter}");
}

/**
 * Choisit une option dans une liste déroulante.
 *
 * @param view - Rendu.
 * @param combobox - Nom de la liste.
 * @param option - Nom de l'option.
 */
async function choose(
  view: ReturnType<typeof setup>,
  combobox: string,
  option: string,
): Promise<void> {
  await view.user.click(screen.getByRole("combobox", { name: combobox }));
  await view.user.click(screen.getByRole("option", { name: option }));
}

describe("VolumePanel", () => {
  it("invite à sélectionner une pièce", () => {
    renderInEditor(<VolumePanel />, { document: twoPartDocument() });
    expect(screen.getByRole("region", { name: "Volume" })).toHaveTextContent(
      "Sélectionnez une pièce pour régler son volume.",
    );
  });

  it("donne une plaque à la pièce et règle son épaisseur et son décalage", async () => {
    const view = setup();
    await choose(view, "Volume de la pièce", "Plaque");
    expect(volumeOf(view.store)).toEqual(createExtrusion(3));
    await typeInto(view, "Épaisseur", "5");
    await typeInto(view, "Décalage en hauteur", "-1");
    expect(volumeOf(view.store)).toEqual(createExtrusion(5, [], -1));
    await choose(view, "Volume de la pièce", "Aucun (volume par défaut)");
    expect(volumeOf(view.store)).toBeUndefined();
  });

  it("ajoute, règle et supprime un profil de bord", async () => {
    const view = setup({
      ...twoPartDocument(),
    });
    view.store.execute({
      type: EShapeCommandType.SET_PART_VOLUME,
      partId: "a",
      volume: createExtrusion(4),
    });
    await view.user.click(await screen.findByRole("button", { name: "Ajouter un profil de bord" }));
    const row = screen.getByRole("group", { name: "Profil 1" });
    expect(within(row).getByRole("combobox", { name: "Plages de bord" })).toHaveTextContent(
      "Tout le contour",
    );
    await choose(view, "Faces", "Dessus");
    await choose(view, "Plages de bord", "bord");
    await view.user.keyboard("{Escape}");
    await choose(view, "Profil", "Plat");
    expect(volumeOf(view.store)).toEqual(
      createExtrusion(4, [
        {
          id: "edge-1",
          faces: "top",
          edgeRanges: ["bord"],
          profile: { kind: "flat", width: 12, edgeThickness: 0.4 },
        },
      ]),
    );
    await choose(view, "Plages de bord", "bord");
    await view.user.keyboard("{Escape}");
    const edges = volumeOf(view.store);
    expect(edges?.kind === EVolumeKind.EXTRUSION && edges.edges[0]?.edgeRanges).toBeUndefined();
    await view.user.click(screen.getByRole("button", { name: "Supprimer le profil 1" }));
    expect(volumeOf(view.store)).toEqual(createExtrusion(4));
  });

  it("garde chaque profil quand un autre change", async () => {
    const view = setup();
    await choose(view, "Volume de la pièce", "Plaque");
    await view.user.click(screen.getByRole("button", { name: "Ajouter un profil de bord" }));
    await view.user.click(screen.getByRole("button", { name: "Ajouter un profil de bord" }));
    const second = screen.getByRole("group", { name: "Profil 2" });
    await view.user.click(within(second).getByRole("combobox", { name: "Faces" }));
    await view.user.click(screen.getByRole("option", { name: "Dessous" }));
    await view.user.click(screen.getByRole("button", { name: "Supprimer le profil 1" }));
    const volume = volumeOf(view.store);
    expect(volume?.kind === EVolumeKind.EXTRUSION && volume.edges).toEqual([
      expect.objectContaining({ id: "edge-2", faces: "bottom" }),
    ]);
  });

  it("donne un loft à la pièce et règle son axe, son interpolation et son décalage", async () => {
    const view = setup();
    await choose(view, "Volume de la pièce", "Loft");
    const loft = volumeOf(view.store);
    expect(loft?.kind).toBe(EVolumeKind.LOFT);
    await typeInto(view, "Début de l'axe, x", "1");
    await typeInto(view, "Fin de l'axe, y", "6");
    await choose(view, "Interpolation", "Linéaire");
    await typeInto(view, "Décalage en hauteur", "2");
    expect(volumeOf(view.store)).toMatchObject({
      axis: { from: vec2(1, 5), to: vec2(9.5, 6) },
      interpolation: ESectionInterpolation.LINEAR,
      offset: 2,
    });
  });

  it("relit les sections saisies et annonce une saisie refusée", async () => {
    const view = setup();
    await choose(view, "Volume de la pièce", "Loft");
    const sections =
      '[{"position":0,"points":[[0,0],[1,0],[0,1]]},{"position":1,"points":[[0,0],[2,0],[0,2]]}]';
    await typeInto(view, "Sections (JSON)", sections);
    expect(screen.getByRole("textbox", { name: "Sections (JSON)" })).toHaveValue(sections);
    await typeInto(view, "Sections (JSON)", "[1]");
    expect(view.store.getState().announcement).toMatch(/Sections invalides/);
    await typeInto(view, "Début de l'axe, x", "9.5");
    await typeInto(view, "Début de l'axe, y", "5");
    expect(view.store.getState().announcement).toMatch(/^Impossible : /);
    expect(screen.getByRole("textbox", { name: "Sections (JSON)" })).toHaveValue(sections);
  });

  it("met les champs d'une pièce verrouillée en lecture seule", () => {
    const document = twoPartDocument();
    const [a, b] = document.parts;
    if (!a || !b) throw new Error("pièces attendues");
    const locked = {
      ...document,
      parts: [{ ...a, locked: true, volume: createExtrusion(3) }, b],
    };
    setup(locked);
    expect(screen.getByRole("textbox", { name: "Épaisseur" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Ajouter un profil de bord" })).toBeDisabled();
  });
});
