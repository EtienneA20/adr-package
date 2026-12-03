import { render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { PermissionsProvider, usePermissions } from "./permissions-provider";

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

describe("PermissionsProvider", () => {
  it("rend ses enfants", () => {
    render(
      <Wrapper>
        <p>Application</p>
      </Wrapper>,
    );
    expect(screen.getByText("Application")).toBeInTheDocument();
  });
});

describe("usePermissions", () => {
  it("donne les règles et le sujet, ou null hors d'un fournisseur", () => {
    expect(renderHook(() => usePermissions(), { wrapper: Wrapper }).result.current).toEqual({
      definition,
      subject: { roles: ["librarian"] },
    });
    expect(renderHook(() => usePermissions()).result.current).toBeNull();
  });
});
