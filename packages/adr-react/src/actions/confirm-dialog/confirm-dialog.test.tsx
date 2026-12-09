import { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ConfirmDialog, type IConfirmDialogProps } from "./confirm-dialog";

function renderDialog(props: Partial<IConfirmDialogProps> = {}) {
  const onConfirm = vi.fn();
  const onClose = vi.fn();
  render(
    <ConfirmDialog
      open
      title="Supprimer le livre ?"
      onConfirm={onConfirm}
      onClose={onClose}
      {...props}
    />,
  );
  return { onConfirm, onClose };
}

describe("ConfirmDialog", () => {
  it("nomme la boîte par sa question et la décrit par ses conséquences", () => {
    renderDialog({ children: "Cette action est définitive." });
    const dialog = screen.getByRole("dialog", { name: "Supprimer le livre ?" });
    expect(dialog).toHaveAccessibleDescription("Cette action est définitive.");
  });

  it("appelle onConfirm et onClose depuis les boutons", async () => {
    const user = userEvent.setup();
    const { onConfirm, onClose } = renderDialog({ confirmLabel: "Supprimer", cancelLabel: "Non" });
    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Non" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("se ferme avec la touche Échap", async () => {
    const user = userEvent.setup();
    const { onClose } = renderDialog();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("empêche la fermeture et la double confirmation en cours d'action", async () => {
    const user = userEvent.setup();
    const { onClose } = renderDialog({ pending: true });
    expect(screen.getByRole("button", { name: "Annuler" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Confirmer/ })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("colore le bouton d'une action destructive", () => {
    renderDialog({ destructive: true });
    expect(screen.getByRole("button", { name: "Confirmer" })).toHaveClass("MuiButton-colorError");
  });

  it("affiche l'erreur de la dernière tentative", () => {
    const error = new ApiRequestError({
      type: "about:blank",
      title: "Conflit",
      status: 409,
      code: "CONFLICT",
    });
    renderDialog({ error, errorTitle: "Suppression impossible" });
    expect(screen.getByRole("alert")).toHaveTextContent("Suppression impossible");
  });

  it("n'affiche rien fermée", () => {
    renderDialog({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
