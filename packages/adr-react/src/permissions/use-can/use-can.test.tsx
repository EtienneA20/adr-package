import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { PermissionsProvider } from "../permissions-provider";
import { useCan } from "./use-can";

const definition = { roles: { librarian: [{ action: "manage", resource: "book" }] } };

/**
 * Fournisseur de permissions des tests.
 *
 * @param props - Enfants.
 * @returns Le fournisseur.
 */
function Wrapper(props: { children: ReactNode }): React.ReactElement {
  return (
    <PermissionsProvider definition={definition} subject={{ roles: ["librarian"] }}>
      {props.children}
    </PermissionsProvider>
  );
}

describe("useCan", () => {
  it("évalue les règles du fournisseur, jokers compris", () => {
    const { result } = renderHook(() => [useCan("delete", "book"), useCan("delete", "loan")], {
      wrapper: Wrapper,
    });
    expect(result.current).toEqual([true, false]);
  });

  it("refuse hors d'un fournisseur", () => {
    const { result } = renderHook(() => useCan("read", "book"));
    expect(result.current).toBe(false);
  });
});
