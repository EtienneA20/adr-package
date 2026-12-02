import { describe, expect, it } from "vitest";
import { z } from "zod";

import { type IStandardSchema, standardSchemaResolver } from "./standard-schema-resolver";

// Options de react-hook-form inutilisées par le résolveur.
const options = {} as never;

const bookSchema = z
  .object({
    title: z.string().trim().min(1, "Le titre est obligatoire."),
    pageCount: z.coerce.number().int().min(1, "Au moins une page."),
    authors: z.array(z.object({ name: z.string().min(1, "Nom requis") })),
  })
  .refine((book) => book.title !== "Interdit", { message: "Titre refusé." });

describe("standardSchemaResolver", () => {
  it("renvoie les valeurs transformées par le schéma quand elles sont valides", async () => {
    const result = await standardSchemaResolver(bookSchema)(
      { title: "  Dune ", pageCount: "412", authors: [{ name: "Frank Herbert" }] },
      undefined,
      options,
    );
    expect(result).toEqual({
      values: { title: "Dune", pageCount: 412, authors: [{ name: "Frank Herbert" }] },
      errors: {},
    });
  });

  it("pose chaque problème sur son chemin, avec des tableaux pour les index", async () => {
    const result = await standardSchemaResolver(bookSchema)(
      { title: "", pageCount: "0", authors: [{ name: "Ok" }, { name: "" }] },
      undefined,
      options,
    );
    expect(result.values).toEqual({});
    expect(result.errors).toMatchObject({
      title: { type: "validation", message: "Le titre est obligatoire." },
      pageCount: { message: "Au moins une page." },
    });
    const authors = (result.errors as { authors: unknown[] }).authors;
    expect(Array.isArray(authors)).toBe(true);
    expect(authors[1]).toEqual({ name: { type: "validation", message: "Nom requis" } });
  });

  it("pose un problème sans chemin sur l'erreur globale", async () => {
    const result = await standardSchemaResolver(bookSchema)(
      { title: "Interdit", pageCount: 1, authors: [] },
      undefined,
      options,
    );
    expect(result.errors).toEqual({ root: { type: "validation", message: "Titre refusé." } });
  });

  it("garde le premier problème d'un même champ et accepte les segments { key }", async () => {
    const schema: IStandardSchema<Record<string, unknown>> = {
      "~standard": {
        version: 1,
        vendor: "test",
        validate: () => ({
          issues: [
            { message: "Premier", path: [{ key: "code" }] },
            { message: "Second", path: ["code"] },
          ],
        }),
      },
    };
    const result = await standardSchemaResolver(schema)({}, undefined, options);
    expect(result.errors).toEqual({ code: { type: "validation", message: "Premier" } });
  });
});
