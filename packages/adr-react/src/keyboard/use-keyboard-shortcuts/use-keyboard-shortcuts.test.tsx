import { render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  type IUseKeyboardShortcutsOptions,
  type KeyboardShortcuts,
  useKeyboardShortcuts,
} from "./use-keyboard-shortcuts";

/**
 * Zone focalisable qui porte ses raccourcis, avec un champ de saisie à l'intérieur.
 *
 * @param props - Raccourcis et options (sans cible).
 * @returns La zone.
 */
function Panel(props: {
  readonly shortcuts: KeyboardShortcuts;
  readonly options?: Omit<IUseKeyboardShortcutsOptions, "target">;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useKeyboardShortcuts(props.shortcuts, { ...props.options, target: ref });
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- zone de test focalisable
    <div ref={ref} tabIndex={0} role="region" aria-label="Panneau">
      <input aria-label="Titre" />
    </div>
  );
}

describe("useKeyboardShortcuts", () => {
  it("appelle la fonction du raccourci sur la page et annule l'effet par défaut", async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    renderHook(() => {
      useKeyboardShortcuts({ "mod+s": save });
    });
    await user.keyboard("{Control>}s{/Control}");
    expect(save).toHaveBeenCalledOnce();
    expect(save.mock.calls[0]?.[0]).toBeInstanceOf(KeyboardEvent);
    expect((save.mock.calls[0]?.[0] as KeyboardEvent).defaultPrevented).toBe(true);
    await user.keyboard("s");
    expect(save).toHaveBeenCalledOnce();
  });

  it("garde le premier raccourci qui correspond", async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const second = vi.fn();
    renderHook(() => {
      useKeyboardShortcuts({ escape: first, esc: second });
    });
    await user.keyboard("{Escape}");
    expect(first).toHaveBeenCalledOnce();
    expect(second).not.toHaveBeenCalled();
  });

  it("n'écoute que l'élément cible", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    render(
      <>
        <button type="button">Ailleurs</button>
        <Panel shortcuts={{ escape: close }} />
      </>,
    );
    screen.getByRole("button", { name: "Ailleurs" }).focus();
    await user.keyboard("{Escape}");
    expect(close).not.toHaveBeenCalled();
    screen.getByRole("region", { name: "Panneau" }).focus();
    await user.keyboard("{Escape}");
    expect(close).toHaveBeenCalledOnce();
  });

  it("ignore la frappe dans un champ, sauf allowInEditable", async () => {
    const user = userEvent.setup();
    const remove = vi.fn();
    const { rerender } = render(<Panel shortcuts={{ backspace: remove }} />);
    await user.click(screen.getByRole("textbox", { name: "Titre" }));
    await user.keyboard("{Backspace}");
    expect(remove).not.toHaveBeenCalled();
    rerender(<Panel shortcuts={{ backspace: remove }} options={{ allowInEditable: true }} />);
    await user.keyboard("{Backspace}");
    expect(remove).toHaveBeenCalledOnce();
  });

  it("se coupe avec enabled et ignore une frappe déjà traitée", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    const { rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) => {
        useKeyboardShortcuts({ escape: close }, { enabled });
      },
      { initialProps: { enabled: false } },
    );
    await user.keyboard("{Escape}");
    expect(close).not.toHaveBeenCalled();
    rerender({ enabled: true });
    const stop = (event: KeyboardEvent): void => {
      event.preventDefault();
    };
    window.addEventListener("keydown", stop, { capture: true });
    await user.keyboard("{Escape}");
    window.removeEventListener("keydown", stop, { capture: true });
    expect(close).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(close).toHaveBeenCalledOnce();
  });

  it("utilise les fonctions du dernier rendu", async () => {
    const user = userEvent.setup();
    const before = vi.fn();
    const after = vi.fn();
    const { rerender } = renderHook(
      ({ handler }: { handler: () => void }) => {
        useKeyboardShortcuts({ "alt+n": handler });
      },
      { initialProps: { handler: before } },
    );
    rerender({ handler: after });
    await user.keyboard("{Alt>}n{/Alt}");
    expect(before).not.toHaveBeenCalled();
    expect(after).toHaveBeenCalledOnce();
  });

  it("écoute la page quand la cible n'est pas montée, et ignore les événements non clavier", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    renderHook(() => {
      useKeyboardShortcuts({ escape: close }, { target: { current: null } });
    });
    document.dispatchEvent(new Event("keydown"));
    await user.keyboard("{Escape}");
    expect(close).toHaveBeenCalledOnce();
  });

  it("ignore une frappe en cours de composition", () => {
    const close = vi.fn();
    renderHook(() => {
      useKeyboardShortcuts({ escape: close });
    });
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", isComposing: true }));
    expect(close).not.toHaveBeenCalled();
  });
});
