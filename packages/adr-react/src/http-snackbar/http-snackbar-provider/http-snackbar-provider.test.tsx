import { act, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { type ReactElement, useContext } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HttpNotifierContext, type HttpWriteOutcome } from "../../http-shared";
import { HttpSnackbarProvider, type IHttpSnackbarProviderProps } from "./http-snackbar-provider";

const CREATED = { ok: true, method: "post", url: "/livres", status: 201, data: {} } as const;
const REMOVED = { ...CREATED, method: "delete", status: 204, data: undefined } as const;
const FAILED = { ok: false, method: "post", url: "/livres", error: new Error("panne") } as const;
const TOP_LEFT = { vertical: "top", horizontal: "left" } as const;

/**
 * Rend le fournisseur et donne la main sur le résultat des écritures, comme le ferait un hook.
 *
 * @param props - Props du fournisseur.
 * @returns La fonction qui transmet un résultat.
 */
function renderProvider(
  props: Omit<IHttpSnackbarProviderProps, "children"> = {},
): (outcome: HttpWriteOutcome) => void {
  let notifier: ((outcome: HttpWriteOutcome) => void) | undefined;
  function Probe(): ReactElement {
    notifier = useContext(HttpNotifierContext);
    return <p>Contenu</p>;
  }
  render(
    <HttpSnackbarProvider {...props}>
      <Probe />
    </HttpSnackbarProvider>,
  );
  return (outcome) => {
    act(() => {
      notifier?.(outcome);
    });
  };
}

/**
 * Laisse passer du temps.
 *
 * @param ms - Durée.
 */
async function wait(ms: number): Promise<void> {
  await act(() => vi.advanceTimersByTimeAsync(ms));
}

describe("HttpSnackbarProvider", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("affiche le message du back en vert, pendant 4 s", async () => {
    const notify = renderProvider();
    expect(screen.getByText("Contenu")).toBeInTheDocument();
    notify({ ...CREATED, data: { message: "Livre créé" } });
    const message = screen.getByRole("status");
    expect(message).toHaveTextContent("Livre créé");
    expect(message).toHaveClass("MuiAlert-colorSuccess");
    await wait(3500);
    expect(screen.getByRole("status")).toBeInTheDocument();
    await wait(1000);
    await waitFor(() => {
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  it("affiche l'échec en rouge, pendant 6 s", async () => {
    const notify = renderProvider();
    notify(FAILED);
    const message = screen.getByRole("alert");
    expect(message).toHaveTextContent("Une erreur inattendue s'est produite.");
    expect(message).toHaveClass("MuiAlert-colorError");
    await wait(5500);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await wait(1000);
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  it("accepte d'autres durées, ou une durée illimitée", async () => {
    const notify = renderProvider({ successDuration: null, errorDuration: 1000 });
    notify(REMOVED);
    notify(FAILED);
    await wait(1500);
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
    await wait(60_000);
    expect(screen.getByRole("status")).toHaveTextContent("Suppression réussie.");
  });

  it("laisse getMessage choisir le texte, le taire ou garder celui par défaut", () => {
    const getMessage = vi
      .fn<NonNullable<IHttpSnackbarProviderProps["getMessage"]>>()
      .mockReturnValueOnce("Bienvenue")
      .mockReturnValueOnce(null)
      .mockReturnValueOnce(undefined);
    const notify = renderProvider({ getMessage, position: TOP_LEFT });
    notify(CREATED);
    notify(CREATED);
    notify(REMOVED);
    const texts = screen.getAllByRole("status").map((item) => item.textContent);
    expect(texts).toEqual(["Bienvenue", "Suppression réussie."]);
    expect(getMessage).toHaveBeenNthCalledWith(1, CREATED);
  });

  it("empile les messages jusqu'à la limite, sans cacher un échec", async () => {
    const notify = renderProvider({ maxVisible: 2 });
    notify(FAILED);
    notify(CREATED);
    notify(REMOVED);
    await waitFor(() => {
      expect(screen.getAllByRole("status")).toHaveLength(1);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Suppression réussie.");
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("ferme un message au bouton, un seul avec Échap, aucun au clic ailleurs", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const notify = renderProvider({ closeLabel: "Masquer", errorDuration: null });
    for (let count = 0; count < 3; count += 1) notify(FAILED);
    const [first] = screen.getAllByRole("alert");
    await user.click(within(first!).getByRole("button", { name: "Masquer" }));
    await waitFor(() => {
      expect(screen.getAllByRole("alert")).toHaveLength(2);
    });
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.getAllByRole("alert")).toHaveLength(1);
    });
    await user.click(screen.getByText("Contenu"));
    await wait(1000);
    expect(screen.getAllByRole("alert")).toHaveLength(1);
  });
});
