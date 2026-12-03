import { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DownloadButton } from "./download-button";

describe("DownloadButton", () => {
  it("lance le téléchargement et se désactive pendant la requête", async () => {
    const user = userEvent.setup();
    let finish: () => void = () => undefined;
    const onDownload = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(<DownloadButton onDownload={onDownload}>Exporter en CSV</DownloadButton>);
    const button = screen.getByRole("button", { name: "Exporter en CSV" });
    await user.click(button);
    expect(button).toBeDisabled();
    finish();
    await waitFor(() => {
      expect(button).toBeEnabled();
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("explique un export trop volumineux avec un conseil", async () => {
    const user = userEvent.setup();
    const error = new ApiRequestError({
      type: "about:blank",
      title: "Requête invalide",
      status: 400,
      detail: "L'export dépasse 50 000 lignes.",
      code: "EXPORT_LIMIT_EXCEEDED",
      requestId: "req-3",
    });
    render(
      <DownloadButton onDownload={() => Promise.reject(error)} limitHint="Filtrez par année." />,
    );
    await user.click(screen.getByRole("button", { name: "Exporter" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Export trop volumineux");
    expect(alert).toHaveTextContent("L'export dépasse 50 000 lignes.");
    expect(screen.getByText("Filtrez par année.")).toBeInTheDocument();
  });

  it("affiche une erreur générique et l'efface au nouvel essai", async () => {
    const user = userEvent.setup();
    const onDownload = vi
      .fn()
      .mockRejectedValueOnce(new Error("réseau"))
      .mockResolvedValueOnce(undefined);
    render(<DownloadButton onDownload={onDownload}>Exporter</DownloadButton>);
    await user.click(screen.getByRole("button", { name: "Exporter" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Le téléchargement a échoué");
    await user.click(screen.getByRole("button", { name: "Exporter" }));
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });
});
