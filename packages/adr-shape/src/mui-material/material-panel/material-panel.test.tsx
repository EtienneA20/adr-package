import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createDocument, findPart, type IShapeDocument } from "../../document";
import {
  createMaterial,
  createMemoryCatalog,
  createSurfacePattern,
  EMaterialFinish,
  ESurfaceZone,
} from "../../material";
import { renderInEditor } from "../../mui-test-utils";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { MaterialPanel } from "./material-panel";

const OAK = createMaterial({ id: "chene", name: "Chêne", color: "#c8a060" });
const WALNUT = createMaterial({ id: "noyer", name: "Noyer", color: "#6b4a32" });
const CATALOG = createMemoryCatalog([OAK, WALNUT]);

const GROOVES = createSurfacePattern({
  id: "stries",
  zones: [ESurfaceZone.SIDE],
  edgeRanges: ["dos"],
  step: 2,
  normalMap: "stries.webp",
});

/**
 * Document de test : deux pièces, chacune en chêne si `dressed`.
 *
 * @param dressed - Pièces habillées.
 * @returns Le document.
 */
function documentOf(dressed: boolean): IShapeDocument {
  const base = twoPartDocument();
  if (!dressed) return base;
  return createDocument({
    ...base,
    materials: [OAK],
    parts: base.parts.map((part, index) => ({
      ...part,
      appearance: {
        materialId: "chene",
        zoneMaterials: {},
        patterns:
          index === 0 ? [GROOVES, { ...GROOVES, id: "gravure", edgeRanges: undefined }] : [],
      },
    })),
  });
}

/**
 * Rend le panneau, la pièce « a » sélectionnée.
 *
 * @param document - Document.
 * @returns Le store et l'utilisateur simulé.
 */
function setup(document: IShapeDocument) {
  const view = renderInEditor(<MaterialPanel catalog={CATALOG} />, { document });
  act(() => {
    view.store.setSelection([{ kind: ESelectionKind.PART, partId: "a" }]);
  });
  return view;
}

describe("MaterialPanel", () => {
  it("invite à sélectionner une pièce", () => {
    renderInEditor(<MaterialPanel catalog={CATALOG} />, { document: documentOf(false) });
    expect(
      screen.getByText("Sélectionnez une pièce pour choisir son matériau."),
    ).toBeInTheDocument();
  });

  it("attribue un matériau du catalogue à la pièce, en une commande annulable", async () => {
    const { store, user } = setup(documentOf(false));
    expect(screen.getByText("Aucun matériau (aperçu neutre)")).toBeInTheDocument();
    expect(screen.getByText("Aucun motif.")).toBeInTheDocument();
    await user.click(await screen.findByRole("option", { name: "Noyer" }));
    await waitFor(() => {
      expect(screen.getByText("Matériau : Noyer")).toBeInTheDocument();
    });
    const { document } = store.getState().editor;
    expect(document.materials).toEqual([WALNUT]);
    expect(findPart(document, "a").appearance?.materialId).toBe("noyer");
    act(() => {
      store.undo();
    });
    expect(store.getState().editor.document.materials).toEqual([]);
  });

  it("attribue un matériau à une zone, puis le retire", async () => {
    const { store, user } = setup(documentOf(true));
    await user.click(screen.getByRole("combobox", { name: "Zone" }));
    await user.click(screen.getByRole("option", { name: "Flancs" }));
    expect(screen.getByText("Aucun matériau (aperçu neutre)")).toBeInTheDocument();
    await user.click(await screen.findByRole("option", { name: "Noyer" }));
    await waitFor(() => {
      expect(findPart(store.getState().editor.document, "a").appearance?.zoneMaterials).toEqual({
        side: "noyer",
      });
    });
    await user.click(screen.getByRole("button", { name: "Retirer le matériau" }));
    expect(findPart(store.getState().editor.document, "a").appearance?.zoneMaterials).toEqual({});
  });

  it("règle la teinte et la finition du matériau, partagé, et le duplique pour la pièce", async () => {
    const { store, user } = setup(documentOf(true));
    expect(
      screen.getByText("Matériau utilisé par 2 pièces : le modifier les change toutes."),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Teinte"), { target: { value: "#804020" } });
    expect(store.getState().editor.document.materials[0]?.tint).toEqual({
      color: "#804020",
      intensity: 0,
    });
    const intensity = screen.getByRole("spinbutton", { name: "Intensité de la teinte" });
    await user.clear(intensity);
    await user.type(intensity, "0,5{Enter}");
    expect(store.getState().editor.document.materials[0]?.tint?.intensity).toBe(0.5);
    await user.click(screen.getByRole("combobox", { name: "Finition" }));
    await user.click(screen.getByRole("option", { name: "Brillante" }));
    expect(store.getState().editor.document.materials[0]?.finish).toBe(EMaterialFinish.GLOSS);
    await user.click(screen.getByRole("button", { name: "Dupliquer pour cette pièce" }));
    const { document } = store.getState().editor;
    expect(document.materials.map(({ name }) => name)).toEqual(["Chêne", "Chêne (copie)"]);
    expect(findPart(document, "a").appearance?.materialId).toBe("chene-2");
    expect(screen.getByText("Matériau : Chêne (copie)")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Dupliquer pour cette pièce" })).toBeNull();
  });

  it("résume, modifie et retire les motifs de la pièce", async () => {
    const { store, user } = setup(documentOf(true));
    expect(screen.getByText("Flancs, dos")).toBeInTheDocument();
    expect(screen.getByText("Flancs, tout le pourtour")).toBeInTheDocument();
    const [width] = screen.getAllByRole("spinbutton", { name: "Largeur" });
    if (!width) throw new Error("champ absent");
    await user.clear(width);
    await user.type(width, "8{Enter}");
    expect(findPart(store.getState().editor.document, "a").appearance?.patterns[0]?.width).toBe(8);
    const [step] = screen.getAllByRole("spinbutton", { name: "Période" });
    if (!step) throw new Error("champ absent");
    await user.clear(step);
    await user.type(step, "3{Enter}");
    const [relief] = screen.getAllByRole("spinbutton", { name: "Relief" });
    if (!relief) throw new Error("champ absent");
    await user.clear(relief);
    await user.type(relief, "2{Enter}");
    expect(findPart(store.getState().editor.document, "a").appearance?.patterns[0]).toMatchObject({
      step: 3,
      strength: 2,
    });
    await user.click(screen.getByRole("button", { name: "Retirer le motif gravure" }));
    expect(
      findPart(store.getState().editor.document, "a").appearance?.patterns.map(({ id }) => id),
    ).toEqual(["stries"]);
  });

  it("passe en lecture seule pour une pièce verrouillée", async () => {
    const base = documentOf(true);
    const document = createDocument({
      ...base,
      parts: base.parts.map((part) => ({ ...part, locked: true })),
    });
    const { store, user } = setup(document);
    expect(screen.getByRole("button", { name: "Retirer le matériau" })).toBeDisabled();
    expect(screen.getByRole("listbox", { name: "Catalogue de matériaux" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(await screen.findByRole("option", { name: "Noyer" }));
    expect(store.getState().editor.document).toBe(document);
    expect(
      within(screen.getByRole("region", { name: "Matériau" })).getByRole("button", {
        name: "Retirer le motif stries",
      }),
    ).toBeDisabled();
  });
});
