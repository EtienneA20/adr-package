import type { IPermissionsDefinition } from "@etiennea20/adr-misc/permissions";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PermissionsProvider } from "../permissions-provider";
import { Can } from "./can";

const definition: IPermissionsDefinition = {
  roles: {
    member: [
      { action: "create", resource: "loan" },
      { action: "cancel", resource: "loan", where: { memberId: "$subject.id" } },
    ],
  },
};
const me = { id: "m-1", roles: ["member"] };

describe("Can", () => {
  it("affiche le contenu permis, et le contenu de remplacement sinon", () => {
    render(
      <PermissionsProvider definition={definition} subject={me}>
        <Can action="create" resource="loan">
          <button type="button">Nouveau prêt</button>
        </Can>
        <Can action="cancel" resource="loan" target={{ memberId: "m-1" }}>
          <button type="button">Annuler mon prêt</button>
        </Can>
        <Can
          action="cancel"
          resource="loan"
          target={{ memberId: "m-2" }}
          fallback={<span>Lecture seule</span>}
        >
          <button type="button">{"Annuler le prêt d'un autre"}</button>
        </Can>
        <Can action="delete" resource="book">
          <button type="button">Supprimer</button>
        </Can>
      </PermissionsProvider>,
    );
    expect(screen.getByRole("button", { name: "Nouveau prêt" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Annuler mon prêt" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Annuler le prêt d'un autre" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Lecture seule")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Supprimer" })).not.toBeInTheDocument();
  });

  it("refuse tout hors d'un fournisseur ou sans utilisateur", () => {
    const { rerender } = render(
      <Can action="create" resource="loan">
        <button type="button">Nouveau prêt</button>
      </Can>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(
      <PermissionsProvider definition={definition} subject={null}>
        <Can action="create" resource="loan">
          <button type="button">Nouveau prêt</button>
        </Can>
      </PermissionsProvider>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
