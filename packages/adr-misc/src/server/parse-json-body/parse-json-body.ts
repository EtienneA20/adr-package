import type { z } from "zod";

import { EApiErrorCode } from "../../contract";
import { createApiError } from "../create-api-error";
import { validationError } from "../validation-error";

/**
 * Lit le corps JSON d'une requête et le valide avec un schéma zod.
 *
 * À utiliser au début d'une route d'écriture (`POST`, `PUT`, `PATCH`) enveloppée par
 * `withApiHandler` : les erreurs levées deviennent les réponses attendues par le front
 * (`applyApiErrorToForm` d'adr-react pose les problèmes sur les champs).
 *
 * @typeParam TSchema - Schéma zod du corps.
 * @param request - Requête reçue.
 * @param schema - Schéma du corps (ses transformations s'appliquent).
 * @returns Les données validées (sortie du schéma).
 * @throws {@link ApiRequestError} 400 `BAD_REQUEST` si le corps n'est pas un JSON valide,
 * 400 `VALIDATION_FAILED` (un problème par champ) si le schéma le refuse.
 * @example
 * ```ts
 * export const POST = withApiHandler(async (request: Request) => {
 *   const input = await parseJsonBody(request, createTodoSchema);
 *   return Response.json(await createTodo(input), { status: 201 });
 * });
 * ```
 * @since 0.6.0
 */
export async function parseJsonBody<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
): Promise<z.output<TSchema>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw createApiError(400, EApiErrorCode.BAD_REQUEST, "Corps JSON invalide", {
      detail: "Le corps de la requête doit être un document JSON valide.",
    });
  }
  const result = await schema.safeParseAsync(body);
  if (!result.success) throw validationError(result.error.issues);
  return result.data;
}
