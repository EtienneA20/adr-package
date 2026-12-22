import { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { describe, expect, it } from "vitest";

import type { HttpWriteMethod } from "../../http-shared";
import { httpSnackbarMessage } from "./http-snackbar-message";

/**
 * Texte d'une réussite.
 *
 * @param data - Corps de la réponse.
 * @param method - Méthode.
 * @returns Le texte.
 */
function success(data: unknown, method: HttpWriteMethod = "post"): string | null {
  return httpSnackbarMessage({ ok: true, method, url: "/livres", status: 200, data });
}

/**
 * Texte d'un échec.
 *
 * @param error - Erreur.
 * @returns Le texte.
 */
function failure(error: unknown): string | null {
  return httpSnackbarMessage({ ok: false, method: "post", url: "/livres", error });
}

const PROBLEM = { type: "about:blank", title: "Accès refusé", status: 403, code: "FORBIDDEN" };

describe("httpSnackbarMessage", () => {
  it("affiche le message du back après une réussite", () => {
    expect(success({ message: "Livre créé", statusCode: 201 })).toBe("Livre créé");
  });

  it.each([
    ["post", "Enregistrement réussi."],
    ["put", "Modification réussie."],
    ["patch", "Modification réussie."],
    ["delete", "Suppression réussie."],
  ] as const)("sans message, affiche le texte de la méthode %s", (method, text) => {
    expect(success({ id: 1 }, method)).toBe(text);
    expect(success(undefined, method)).toBe(text);
    expect(success({ message: "  " }, method)).toBe(text);
  });

  it("prend le detail de l'erreur d'API, sinon son titre", () => {
    expect(failure(new ApiRequestError({ ...PROBLEM, detail: "Prêt déjà rendu" }))).toBe(
      "Prêt déjà rendu",
    );
    expect(failure(new ApiRequestError(PROBLEM))).toBe("Accès refusé");
  });

  it("préfère le message d'un corps qui n'est pas au format d'API", () => {
    const withBody = (message: unknown): ApiRequestError =>
      new ApiRequestError(PROBLEM, { cause: { response: { data: { message } } } });
    expect(failure(withBody("Quota atteint"))).toBe("Quota atteint");
    expect(failure(withBody(["Titre vide.", "Année invalide."]))).toBe(
      "Titre vide. Année invalide.",
    );
  });

  it("n'affiche ni les erreurs de champ ni les annulations", () => {
    const issues = [{ path: "title", message: "Le titre est obligatoire." }];
    expect(failure(new ApiRequestError({ ...PROBLEM, errors: issues }))).toBeNull();
    expect(failure({ isAxiosError: true, code: "ERR_CANCELED" })).toBeNull();
  });

  it("distingue une panne réseau d'une erreur inattendue", () => {
    expect(failure({ isAxiosError: true, code: "ERR_NETWORK" })).toMatch(/pas pu être joint/);
    expect(failure(new TypeError("x is undefined"))).toMatch(/inattendue/);
    expect(failure("échec")).toMatch(/inattendue/);
  });
});
