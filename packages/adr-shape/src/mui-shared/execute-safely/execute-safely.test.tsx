import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { createShapeEditorStore, ShapeEditorProvider } from "../../react";
import { twoPartDocument } from "../../test-utils";
import { useExecuteSafely, useGuardedAction } from "./execute-safely";

/**
 * Rend les deux hooks sous un store.
 *
 * @returns Le store et le résultat du rendu.
 */
function setup() {
  const store = createShapeEditorStore(twoPartDocument());
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
  );
  const view = renderHook(() => ({ run: useExecuteSafely(), guard: useGuardedAction() }), {
    wrapper,
  });
  return { store, ...view };
}

describe("useExecuteSafely", () => {
  it("exécute une commande avec son libellé", () => {
    const { store, result } = setup();
    let applied = false;
    act(() => {
      applied = result.current.run(
        { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Plateau" },
        { label: "Renommer" },
      );
    });
    expect(applied).toBe(true);
    expect(store.getState().editor.document.parts[0]?.name).toBe("Plateau");
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Renommer");
  });

  it("annonce une commande absente ou refusée", () => {
    const { store, result } = setup();
    act(() => {
      expect(result.current.run(undefined)).toBe(false);
    });
    expect(store.getState().announcement).toBe("Rien à faire");
    act(() => {
      expect(result.current.run({ type: EShapeCommandType.REMOVE_PART, partId: "z" })).toBe(false);
    });
    expect(store.getState().announcement).toMatch(/^Impossible : /);
  });
});

describe("useGuardedAction", () => {
  it("relance une erreur qui n'est pas une ShapeError", () => {
    const { result } = setup();
    expect(() =>
      result.current.guard(() => {
        throw new TypeError("bogue");
      }),
    ).toThrow(TypeError);
  });
});
