import { screen } from "@testing-library/react";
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
    expect(screen.getByRole("button", { name: "Recadrer la pièce" })).toBeInTheDocument();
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

  it("bascule la projection et les arêtes, dans les deux sens", async () => {
    const onProjectionChange = vi.fn();
    const onEdgesChange = vi.fn();
    const handlers = { onProjectionChange, onEdgesChange };
    const first = renderInEditor(<ViewerToolbar {...handlers} />);
    await first.user.click(screen.getByRole("button", { name: "Vue sans perspective" }));
    await first.user.click(screen.getByRole("button", { name: "Arêtes" }));
    first.unmount();
    const { user } = renderInEditor(
      <ViewerToolbar {...handlers} projection={EViewProjection.ORTHOGRAPHIC} edges />,
    );
    const projection = screen.getByRole("button", { name: "Vue sans perspective" });
    expect(projection).toHaveAttribute("aria-pressed", "true");
    await user.click(projection);
    await user.click(screen.getByRole("button", { name: "Arêtes" }));
    expect(onProjectionChange.mock.calls).toEqual([["orthographic"], ["perspective"]]);
    expect(onEdgesChange.mock.calls).toEqual([[true], [false]]);
  });

  it("recadre, passe en plein écran et enregistre une image", async () => {
    const actions = { onRecenter: vi.fn(), onFullscreen: vi.fn(), onCapture: vi.fn() };
    const { user } = renderInEditor(<ViewerToolbar {...actions} />);
    for (const name of ["Recadrer la pièce", "Plein écran", "Enregistrer une image"])
      await user.click(screen.getByRole("button", { name }));
    for (const action of Object.values(actions)) expect(action).toHaveBeenCalledOnce();
  });
});
