import { interpolate } from "@etiennea20/adr-misc";
import { TitledSection } from "@etiennea20/adr-react/mui";
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import { type ReactElement, useMemo } from "react";

import { validateDocument } from "../../document";
import { ErrorIcon, WarningIcon } from "../../mui-icons";
import { useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeDocument } from "../../react";
import { ESelectionKind } from "../../selection";
import { EIssueSeverity } from "../../validate";

/**
 * Panneau des problèmes du document (`validateDocument`) : contours qui se croisent, trous
 * hors de leur contour, cotes cassées… Chaque problème indique sa gravité (erreur ou
 * avertissement, en texte et non par la seule couleur) et sa pièce ; le choisir sélectionne
 * cette pièce au canevas, où le problème est aussi marqué. Recalculé à chaque modification.
 * À placer sous un `ShapeEditorProvider`.
 *
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <ValidationPanel />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function ValidationPanel(): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const { setSelection } = useSelection();
  const issues = useMemo(() => validateDocument(document), [document]);
  const names = new Map(document.parts.map((part) => [part.id, part]));
  return (
    <TitledSection size="small" title={locale.validation.title}>
      {issues.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.validation.empty}
        </Typography>
      ) : (
        <List dense disablePadding>
          {issues.map((issue, index) => {
            const part = names.get(issue.partId);
            const error = issue.severity === EIssueSeverity.ERROR;
            const severity = error ? locale.validation.error : locale.validation.warning;
            return (
              <ListItem key={`${issue.partId}-${issue.code}-${String(index)}`} disablePadding>
                <ListItemButton
                  disabled={part?.locked !== false}
                  onClick={() => {
                    setSelection([{ kind: ESelectionKind.PART, partId: issue.partId }]);
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    {error ? (
                      <ErrorIcon fontSize="small" color="error" />
                    ) : (
                      <WarningIcon fontSize="small" color="warning" />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={`${severity} : ${issue.message}`}
                    secondary={interpolate(locale.validation.part, {
                      name: part?.name ?? issue.partId,
                    })}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      )}
    </TitledSection>
  );
}
