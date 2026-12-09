import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { type IConfirmOptions, useConfirm } from "./use-confirm";

function Harness(props: {
  options: IConfirmOptions;
  onResult: (confirmed: boolean) => void;
}): ReactElement {
  const { confirm, dialog } = useConfirm();
  return (
    <>
      <button type="button" onClick={() => void confirm(props.options).then(props.onResult)}>
        Ouvrir
      </button>
      {dialog}
    </>
  );
}

function setup(options: Partial<IConfirmOptions> = {}) {
  const onResult = vi.fn();
  const user = userEvent.setup();
  render(<Harness options={{ title: "Supprimer ?", ...options }} onResult={onResult} />);
  return { onResult, user };
}

describe("useConfirm", () => {
  it("résout la promesse à true à la confirmation", async () => {
    const { onResult, user } = setup({ message: "Définitif.", confirmLabel: "Supprimer" });
    await user.click(screen.getByRole("button", { name: "Ouvrir" }));
    expect(screen.getByRole("dialog", { name: "Supprimer ?" })).toHaveTextContent("Définitif.");
    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(true);
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("résout la promesse à false à l'annulation", async () => {
    const { onResult, user } = setup({ cancelLabel: "Garder" });
    await user.click(screen.getByRole("button", { name: "Ouvrir" }));
    await user.click(screen.getByRole("button", { name: "Garder" }));
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(false);
    });
  });

  it("garde la boîte ouverte pendant l'action puis la ferme après succès", async () => {
    let finish: () => void = () => undefined;
    const action = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { onResult, user } = setup({ action, destructive: true });
    await user.click(screen.getByRole("button", { name: "Ouvrir" }));
    await user.click(screen.getByRole("button", { name: "Confirmer" }));
    expect(action).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Annuler" })).toBeDisabled();
    finish();
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(true);
    });
  });

  it("affiche l'erreur de l'action, puis permet de réessayer", async () => {
    const action = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("réseau"))
      .mockResolvedValueOnce(undefined);
    const { onResult, user } = setup({ action, errorTitle: "Suppression impossible" });
    await user.click(screen.getByRole("button", { name: "Ouvrir" }));
    await user.click(screen.getByRole("button", { name: "Confirmer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Suppression impossible");
    expect(onResult).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Confirmer" }));
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(true);
    });
    expect(action).toHaveBeenCalledTimes(2);
  });

  it("annule la demande en cours si une autre est ouverte", async () => {
    const results: boolean[] = [];
    function Double(): ReactElement {
      const { confirm, dialog } = useConfirm();
      const open = (title: string) => void confirm({ title }).then((r) => results.push(r));
      return (
        <>
          <button
            type="button"
            onClick={() => {
              open("A ?");
              open("B ?");
            }}
          >
            Deux
          </button>
          {dialog}
        </>
      );
    }
    const user = userEvent.setup();
    render(<Double />);
    await user.click(screen.getByRole("button", { name: "Deux" }));
    expect(screen.getByRole("dialog", { name: "B ?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirmer" }));
    await waitFor(() => {
      expect(results).toEqual([false, true]);
    });
  });
});
