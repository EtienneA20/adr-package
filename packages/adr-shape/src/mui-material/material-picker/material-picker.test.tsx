import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { createMaterial, createMemoryCatalog, type IMaterialCatalog } from "../../material";
import { SHAPE_UI_LOCALE_FR, ShapeUiLocaleProvider } from "../../mui-theme";
import { MaterialPicker, type IMaterialPickerProps } from "./material-picker";

const MATERIALS = [
  createMaterial({ id: "chene", name: "Chêne", color: "#c8a060" }),
  createMaterial({ id: "noyer", name: "Noyer", color: "#6b4a32" }),
  createMaterial({ id: "laiton", name: "Laiton", color: "#c8a040", metalness: 1 }),
];

const CATALOG = createMemoryCatalog(MATERIALS, {
  tags: { chene: ["bois"], noyer: ["bois"], laiton: ["métal"] },
  thumbnails: { chene: "data:image/png;base64,AAAA" },
});

/**
 * Rend le sélecteur sous la locale française.
 *
 * @param props - Propriétés à remplacer.
 * @returns L'utilisateur simulé et le rappel de choix.
 */
function setup(props: Partial<IMaterialPickerProps> = {}) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(
    <ShapeUiLocaleProvider locale={SHAPE_UI_LOCALE_FR}>
      <MaterialPicker catalog={CATALOG} onChange={onChange} {...props} />
    </ShapeUiLocaleProvider>,
  );
  return { user, onChange };
}

/**
 * Noms des options affichées, une fois le chargement fini.
 *
 * @returns Les noms.
 */
async function optionNames(): Promise<string[]> {
  const listbox = screen.getByRole("listbox", { name: "Catalogue de matériaux" });
  await waitFor(() => {
    expect(listbox).toHaveAttribute("aria-busy", "false");
  });
  return within(listbox)
    .queryAllByRole("option")
    .map((option) => option.textContent);
}

describe("MaterialPicker", () => {
  it("affiche le catalogue en vignettes, la valeur sélectionnée", async () => {
    setup({ value: "noyer" });
    expect(await optionNames()).toEqual(["Chêne", "Noyer", "Laiton"]);
    expect(screen.getByRole("option", { name: "Noyer" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "Chêne" }).querySelector("img")).not.toBeNull();
  });

  it("se parcourt au clavier et charge le matériau choisi", async () => {
    const { user, onChange } = setup();
    await optionNames();
    // Recherche, puces « bois » et « métal », puis un seul arrêt dans la grille.
    for (let step = 0; step < 4; step++) await user.tab();
    expect(screen.getByRole("option", { name: "Chêne" })).toHaveFocus();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("option", { name: "Laiton" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowLeft}{Home}{End}{ArrowUp}");
    expect(screen.getByRole("option", { name: "Noyer" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith(MATERIALS[1]);
    });
    await user.keyboard("a");
    await user.click(screen.getByRole("option", { name: "Chêne" }));
    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith(MATERIALS[0]);
    });
  });

  it("recherche par texte et filtre par étiquette", async () => {
    const { user } = setup();
    await optionNames();
    await user.click(screen.getByRole("button", { name: "métal" }));
    expect(screen.getByRole("button", { name: "métal" })).toHaveAttribute("aria-pressed", "true");
    await waitFor(async () => {
      expect(await optionNames()).toEqual(["Laiton"]);
    });
    await user.click(screen.getByRole("button", { name: "métal" }));
    await user.type(screen.getByRole("searchbox", { name: "Rechercher un matériau" }), "chene");
    await waitFor(async () => {
      expect(await optionNames()).toEqual(["Chêne"]);
    });
    await user.type(screen.getByRole("searchbox"), "zzz");
    await waitFor(() => {
      expect(screen.getByText("Aucun matériau ne correspond.")).toBeInTheDocument();
    });
  });

  it("pagine le catalogue", async () => {
    const { user } = setup({ pageSize: 2 });
    expect(await optionNames()).toEqual(["Chêne", "Noyer"]);
    const pages = screen.getByRole("navigation", { name: "Pages du catalogue" });
    expect(within(pages).getByRole("button", { name: "Page précédente" })).toBeDisabled();
    await user.click(within(pages).getByRole("button", { name: "Page 2" }));
    await waitFor(async () => {
      expect(await optionNames()).toEqual(["Laiton"]);
    });
    expect(within(pages).getByRole("button", { name: "Page suivante" })).toBeDisabled();
  });

  it("affiche l'erreur du catalogue et réessaie, ou celle du chargement d'un matériau", async () => {
    let fail = true;
    const catalog: IMaterialCatalog = {
      list: (query) => (fail ? Promise.reject(new Error("hors ligne")) : CATALOG.list(query)),
      load: () => Promise.reject(new Error("introuvable")),
    };
    const { user, onChange } = setup({ catalog });
    expect(
      await screen.findByText("Le catalogue n'a pas pu être chargé : hors ligne"),
    ).toBeInTheDocument();
    fail = false;
    await user.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(await optionNames()).toHaveLength(3);
    await user.click(screen.getByRole("option", { name: "Noyer" }));
    expect(
      await screen.findByText("Le catalogue n'a pas pu être chargé : introuvable"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Réessayer" })).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("ne choisit rien en lecture seule", async () => {
    const { user, onChange } = setup({ disabled: true, label: "Bois" });
    expect(screen.getByRole("listbox", { name: "Bois" })).toHaveAttribute("aria-disabled", "true");
    await waitFor(() => {
      expect(screen.getAllByRole("option")).toHaveLength(3);
    });
    await user.click(screen.getByRole("option", { name: "Noyer" }));
    screen.getByRole("option", { name: "Chêne" }).focus();
    await user.keyboard("{Enter}");
    expect(onChange).not.toHaveBeenCalled();
  });
});
