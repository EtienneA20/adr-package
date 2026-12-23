import { act, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useElasticScroll } from "./use-elastic-scroll";

/**
 * Zone de 100 × 100 px au contenu de taille donnée (jsdom ne calcule pas la mise en page).
 *
 * @param props - Taille du contenu, et présence d'un tableau.
 * @returns La zone.
 */
function Zone(props: { height?: number; width?: number; empty?: boolean }): ReactElement {
  const ref = useElasticScroll();
  return (
    <div
      data-testid="zone"
      ref={(node) => {
        ref.current = node;
        if (!node) return;
        const sizes = {
          clientHeight: 100,
          clientWidth: 100,
          scrollHeight: props.height ?? 100,
          scrollWidth: props.width ?? 100,
        };
        for (const [key, value] of Object.entries(sizes)) {
          Object.defineProperty(node, key, { value, configurable: true });
        }
      }}
    >
      {props.empty ? null : (
        <table data-testid="table">
          <tbody data-testid="corps" />
        </table>
      )}
    </div>
  );
}

/**
 * Tourne la molette au-dessus de la zone.
 *
 * @param init - Défilement demandé.
 * @returns Les transformations du corps et du tableau.
 */
function wheel(init: WheelEventInit): { body: string; table: string } {
  act(() => {
    screen.getByTestId("zone").dispatchEvent(new WheelEvent("wheel", { bubbles: true, ...init }));
  });
  return {
    body: screen.queryByTestId("corps")?.style.transform ?? "",
    table: screen.queryByTestId("table")?.style.transform ?? "",
  };
}

describe("useElasticScroll", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("dépasse le bas de 12 px au plus, puis revient", () => {
    render(<Zone height={300} />);
    screen.getByTestId("zone").scrollTop = 200;
    expect(wheel({ deltaY: 100 }).body).toMatch(/^translateY\(-[5-9]\.\dpx\)$/);
    expect(wheel({ deltaY: 5000 }).body).toBe("translateY(-12px)");
    vi.advanceTimersByTime(100);
    expect(screen.getByTestId("corps").style.transform).toBe("");
  });

  it("dépasse le haut dans l'autre sens, et rien au milieu", () => {
    render(<Zone height={300} />);
    expect(wheel({ deltaY: -100 }).body).toMatch(/^translateY\(\d/);
    vi.advanceTimersByTime(100);
    screen.getByTestId("zone").scrollTop = 100;
    expect(wheel({ deltaY: 100 }).body).toBe("");
  });

  it("déplace tout le tableau en horizontal", () => {
    render(<Zone height={300} width={300} />);
    const zone = screen.getByTestId("zone");
    zone.scrollTop = 200;
    zone.scrollLeft = 200;
    wheel({ deltaY: 50 });
    const { body, table } = wheel({ deltaX: 50 });
    expect(table).toMatch(/^translateX\(-/);
    expect(body).toBe("");
  });

  it("laisse la page défiler quand la zone ne déborde pas", () => {
    render(<Zone />);
    expect(wheel({ deltaY: 100 }).body).toBe("");
    expect(screen.getByTestId("zone").style.overscrollBehaviorY).toBe("auto");
  });

  it("ne fait rien pour un zoom, sans tableau ou avec les mouvements réduits", () => {
    const { unmount } = render(<Zone height={300} />);
    expect(wheel({ deltaY: -100, ctrlKey: true }).body).toBe("");
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    expect(wheel({ deltaY: -100 }).body).toBe("");
    vi.unstubAllGlobals();
    unmount();
    render(<Zone height={300} empty />);
    expect(wheel({ deltaY: -100 }).body).toBe("");
  });

  it("laisse le rebond du système sur une machine Apple", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Macintosh)");
    render(<Zone height={300} />);
    expect(wheel({ deltaY: -100 }).body).toBe("");
  });
});
