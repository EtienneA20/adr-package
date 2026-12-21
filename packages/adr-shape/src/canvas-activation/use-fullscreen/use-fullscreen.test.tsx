import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { type ReactElement, useRef } from "react";
import { afterEach, describe, expect, it, vi, type Mock } from "vitest";

import { useFullscreen } from "./use-fullscreen";

/**
 * Élément de test.
 *
 * @param props - Annonce des changements ; élément absent sur demande.
 * @returns L'élément et son bouton.
 */
function Panel(props: {
  readonly onChange?: (fullscreen: boolean) => void;
  readonly detached?: boolean;
}): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const { fullscreen, toggle } = useFullscreen(ref, props.onChange);
  return (
    <div {...(props.detached ? {} : { ref })} data-testid="panel" data-fullscreen={fullscreen}>
      <button type="button" onClick={() => void toggle()}>
        Basculer
      </button>
    </div>
  );
}

/**
 * Simule l'API Fullscreen, absente de jsdom.
 *
 * @param refused - Le navigateur refuse le plein écran.
 * @returns La demande de plein écran simulée.
 */
function mockFullscreen(refused = false): Mock {
  let current: Element | null = null;
  const change = (element: Element, next: Element | null): void => {
    current = next;
    element.dispatchEvent(new Event("fullscreenchange"));
  };
  Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => current });
  document.exitFullscreen = vi.fn(() => {
    if (current) change(current, null);
    return Promise.resolve();
  });
  const request = vi.fn(function request(this: Element) {
    if (refused) return Promise.reject(new TypeError("refusé"));
    change(this, this);
    return Promise.resolve();
  });
  Element.prototype.requestFullscreen = request;
  return request;
}

describe("useFullscreen", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "fullscreenElement");
    Reflect.deleteProperty(document, "exitFullscreen");
    Reflect.deleteProperty(Element.prototype, "requestFullscreen");
  });

  it("entre en plein écran, en sort, et l'annonce", async () => {
    mockFullscreen();
    const onChange = vi.fn();
    render(<Panel onChange={onChange} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(screen.getByTestId("panel")).toHaveAttribute("data-fullscreen", "true");
    });
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(screen.getByTestId("panel")).toHaveAttribute("data-fullscreen", "false");
    });
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it("reste à sa place si le navigateur refuse, ou sans élément", async () => {
    const request = mockFullscreen(true);
    const { unmount } = render(<Panel />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(request).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByTestId("panel")).toHaveAttribute("data-fullscreen", "false");
    unmount();
    render(<Panel detached />);
    fireEvent.click(screen.getByRole("button"));
    expect(request).toHaveBeenCalledTimes(1);
  });
});
