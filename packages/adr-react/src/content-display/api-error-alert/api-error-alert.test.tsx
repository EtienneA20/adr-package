import { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ApiErrorAlert } from "./api-error-alert";

const validationError = new ApiRequestError({
  type: "about:blank",
  title: "Requête invalide",
  status: 400,
  detail: "Certains champs sont invalides.",
  code: "VALIDATION_FAILED",
  errors: [
    { path: "title", message: "Le titre est obligatoire." },
    { path: "", message: "Le livre existe déjà." },
  ],
  requestId: "req-42",
});

describe("ApiErrorAlert", () => {
  it("affiche le titre, le détail et les problèmes d'une erreur d'API", () => {
    render(<ApiErrorAlert error={validationError} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Requête invalide");
    expect(alert).toHaveTextContent("Certains champs sont invalides.");
    expect(screen.getByRole("list")).toHaveTextContent("title : Le titre est obligatoire.");
    expect(screen.getByRole("list")).toHaveTextContent("Le livre existe déjà.");
  });

  it("affiche la référence de l'erreur avec un bouton de copie", async () => {
    const user = userEvent.setup();
    render(<ApiErrorAlert error={validationError} />);
    expect(screen.getByText("req-42")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Copier la référence de l'erreur" }));
    await expect(navigator.clipboard.readText()).resolves.toBe("req-42");
  });

  it("masque les problèmes si showIssues vaut false", () => {
    render(<ApiErrorAlert error={validationError} showIssues={false} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("remplace le titre par celui fourni", () => {
    render(<ApiErrorAlert error={validationError} title="Impossible d'enregistrer le livre" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Impossible d'enregistrer le livre");
    expect(screen.getByRole("alert")).not.toHaveTextContent("Requête invalide");
  });

  it("affiche un message générique pour une erreur qui n'est pas une erreur d'API", () => {
    render(<ApiErrorAlert error={new TypeError("Cannot read properties of undefined")} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Une erreur est survenue");
    expect(alert).not.toHaveTextContent("Cannot read");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("n'affiche ni détail ni référence absents", () => {
    const error = new ApiRequestError({
      type: "about:blank",
      title: "Accès refusé",
      status: 403,
      code: "FORBIDDEN",
    });
    render(<ApiErrorAlert error={error} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/^Accès refusé$/);
  });

  it("propose de réessayer", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ApiErrorAlert error={validationError} onRetry={onRetry} retryLabel="Recharger" />);
    await user.click(screen.getByRole("button", { name: "Recharger" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
