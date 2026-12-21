import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { type ReactElement, useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import { EViewPreset } from "../../view-options";
import { type IControlledViewerProps, useViewerControls } from "../use-viewer-controls";
import { type IViewerControlsProps, ViewerControls } from "./viewer-controls";

/** Actions de la visionneuse simulée. */
const actions = {
  setView: vi.fn(),
  recenter: vi.fn(),
  capture: vi.fn(() => Promise.resolve(new Blob(["png"]))),
};

/** Adresses des vignettes, simulées (jsdom n'en crée pas). */
const createObjectURL = vi.fn(() => "blob:vue");
const revokeObjectURL = vi.fn();

/** Dernières props reçues par la visionneuse simulée. */
let received: IControlledViewerProps | undefined;

/**
 * Visionneuse simulée : elle donne ses actions et retient ses props.
 *
 * @param props - Props de `useViewerControls`.
 * @returns Une image vide.
 */
function Viewer(props: IControlledViewerProps): ReactElement {
  useEffect(() => {
    received = props;
    props.ref(actions);
  });
  return <div role="img" aria-label="Aperçu" />;
}

/**
 * Visionneuse et ses commandes.
 *
 * @param props - Props de `ViewerControls`, sans ses commandes.
 * @returns L'interface.
 */
function Demo(props: Omit<IViewerControlsProps, "controls" | "children">): ReactElement {
  const { controls, viewerProps } = useViewerControls();
  const { ref, ...rest } = viewerProps;
  return (
    <ViewerControls controls={controls} {...props}>
      <Viewer {...rest} ref={ref} />
    </ViewerControls>
  );
}

/**
 * Simule un écran tactile, ou une souris.
 *
 * @param coarse - Écran tactile.
 */
function stubPointer(coarse: boolean): void {
  vi.stubGlobal("matchMedia", () => ({
    matches: coarse,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

describe("ViewerControls", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL, revokeObjectURL }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("montre le titre, le cube et une barre de trois boutons nommés", async () => {
    const { user, container } = renderInEditor(
      <Demo
        title="Plaque"
        description="120 × 80 mm"
        height={300}
        sx={{ border: 1 }}
        actions={<button type="button">Commander</button>}
      />,
    );
    expect(container.firstElementChild).toHaveStyle({ height: "300px" });
    expect(screen.getByText("Plaque")).toBeInTheDocument();
    expect(screen.getByText("120 × 80 mm")).toBeInTheDocument();
    const toolbar = screen.getByRole("toolbar", { name: "Vue 3D" });
    expect([...toolbar.querySelectorAll("button")].map((button) => button.textContent)).toEqual([
      "Recadrer",
      "Affichage",
      "Plein écran",
      "Commander",
    ]);
    await user.click(screen.getByRole("button", { name: "Dessus" }));
    await user.click(screen.getByRole("button", { name: "Trois quarts" }));
    await user.click(screen.getByRole("button", { name: "Recadrer" }));
    expect(actions.setView.mock.calls).toEqual([[EViewPreset.TOP], [EViewPreset.THREE_QUARTER]]);
    expect(actions.recenter).toHaveBeenCalledOnce();
  });

  it("rappelle le geste jusqu'à la première rotation, que le cube suit", () => {
    renderInEditor(<Demo />);
    expect(screen.getByText("Glissez pour tourner la pièce")).toBeInTheDocument();
    act(() => {
      received?.onViewChange(undefined);
      received?.onOrientationChange({ azimuth: 10, elevation: 20 });
    });
    expect(screen.queryByText("Glissez pour tourner la pièce")).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Cube de vue" }).firstElementChild).toHaveStyle({
      transform: "rotateX(-20deg) rotateY(-10deg)",
    });
  });

  it("remplace le cube par des vignettes au doigt", async () => {
    stubPointer(true);
    const { user, unmount } = renderInEditor(<Demo />);
    expect(screen.queryByRole("group", { name: "Cube de vue" })).not.toBeInTheDocument();
    const views = screen.getByRole("button", { name: "Vues" });
    await user.click(views);
    expect(views).toHaveAttribute("aria-expanded", "true");
    const choice = screen.getByRole("group", { name: "Choisir une vue" });
    await waitFor(() => {
      expect(choice.querySelectorAll("img")).toHaveLength(4);
    });
    expect(screen.getByRole("button", { name: "Trois quarts" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Face" }));
    expect(actions.setView).toHaveBeenCalledWith(EViewPreset.FRONT);
    await user.click(views);
    expect(screen.queryByRole("group", { name: "Choisir une vue" })).not.toBeInTheDocument();
    expect(revokeObjectURL).toHaveBeenCalledTimes(4);
    unmount();
  });

  it("garde le nom des vues dont l'image manque ou arrive trop tard", async () => {
    let deliver: ((image: Blob) => void) | undefined;
    actions.capture.mockRejectedValueOnce(new Error("pas prête"));
    actions.capture.mockImplementationOnce(
      () =>
        new Promise<Blob>((resolve) => {
          deliver = resolve;
        }),
    );
    const { user, unmount } = renderInEditor(<Demo viewPicker="thumbnails" />);
    await user.click(screen.getByRole("button", { name: "Vues" }));
    await waitFor(() => {
      expect(createObjectURL).toHaveBeenCalledTimes(2);
    });
    expect(screen.getByRole("button", { name: "Dessus" })).toBeInTheDocument();
    unmount();
    deliver?.(new Blob(["png"]));
    await Promise.resolve();
    expect(createObjectURL).toHaveBeenCalledTimes(2);
  });

  it("passe en plein écran avec ses commandes, la molette alors active", async () => {
    stubPointer(true);
    const { container, user } = renderInEditor(<Demo viewPicker="cube" />);
    expect(screen.getByRole("group", { name: "Cube de vue" })).toBeInTheDocument();
    const frame = container.firstElementChild as HTMLElement;
    frame.requestFullscreen = vi.fn(() => {
      Object.defineProperty(document, "fullscreenElement", { configurable: true, value: frame });
      fireEvent(frame, new Event("fullscreenchange"));
      return Promise.resolve();
    });
    await user.click(screen.getByRole("button", { name: "Plein écran" }));
    expect(received?.activation).toBe("always");
    await user.click(screen.getByRole("button", { name: "Affichage" }));
    expect(frame).toContainElement(screen.getByRole("dialog", { name: "Affichage" }));
    Reflect.deleteProperty(document, "fullscreenElement");
  });
});
