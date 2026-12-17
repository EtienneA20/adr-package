import { act, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import type { IExportedFile, IExportFormat } from "../export-format";
import { ExportMenu } from "./export-menu";

describe("ExportMenu", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ouvre le menu des formats et passe le fichier à onExport", async () => {
    const exported: IExportedFile[] = [];
    const { user } = renderInEditor(
      <ExportMenu fileName="plaque" onExport={(file) => exported.push(file)} />,
    );
    const button = screen.getByRole("button", { name: "Exporter" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("menuitem", { name: "SVG à l'échelle 1:1" }));
    expect(exported[0]?.name).toBe("plaque.svg");
    expect(exported[0]?.blob.type).toBe("image/svg+xml");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("télécharge par défaut, et garde un Blob produit par le format", async () => {
    const createObjectURL = vi.fn(() => "blob:fichier");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL, revokeObjectURL }));
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const blob = new Blob(["DXF"], { type: "application/dxf" });
    const format = {
      id: "dxf",
      label: "DXF",
      extension: "dxf",
      mimeType: "application/dxf",
      write: () => blob,
    };
    const { user } = renderInEditor(<ExportMenu formats={[format]} />);
    await user.click(screen.getByRole("button", { name: "Exporter" }));
    await user.click(screen.getByRole("menuitem", { name: "DXF" }));
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(click).toHaveBeenCalledOnce();
    expect(click.mock.contexts[0]).toHaveAttribute("download", "forme.dxf");
    // `downloadBlob` ne révoque l'URL qu'après le début du téléchargement (40 s).
    expect(revokeObjectURL).not.toHaveBeenCalled();
  });

  it("attend un export asynchrone, bouton occupé, et annonce sa fin", async () => {
    const exported: IExportedFile[] = [];
    let finish: (content: string) => void = () => undefined;
    const format: IExportFormat = {
      id: "lent",
      label: "Lent",
      extension: "txt",
      mimeType: "text/plain",
      write: () =>
        new Promise<string>((resolve) => {
          finish = resolve;
        }),
    };
    const { user, store } = renderInEditor(
      <ExportMenu formats={[format]} onExport={(file) => exported.push(file)} />,
    );
    await user.click(screen.getByRole("button", { name: "Exporter" }));
    await user.click(screen.getByRole("menuitem", { name: "Lent" }));
    const button = screen.getByRole("button", { name: "Exporter" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(store.getState().announcement).toBe("Export Lent en cours…");
    await act(async () => {
      finish("contenu");
      await Promise.resolve();
    });
    expect(button).toBeEnabled();
    expect(exported[0]?.blob.type).toBe("text/plain");
    expect(store.getState().announcement).toBe("Fichier forme.txt prêt.");
  });

  it("annonce l'échec d'un export", async () => {
    const failing = (label: string, error: unknown): IExportFormat => ({
      id: label,
      label,
      extension: "txt",
      mimeType: "text/plain",
      // Un format tiers peut rejeter autre chose qu'une Error : le message reste lisible.
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
      write: () => Promise.reject(error),
    });
    const onExport = vi.fn();
    const formats = [failing("Disque", new Error("disque plein")), failing("Réseau", "réseau")];
    const { user, store } = renderInEditor(<ExportMenu formats={formats} onExport={onExport} />);
    for (const [label, message] of [
      ["Disque", "disque plein"],
      ["Réseau", "réseau"],
    ] as const) {
      await user.click(screen.getByRole("button", { name: "Exporter" }));
      await user.click(screen.getByRole("menuitem", { name: label }));
      await waitFor(() => {
        expect(store.getState().announcement).toBe(`Export impossible : ${message}`);
      });
    }
    expect(onExport).not.toHaveBeenCalled();
  });
});
