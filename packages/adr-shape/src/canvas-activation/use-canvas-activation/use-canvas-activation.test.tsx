import { act, fireEvent, render, screen } from "@testing-library/react";
import { type ReactElement, useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ActivationHint } from "../activation-hint";
import { type CanvasActivation, useCanvasActivation } from "./use-canvas-activation";

/**
 * Canevas de test, qui affiche son état et son indication.
 *
 * @param props - Mode d'activation.
 * @returns Le canevas et un élément extérieur.
 */
function Canvas({ mode }: { readonly mode: CanvasActivation }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const { active, hinted } = useCanvasActivation(ref, mode);
  return (
    <>
      <div ref={ref} data-testid="canvas" data-active={active}>
        <ActivationHint text={hinted ? "Cliquez pour zoomer" : undefined} />
      </div>
      <p>Dehors</p>
    </>
  );
}

/**
 * Envoie un événement de pointeur (jsdom ne renseigne pas `pointerType`).
 *
 * @param target - Cible.
 * @param type - Type d'événement.
 * @param pointerType - Souris ou doigt.
 */
function pointer(target: Element, type: string, pointerType: "mouse" | "touch"): void {
  const event = new Event(type, { bubbles: type !== "pointerleave" });
  fireEvent(target, Object.assign(event, { pointerType }));
}

/**
 * Canevas rendu.
 *
 * @returns L'élément.
 */
function canvas(): HTMLElement {
  return screen.getByTestId("canvas");
}

describe("useCanvasActivation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("active le canevas au clic de la souris, jusqu'à ce qu'elle en sorte", () => {
    render(<Canvas mode="click" />);
    expect(canvas()).toHaveAttribute("data-active", "false");
    pointer(canvas(), "pointerdown", "mouse");
    expect(canvas()).toHaveAttribute("data-active", "true");
    pointer(canvas(), "pointerleave", "mouse");
    expect(canvas()).toHaveAttribute("data-active", "false");
  });

  it("active le canevas à l'appui d'un doigt, pas à un défilement, jusqu'à un appui ailleurs", () => {
    render(<Canvas mode="click" />);
    pointer(canvas(), "pointerdown", "touch");
    pointer(canvas(), "pointercancel", "touch");
    pointer(canvas(), "pointerleave", "touch");
    expect(canvas()).toHaveAttribute("data-active", "false");
    pointer(canvas(), "pointerdown", "touch");
    pointer(canvas(), "pointerup", "touch");
    pointer(canvas(), "pointerleave", "touch");
    expect(canvas()).toHaveAttribute("data-active", "true");
    pointer(canvas(), "pointerdown", "touch");
    expect(canvas()).toHaveAttribute("data-active", "true");
    pointer(screen.getByText("Dehors"), "pointerdown", "touch");
    expect(canvas()).toHaveAttribute("data-active", "false");
  });

  it("explique brièvement quand la page défile au-dessus, puis plus une fois actif", () => {
    render(<Canvas mode="click" />);
    fireEvent.wheel(canvas());
    expect(screen.getByText("Cliquez pour zoomer")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.wheel(canvas());
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Cliquez pour zoomer")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("Cliquez pour zoomer")).not.toBeInTheDocument();
    fireEvent.wheel(canvas());
    pointer(canvas(), "pointerdown", "mouse");
    fireEvent.wheel(canvas());
    expect(screen.queryByText("Cliquez pour zoomer")).not.toBeInTheDocument();
  });

  it("reste toujours actif sur demande", () => {
    render(<Canvas mode="always" />);
    expect(canvas()).toHaveAttribute("data-active", "true");
    pointer(canvas(), "pointerleave", "mouse");
    fireEvent.wheel(canvas());
    expect(canvas()).toHaveAttribute("data-active", "true");
    expect(screen.queryByText("Cliquez pour zoomer")).not.toBeInTheDocument();
  });
});
