import { interpolate } from "@etiennea20/adr-misc";
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import type { ReactElement } from "react";

import { ErrorIcon, WarningIcon } from "../../mui-icons";
import { PanelSection, useIssueGroups } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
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
 * @param props - Voir {@link IShapePanelProps}.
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
export function ValidationPanel({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const { setSelection } = useSelection();
  const issues = useIssueGroups(document);
  const names = new Map(document.parts.map((part) => [part.id, part]));
  return (
    <PanelSection title={locale.validation.title} sx={sx}>
      {issues.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.validation.empty}
        </Typography>
      ) : (
        <List dense disablePadding>
          {issues.map(({ issue, count }, index) => {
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
                    secondary={[
                      interpolate(locale.validation.part, { name: part?.name ?? issue.partId }),
                      ...(count > 1 ? [interpolate(locale.validation.places, { count })] : []),
                    ].join(" · ")}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      )}
    </PanelSection>
  );
}
