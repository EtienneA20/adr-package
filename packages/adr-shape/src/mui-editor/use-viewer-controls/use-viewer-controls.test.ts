import { downloadBlob } from "@etiennea20/adr-react";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EViewPreset, EViewProjection } from "../../view-options";
import {
  type IUseViewerControlsOptions,
  type IViewerActions,
  useViewerControls,
} from "./use-viewer-controls";

vi.mock("@etiennea20/adr-react", async (original) => ({
  ...(await original<object>()),
  downloadBlob: vi.fn(),
}));

/** Image rendue par la visionneuse simulée. */
const IMAGE = new Blob(["png"]);

/**
 * Visionneuse simulée.
 *
 * @returns Ses actions, espionnées.
 */
function viewer() {
  return {
    setView: vi.fn<IViewerActions["setView"]>(),
    recenter: vi.fn<IViewerActions["recenter"]>(),
    capture: vi.fn<IViewerActions["capture"]>(() => Promise.resolve(IMAGE)),
  };
}

describe("useViewerControls", () => {
  beforeEach(() => {
    vi.mocked(downloadBlob).mockClear();
  });

  it("part des réglages par défaut et transmet leurs changements à la visionneuse", () => {
    const { result } = renderHook(() => useViewerControls());
    expect(result.current.viewerProps).toMatchObject({
      height: "100%",
      defaultView: EViewPreset.THREE_QUARTER,
      projection: EViewProjection.PERSPECTIVE,
      edges: false,
      shadows: true,
      activation: "click",
    });
    act(() => {
      const { controls } = result.current;
      controls.setProjection(EViewProjection.ORTHOGRAPHIC);
      controls.setEdges(true);
      controls.setShadows(false);
      controls.setFullscreen(true);
    });
    expect(result.current.viewerProps).toMatchObject({
      projection: EViewProjection.ORTHOGRAPHIC,
      edges: true,
      shadows: false,
      activation: "always",
    });
  });

  it("part des réglages demandés", () => {
    const { result } = renderHook(() =>
      useViewerControls({
        defaultView: EViewPreset.TOP,
        defaultProjection: EViewProjection.ORTHOGRAPHIC,
        defaultEdges: true,
        defaultShadows: false,
      }),
    );
    expect(result.current.controls).toMatchObject({
      view: EViewPreset.TOP,
      moved: false,
      projection: EViewProjection.ORTHOGRAPHIC,
      edges: true,
      shadows: false,
    });
  });

  it("commande la visionneuse par sa ref, stable d'un rendu à l'autre", () => {
    const { result, rerender } = renderHook(() => useViewerControls());
    const actions = viewer();
    const { ref } = result.current.viewerProps;
    result.current.controls.setView(EViewPreset.TOP);
    result.current.controls.recenter();
    ref(actions);
    rerender();
    expect(result.current.viewerProps.ref).toBe(ref);
    result.current.controls.setView(EViewPreset.SIDE);
    result.current.controls.recenter();
    expect(actions.setView.mock.calls).toEqual([[EViewPreset.SIDE]]);
    expect(actions.recenter).toHaveBeenCalledOnce();
  });

  it("suit la vue, et l'orientation sans nouveau rendu", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useViewerControls();
    });
    act(() => {
      result.current.viewerProps.onViewChange(undefined);
    });
    expect(result.current.controls).toMatchObject({ view: undefined, moved: true });
    const before = renders;
    act(() => {
      result.current.viewerProps.onOrientationChange({ azimuth: 12, elevation: 5 });
    });
    expect(result.current.controls.orientation.get()).toEqual({ azimuth: 12, elevation: 5 });
    expect(renders).toBe(before);
  });

  it("télécharge l'image, ou la donne à l'application", async () => {
    const onCapture = vi.fn();
    const { result, rerender } = renderHook(
      (props: Pick<IUseViewerControlsOptions, "onCapture" | "captureSize">) =>
        useViewerControls({ fileName: "plaque", ...props }),
      { initialProps: {} },
    );
    result.current.controls.save();
    const actions = viewer();
    result.current.viewerProps.ref(actions);
    result.current.controls.save();
    await vi.waitFor(() => {
      expect(downloadBlob).toHaveBeenCalledWith(IMAGE, "plaque.png");
    });
    expect(actions.capture).toHaveBeenLastCalledWith({ width: 1600, height: 1000 });
    rerender({ onCapture, captureSize: { width: 300, height: 200 } });
    result.current.controls.save();
    await vi.waitFor(() => {
      expect(onCapture).toHaveBeenCalledWith(IMAGE);
    });
    expect(actions.capture).toHaveBeenLastCalledWith({ width: 300, height: 200 });
    expect(downloadBlob).toHaveBeenCalledOnce();
  });

  it("donne l'image d'une vue, ou rien si la scène n'est pas prête", async () => {
    const { result } = renderHook(() => useViewerControls());
    const { picture } = result.current.controls;
    await expect(picture(EViewPreset.TOP)).resolves.toBeUndefined();
    const actions = viewer();
    result.current.viewerProps.ref(actions);
    await expect(picture(EViewPreset.TOP)).resolves.toBe(IMAGE);
    expect(actions.capture).toHaveBeenCalledWith({
      width: 320,
      height: 160,
      view: EViewPreset.TOP,
    });
    actions.capture.mockRejectedValue(new Error("pas prête"));
    await expect(picture(EViewPreset.TOP)).resolves.toBeUndefined();
  });
});
