import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CopyableText } from "./copyable-text";

describe("CopyableText", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("affiche le texte et un bouton de copie nommé", () => {
    render(<CopyableText text="req-42" label="Copier la référence" />);
    expect(screen.getByText("req-42")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copier la référence" })).toBeInTheDocument();
  });

  it("affiche children à la place du texte copié", () => {
    render(<CopyableText text="FR7630006000011234567890189">FR76 3000 6000…</CopyableText>);
    expect(screen.getByText("FR76 3000 6000…")).toBeInTheDocument();
    expect(screen.queryByText("FR7630006000011234567890189")).not.toBeInTheDocument();
  });

  it("copie le texte, appelle onCopy et annonce la réussite", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(<CopyableText text="req-42" onCopy={onCopy} />);
    await user.click(screen.getByRole("button", { name: "Copier" }));
    await expect(navigator.clipboard.readText()).resolves.toBe("req-42");
    expect(onCopy).toHaveBeenCalledWith("req-42");
    expect(screen.getByRole("status")).toHaveTextContent("Copié");
  });

  it("annonce l'échec si le presse-papiers refuse la copie", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("refus"));
    const onCopy = vi.fn();
    render(<CopyableText text="req-42" onCopy={onCopy} />);
    await user.click(screen.getByRole("button", { name: "Copier" }));
    expect(screen.getByRole("status")).toHaveTextContent("Copie impossible");
    expect(onCopy).not.toHaveBeenCalled();
  });

  it("efface la confirmation après deux secondes", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    render(<CopyableText text="req-42" copiedLabel="Référence copiée" />);
    await user.click(screen.getByRole("button", { name: "Copier" }));
    expect(screen.getByRole("status")).toHaveTextContent("Référence copiée");
    // Dans `act`, pour que React rende la remise à zéro déclenchée par la minuterie.
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("n'impose pas la police à chasse fixe si monospace vaut false", () => {
    render(<CopyableText text="Dossier 12" monospace={false} />);
    expect(screen.getByText("Dossier 12")).not.toHaveStyle({ fontFamily: "ui-monospace" });
  });
});
