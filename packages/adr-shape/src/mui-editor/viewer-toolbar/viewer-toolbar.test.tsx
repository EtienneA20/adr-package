import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import { EViewPreset, EViewProjection } from "../../view-options";
import { ViewerToolbar } from "./viewer-toolbar";

describe("ViewerToolbar", () => {
  it("n'affiche que les commandes reliées", () => {
    renderInEditor(
      <ViewerToolbar onRecenter={vi.fn()}>
        <button type="button">Commander</button>
      </ViewerToolbar>,
    );
    expect(screen.getByRole("toolbar", { name: "Vue 3D" })).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Recadrer" })).toBeInTheDocument();
  });

  it("choisit une vue, et revient à celle déjà choisie", async () => {
    const onViewChange = vi.fn();
    const { user } = renderInEditor(
      <ViewerToolbar view={EViewPreset.TOP} onViewChange={onViewChange} />,
    );
    const top = screen.getByRole("button", { name: "Dessus" });
    expect(top).toHaveAttribute("aria-pressed", "true");
    await user.click(top);
    await user.click(screen.getByRole("button", { name: "Face" }));
    expect(onViewChange.mock.calls).toEqual([[EViewPreset.TOP], [EViewPreset.FRONT]]);
  });

  it("règle la projection, les contours et l'ombre dans le menu « Affichage »", async () => {
    const handlers = {
      onProjectionChange: vi.fn(),
      onEdgesChange: vi.fn(),
      onShadowsChange: vi.fn(),
    };
    const { user } = renderInEditor(<ViewerToolbar {...handlers} />);
    const button = screen.getByRole("button", { name: "Affichage" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.click(button);
    const menu = within(screen.getByRole("dialog", { name: "Affichage" }));
    expect(menu.getByRole("button", { name: "Perspective" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(menu.getByRole("button", { name: "Perspective" }));
    await user.click(menu.getByRole("button", { name: "Sans déformation" }));
    expect(handlers.onProjectionChange.mock.calls).toEqual([[EViewProjection.ORTHOGRAPHIC]]);
    expect(menu.getByRole("switch", { name: "Contours" })).not.toBeChecked();
    expect(menu.getByRole("switch", { name: "Ombre au sol" })).toBeChecked();
    await user.click(menu.getByRole("switch", { name: "Contours" }));
    await user.click(menu.getByRole("switch", { name: "Ombre au sol" }));
    expect(handlers.onEdgesChange).toHaveBeenCalledWith(true);
    expect(handlers.onShadowsChange).toHaveBeenCalledWith(false);
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("recadre, passe en plein écran et enregistre une image", async () => {
    const actions = { onRecenter: vi.fn(), onFullscreen: vi.fn(), onCapture: vi.fn() };
    const { user } = renderInEditor(<ViewerToolbar {...actions} stacked sx={{ p: 3 }} />);
    expect(screen.getByRole("toolbar")).toHaveStyle({ padding: "24px" });
    for (const name of ["Recadrer", "Plein écran", "Affichage"])
      await user.click(screen.getByRole("button", { name }));
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Enregistrer une image" }));
    for (const action of Object.values(actions)) expect(action).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
