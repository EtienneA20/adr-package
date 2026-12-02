import { formatBytes } from "@etiennea20/adr-misc";
import { IconButton, List, ListItem, ListItemText } from "@mui/material";
import type { ReactElement } from "react";

import { CloseIcon } from "../../icons";

/**
 * Liste des fichiers choisis (nom et taille), chacun avec un bouton pour le retirer.
 *
 * @param props - Fichiers, état et gestionnaire de retrait.
 * @returns La liste, ou rien si elle est vide.
 * @internal
 */
export function FileList(props: {
  files: readonly File[];
  disabled: boolean;
  onRemove: (index: number) => void;
}): ReactElement | null {
  if (props.files.length === 0) return null;
  return (
    <List dense disablePadding>
      {props.files.map((file, index) => (
        <ListItem
          key={`${file.name}-${String(file.lastModified)}-${String(index)}`}
          disableGutters
          secondaryAction={
            <IconButton
              edge="end"
              aria-label={`Retirer ${file.name}`}
              disabled={props.disabled}
              onClick={() => {
                props.onRemove(index);
              }}
            >
              <CloseIcon />
            </IconButton>
          }
        >
          <ListItemText primary={file.name} secondary={formatBytes(file.size)} />
        </ListItem>
      ))}
    </List>
  );
}
