import { Typography } from "@mui/material";
import type { ReactElement } from "react";

/**
 * Raison d'un refus, sous le champ ou les boutons concernés. Elle n'a pas de rôle d'alerte :
 * `useGuardedAction` l'a déjà annoncée dans la région vocale de l'éditeur.
 *
 * @param props - Message, ou `undefined` quand rien n'est refusé.
 * @returns Le texte, ou rien.
 * @internal
 */
export function RefusalText({
  message,
}: {
  readonly message: string | undefined;
}): ReactElement | null {
  if (message === undefined) return null;
  return (
    <Typography variant="body2" color="error">
      {message}
    </Typography>
  );
}
