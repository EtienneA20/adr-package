import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { renderInEditor } from "../../mui-test-utils";
import type { IShapeEditorStore } from "../../react";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { PartList } from "./part-list";

/**
 * Noms des pièces, dans l'ordre de dessin.
 *
 * @param store - Store de l'éditeur.
 * @returns Les noms.
 */
function names(store: IShapeEditorStore): string[] {
  return store.getState().editor.document.parts.map((part) => part.name);
}

describe("PartList", () => {
  it("explique qu'il n'y a aucune pièce", () => {
    renderInEditor(<PartList />, { document: createDocument() });
    expect(screen.getByRole("region", { name: "Pièces" })).toHaveTextContent("Aucune pièce.");
  });

  it("renomme et sélectionne une pièce", async () => {
    const { store, user } = renderInEditor(<PartList />, { document: twoPartDocument() });
    const [first] = screen.getAllByRole("listitem");
    if (!first) throw new Error("ligne attendue");
    const name = within(first).getByRole("textbox", { name: "Nom de la pièce" });
    await user.clear(name);
    await user.type(name, "Plateau{Enter}");
    expect(names(store)).toEqual(["Plateau", "Bras"]);
    const select = screen.getByRole("button", { name: "Sélectionner Bras" });
    await user.click(select);
    expect(store.getState().selection).toEqual([{ kind: ESelectionKind.PART, partId: "b" }]);
    expect(select).toHaveAttribute("aria-pressed", "true");
  });

  it("ajoute une pièce à la sélection avec Maj + clic, puis l'en retire", async () => {
    const { store, user } = renderInEditor(<PartList />, { document: twoPartDocument() });
    await user.click(screen.getByRole("button", { name: "Sélectionner Socle" }));
    await user.keyboard("{Shift>}");
    await user.click(screen.getByRole("button", { name: "Sélectionner Bras" }));
    expect(store.getState().selection).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Sélectionner Socle" }));
    await user.keyboard("{/Shift}");
    expect(store.getState().selection).toEqual([{ kind: ESelectionKind.PART, partId: "b" }]);
  });

  it("verrouille et réordonne les pièces", async () => {
    const { store, user } = renderInEditor(<PartList />, { document: twoPartDocument() });
    expect(screen.getByRole("button", { name: "Monter Socle" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Descendre Bras" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Descendre Socle" }));
    expect(names(store)).toEqual(["Bras", "Socle"]);
    await user.click(screen.getByRole("button", { name: "Monter Socle" }));
    expect(names(store)).toEqual(["Socle", "Bras"]);
    await user.click(screen.getByRole("button", { name: "Verrouiller Bras" }));
    expect(store.getState().editor.document.parts[1]?.locked).toBe(true);
    expect(screen.getByRole("button", { name: "Sélectionner Bras" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Déverrouiller Bras" }));
    expect(store.getState().editor.document.parts[1]?.locked).toBe(false);
  });

  it("supprime une pièce après confirmation", async () => {
    const { store, user } = renderInEditor(<PartList />, { document: twoPartDocument() });
    await user.click(screen.getByRole("button", { name: "Supprimer Bras" }));
    const dialog = await screen.findByRole("dialog", { name: "Supprimer la pièce « Bras » ?" });
    await user.click(within(dialog).getByRole("button", { name: "Annuler" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(names(store)).toEqual(["Socle", "Bras"]);
    await user.click(screen.getByRole("button", { name: "Supprimer Bras" }));
    const again = await screen.findByRole("dialog", { name: "Supprimer la pièce « Bras » ?" });
    await user.click(within(again).getByRole("button", { name: "Supprimer Bras" }));
    await waitFor(() => {
      expect(names(store)).toEqual(["Socle"]);
    });
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Supprimer");
  });

  it.each(["Rectangle", "Cercle", "Polygone"])(
    "ajoute un %s à droite du document",
    async (shape) => {
      const { store, user } = renderInEditor(<PartList />, { document: twoPartDocument() });
      await user.click(screen.getByRole("button", { name: "Ajouter une pièce" }));
      await user.click(screen.getByRole("menuitem", { name: shape }));
      const added = store.getState().editor.document.parts[2];
      expect(added).toMatchObject({ name: shape, placement: { position: { x: 45, y: 0 } } });
      expect(store.getState().selection).toEqual([
        { kind: ESelectionKind.PART, partId: added?.id },
      ]);
      expect(store.getState().editor.history.past.at(-1)?.label).toBe("Ajouter une pièce");
    },
  );

  it("pose la première pièce à l'origine, et ferme le menu sans rien ajouter", async () => {
    const { store, user } = renderInEditor(<PartList />, { document: createDocument() });
    await user.click(screen.getByRole("button", { name: "Ajouter une pièce" }));
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(names(store)).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Ajouter une pièce" }));
    await user.click(screen.getByRole("menuitem", { name: "Cercle" }));
    expect(store.getState().editor.document.parts[0]?.placement).toMatchObject({
      position: { x: 0, y: 0 },
    });
  });
});
