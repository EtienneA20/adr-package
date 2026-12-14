import { z } from "zod";

/**
 * Messages d'erreur Zod en français, passés à chaque analyse (`safeParse(input, { error })`)
 * plutôt qu'installés par `z.config` : la configuration globale de l'application reste
 * intacte.
 *
 * @internal
 */
export const frenchError = z.locales.fr().localeError;
