import { z } from "zod";

import type { IHistory } from "../../history";
import { shapeCommandSchema } from "../command-schema";

/** Entrée de l'historique. */
const historyEntrySchema = z.object({
  commands: z.array(shapeCommandSchema),
  inverses: z.array(shapeCommandSchema),
  group: z.string().optional(),
  label: z.string().optional(),
});

/**
 * Schéma d'un historique (`IHistory`), pour relire celui sauvegardé avec un brouillon. La
 * concordance avec le document se vérifie à l'usage : `undo` et `redo` lèvent l'erreur
 * d'une commande qui ne s'applique pas.
 *
 * @example
 * ```ts
 * const history = historySchema.parse(JSON.parse(draft.history));
 * ```
 * @since 0.1.0
 */
export const historySchema: z.ZodType<IHistory> = z.object({
  past: z.array(historyEntrySchema),
  future: z.array(historyEntrySchema),
  limit: z.int().min(1),
});
