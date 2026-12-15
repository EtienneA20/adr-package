import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { type IElementSize, useElementSize } from "./use-element-size";

/** Rappel du dernier `ResizeObserver` créé. */
let notify: ResizeObserverCallback | undefined;

/** `ResizeObserver` de test : garde son rappel. */
class FakeResizeObserver {
  /** Arrête l'observation. */
  readonly disconnect = vi.fn();
  /** Observe un élément. */
  readonly observe = vi.fn();

  /**
   * Crée l'observateur.
   *
   * @param callback - Rappel.
   */
  constructor(callback: ResizeObserverCallback) {
    notify = callback;
  }
}

/**
 * Élément mesuré qui publie sa taille.
 *
 * @param props - Taille imposée et rappel.
 * @param props.width - Largeur imposée.
 * @param props.height - Hauteur imposée.
 * @param props.onSize - Reçoit la taille.
 * @returns L'élément.
 */
function Probe({
  width,
  height,
  onSize,
}: {
  readonly width?: number;
  readonly height?: number;
  readonly onSize: (size: IElementSize) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  onSize(useElementSize(ref, width, height));
  return <div ref={ref} />;
}

/**
 * Entrée d'observation de test.
 *
 * @param width - Largeur.
 * @param height - Hauteur.
 * @returns L'entrée.
 */
function entry(width: number, height: number): ResizeObserverEntry {
  return { contentRect: { width, height } } as ResizeObserverEntry;
}

describe("useElementSize", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    notify = undefined;
  });

  it("renvoie la taille imposée sans observer", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const onSize = vi.fn();
    render(<Probe width={300} height={200} onSize={onSize} />);
    expect(onSize).toHaveBeenLastCalledWith({ width: 300, height: 200 });
    expect(notify).toBeUndefined();
  });

  it("suit la taille mesurée, et garde la même taille pour une mesure inchangée", () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const onSize = vi.fn();
    const { unmount } = render(<Probe onSize={onSize} />);
    expect(onSize).toHaveBeenLastCalledWith({ width: 0, height: 0 });
    act(() => {
      notify?.([entry(640, 480)], {} as ResizeObserver);
    });
    expect(onSize).toHaveBeenLastCalledWith({ width: 640, height: 480 });
    const [measured] = onSize.mock.lastCall as [IElementSize];
    act(() => {
      notify?.([entry(640, 480)], {} as ResizeObserver);
      notify?.([], {} as ResizeObserver);
    });
    expect(onSize.mock.lastCall?.[0]).toBe(measured);
    unmount();
  });

  it("reste à zéro sans ResizeObserver", () => {
    const onSize = vi.fn();
    render(<Probe onSize={onSize} />);
    expect(onSize).toHaveBeenLastCalledWith({ width: 0, height: 0 });
  });
});
