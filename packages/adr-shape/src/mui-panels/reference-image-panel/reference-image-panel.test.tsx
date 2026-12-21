import { act, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createDocument } from "../../document";
import { renderInEditor } from "../../mui-test-utils";
import { EEditorTool, type IShapeEditorStore } from "../../react";
import { createReferenceImage } from "../../reference";
import { vec2 } from "../../vector";
import { ReferenceImagePanel } from "./reference-image-panel";

/** Image lue par les tests, sans fichier réel. */
const IMAGE = { source: "data:image/png;base64,AAAA", width: 200, height: 100 };

/**
 * Document avec un calque « plan.png » de 200 × 100 px (1 px = 1 mm).
 *
 * @returns Le document.
 */
function withReference() {
  return createDocument({
    references: [createReferenceImage(IMAGE.source, IMAGE, { id: "r", name: "plan.png" })],
  });
}

/**
 * Calque `r` dans l'état courant.
 *
 * @param store - Store de l'éditeur.
 * @returns Le calque.
 */
function reference(store: IShapeEditorStore) {
  return store.getState().editor.document.references[0];
}

describe("ReferenceImagePanel", () => {
  it("ajoute une image choisie dans un fichier", async () => {
    const readImage = vi.fn(() => Promise.resolve(IMAGE));
    const { store, user } = renderInEditor(<ReferenceImagePanel readImage={readImage} />, {
      document: createDocument(),
    });
    expect(screen.getByRole("region", { name: "Calques de référence" })).toHaveTextContent(
      "Aucun calque.",
    );
    const file = new File(["png"], "photo.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Ajouter une image", { selector: "input" }), file);
    expect(readImage).toHaveBeenCalledWith(file);
    expect(reference(store)).toMatchObject({ name: "photo.png", width: 200, height: 100 });
  });

  it("annonce une image illisible", async () => {
    const readImage = vi.fn(() => Promise.reject(new Error("pas une image")));
    const { store, user } = renderInEditor(<ReferenceImagePanel readImage={readImage} />);
    await user.click(screen.getByRole("button", { name: "Ajouter une image" }));
    await user.upload(
      screen.getByLabelText("Ajouter une image", { selector: "input" }),
      new File(["?"], "x.png", { type: "image/png" }),
    );
    expect(store.getState().announcement).toBe("Impossible : pas une image");
    expect(store.getState().editor.document.references).toHaveLength(0);
  });

  it("masque, verrouille, règle l'opacité et supprime un calque", async () => {
    const { store, user } = renderInEditor(<ReferenceImagePanel />, { document: withReference() });
    await user.click(screen.getByRole("button", { name: "Masquer plan.png" }));
    expect(reference(store)?.visible).toBe(false);
    await user.click(screen.getByRole("button", { name: "Afficher plan.png" }));
    await user.click(screen.getByRole("button", { name: "Verrouiller plan.png" }));
    expect(reference(store)?.locked).toBe(true);
    await user.click(screen.getByRole("button", { name: "Déverrouiller plan.png" }));
    const slider = screen.getByRole("slider", { name: "Opacité de plan.png" });
    act(() => {
      slider.focus();
    });
    await user.keyboard("{ArrowLeft}");
    expect(reference(store)?.opacity).toBeLessThan(1);
    await user.click(screen.getByRole("button", { name: "Supprimer plan.png" }));
    expect(store.getState().editor.document.references).toEqual([]);
  });

  it("calibre un calque : outil, distance réelle, application ou abandon", async () => {
    const { store, user } = renderInEditor(<ReferenceImagePanel />, { document: withReference() });
    await user.click(screen.getByRole("button", { name: "Calibrer plan.png" }));
    expect(store.getState().tool).toBe(EEditorTool.CALIBRATE);
    act(() => {
      store.requestCalibration({ referenceId: "r", a: vec2(0, 0), b: vec2(50, 0) });
    });
    const distance = screen.getByRole("spinbutton", { name: "Distance entre les deux points" });
    expect(distance).toHaveValue("50");
    await user.clear(distance);
    await user.type(distance, "100{Enter}");
    await user.click(screen.getByRole("button", { name: "Appliquer" }));
    expect(reference(store)?.scale).toBeCloseTo(2, 9);
    expect(store.getState().calibration).toBeUndefined();
    act(() => {
      store.requestCalibration({ referenceId: "r", a: vec2(0, 0), b: vec2(10, 0) });
    });
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.queryByRole("group", { name: "Distance réelle" })).not.toBeInTheDocument();
  });
});
