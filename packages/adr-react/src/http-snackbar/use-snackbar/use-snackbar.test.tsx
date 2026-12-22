import { render, renderHook, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

import { HttpSnackbarProvider } from "../http-snackbar-provider";
import { useSnackbar } from "./use-snackbar";

/**
 * Deux boutons qui affichent un message.
 *
 * @returns Les boutons.
 */
function Demo(): ReactElement {
  const { notify } = useSnackbar();
  return (
    <>
      <button
        type="button"
        onClick={() => {
          notify("Catalogue importé");
        }}
      >
        Importer
      </button>
      <button
        type="button"
        onClick={() => {
          notify("Fichier illisible", "error");
        }}
      >
        Échouer
      </button>
    </>
  );
}

describe("useSnackbar", () => {
  it("affiche un message de réussite par défaut, ou d'échec", async () => {
    const user = userEvent.setup();
    render(
      <HttpSnackbarProvider>
        <Demo />
      </HttpSnackbarProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Importer" }));
    expect(screen.getByRole("status")).toHaveTextContent("Catalogue importé");
    await user.click(screen.getByRole("button", { name: "Échouer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Fichier illisible");
  });

  it("lève une erreur hors du fournisseur", () => {
    expect(() => renderHook(() => useSnackbar())).toThrow(/HttpSnackbarProvider/);
  });
});
