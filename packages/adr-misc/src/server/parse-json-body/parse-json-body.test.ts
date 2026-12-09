import { describe, expect, it } from "vitest";
import { z } from "zod";

import { ApiRequestError } from "../../contract";
import { parseJsonBody } from "./parse-json-body";

const createTodoSchema = z.object({
  title: z.string().trim().min(1, "Le titre est obligatoire."),
  done: z.boolean().default(false),
});

/**
 * Requête POST avec le corps donné.
 *
 * @param body - Corps brut.
 * @returns La requête.
 */
function post(body: string): Request {
  return new Request("https://api.test/todos", { method: "POST", body });
}

describe("parseJsonBody", () => {
  it("renvoie la sortie du schéma (transformations et valeurs par défaut)", async () => {
    await expect(parseJsonBody(post('{"title":"  Pain  "}'), createTodoSchema)).resolves.toEqual({
      title: "Pain",
      done: false,
    });
  });

  it("lève une 400 BAD_REQUEST pour un JSON invalide", async () => {
    const error = await parseJsonBody(post("{titre"), createTodoSchema).catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ApiRequestError);
    expect((error as ApiRequestError).problem).toMatchObject({
      status: 400,
      code: "BAD_REQUEST",
      title: "Corps JSON invalide",
    });
  });

  it("lève une 400 VALIDATION_FAILED avec un problème par champ", async () => {
    await expect(parseJsonBody(post('{"title":" "}'), createTodoSchema)).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_FAILED",
      issues: [{ path: "title", message: "Le titre est obligatoire." }],
    });
  });
});
