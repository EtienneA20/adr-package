import { screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RHFFileField } from "../../form-file";
import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";
import { RHFDraftAlert } from "./rhf-draft-alert";

const KEY = "adr-draft:livre";

const fields = (
  <>
    <RHFDraftAlert />
    <RHFTextField name="title" label="Titre" />
  </>
);

/**
 * Enregistre un brouillon comme le ferait une visite précédente.
 *
 * @param values - Valeurs du brouillon.
 */
function seedDraft(values: object): void {
  localStorage.setItem(KEY, JSON.stringify({ savedAt: "2026-12-03T13:05:00.000Z", values }));
}

describe("RHFDraftAlert", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("n'affiche rien sans brouillon", () => {
    renderInForm(fields, { defaultValues: { title: "" }, formProps: { draft: { key: "livre" } } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("propose le brouillon retrouvé et le restaure", async () => {
    seedDraft({ title: "Brouillon" });
    const { user } = renderInForm(fields, {
      defaultValues: { title: "" },
      formProps: { draft: { key: "livre" } },
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Un brouillon enregistré le .+ a été retrouvé/,
    );
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("");
    await user.click(screen.getByRole("button", { name: "Restaurer" }));
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("Brouillon");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("supprime le brouillon ignoré", async () => {
    seedDraft({ title: "Brouillon" });
    const { user } = renderInForm(
      <>
        <RHFDraftAlert message="Reprendre ?" restoreLabel="Reprendre" discardLabel="Non merci" />
        <RHFTextField name="title" label="Titre" />
      </>,
      { defaultValues: { title: "" }, formProps: { draft: { key: "livre" } } },
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Reprendre ?");
    await user.click(screen.getByRole("button", { name: "Non merci" }));
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("");
  });

  it("restaure directement le brouillon en mode auto", () => {
    seedDraft({ title: "Brouillon" });
    renderInForm(fields, {
      defaultValues: { title: "" },
      formProps: { draft: { key: "livre", restore: "auto" } },
    });
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("Brouillon");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("enregistre la saisie puis efface le brouillon après un envoi réussi", async () => {
    const { user, onSubmit } = renderInForm(fields, {
      defaultValues: { title: "" },
      formProps: { draft: { key: "livre", debounceMs: 0 } },
    });
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "Dune");
    await waitFor(() => {
      expect(localStorage.getItem(KEY)).toContain('"title":"Dune"');
    });
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled();
    });
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("n'enregistre pas les fichiers choisis", async () => {
    const { user } = renderInForm(
      <>
        <RHFTextField name="title" label="Titre" />
        <RHFFileField name="files" label="Fichiers" multiple />
      </>,
      {
        defaultValues: { title: "", files: [] },
        formProps: { draft: { key: "livre", debounceMs: 0 } },
      },
    );
    const input = document.querySelector<HTMLInputElement>("input[type=file]");
    if (!input) throw new Error("Champ fichier absent");
    await user.upload(input, new File(["x"], "a.txt", { type: "text/plain" }));
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "D");
    await waitFor(() => {
      expect(localStorage.getItem(KEY)).toContain('"files":[]');
    });
  });

  it("n'enregistre rien en mode consultation", async () => {
    const { user } = renderInForm(fields, {
      defaultValues: { title: "" },
      formProps: { draft: { key: "livre", debounceMs: 0 }, mode: "view" },
    });
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "Dune");
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("ignore un brouillon illisible", () => {
    localStorage.setItem(KEY, "{pas du json");
    renderInForm(fields, { defaultValues: { title: "" }, formProps: { draft: { key: "livre" } } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("continue la saisie quand le stockage refuse l'enregistrement", async () => {
    const setItem = vi.fn(() => {
      throw new DOMException("Quota dépassé", "QuotaExceededError");
    });
    const storage = { getItem: () => null, setItem, removeItem: vi.fn() } as unknown as Storage;
    const { user } = renderInForm(fields, {
      defaultValues: { title: "" },
      formProps: { draft: { key: "livre", debounceMs: 0, storage } },
    });
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "Dune");
    await waitFor(() => {
      expect(setItem).toHaveBeenCalled();
    });
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("Dune");
  });

  it("désactive le brouillon quand le navigateur refuse l'accès au stockage", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Accès refusé", "SecurityError");
    });
    renderInForm(fields, { defaultValues: { title: "" }, formProps: { draft: { key: "livre" } } });
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("");
  });
});
