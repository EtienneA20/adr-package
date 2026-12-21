import { interpolate } from "@etiennea20/adr-misc";
import { Box, Tab, Tabs, Typography } from "@mui/material";
import { type ReactElement, type ReactNode, useId, useState } from "react";

import type { IMaterialCatalog } from "../../material";
import { MaterialPanel } from "../../mui-material";
import {
  AnchorInspector,
  ArrangePanel,
  DimensionPanel,
  GridPanel,
  PartList,
  ReferenceImagePanel,
  SelectionInspector,
  ValidationPanel,
} from "../../mui-panels";
import { PanelFold, useIssueGroups } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { VolumePanel } from "../../mui-volume";
import { EEditorTool, useSelection, useShapeDocument, useTool } from "../../react";
import { ESelectionKind } from "../../selection";

/**
 * Onglets des réglages : ce qui est sélectionné, ou le document entier.
 *
 * @internal
 */
export type TSettingsTab = "selection" | "document";

/**
 * Onglet montré. Choisir l'outil de calibration ouvre « Document », où se saisit la distance.
 *
 * @returns L'onglet et son changement.
 * @internal
 */
export function useSettingsTab(): readonly [TSettingsTab, (tab: TSettingsTab) => void] {
  const { tool } = useTool();
  const [tab, setTab] = useState<TSettingsTab>("selection");
  const [seen, setSeen] = useState(tool);
  if (tool !== seen) {
    setSeen(tool);
    if (tool === EEditorTool.CALIBRATE) setTab("document");
  }
  return [tab, setTab];
}

/** Panneaux ouverts ou fermés par l'utilisateur, retenus d'une sélection à l'autre. */
type TMemory = Map<string, boolean>;

/**
 * Réglages de la sélection ; sans sélection, la liste des pièces pour en choisir une.
 *
 * @param props - Catalogue de matériaux et panneaux retenus.
 * @returns Les panneaux.
 */
function SelectionPanels({
  catalog,
  memory,
}: {
  readonly catalog: IMaterialCatalog | undefined;
  readonly memory: TMemory;
}): ReactElement {
  const locale = useShapeUiLocale().layout;
  const { selection } = useSelection();
  if (selection.length === 0) {
    return (
      <PanelFold open memory={memory}>
        <Typography variant="body2" sx={{ p: 2, color: "text.secondary" }}>
          {locale.pick}
        </Typography>
        <PartList />
        <DimensionPanel />
      </PanelFold>
    );
  }
  const [item] = selection;
  const several = selection.length > 1;
  const anchor = !several && item?.kind !== ESelectionKind.PART;
  return (
    <>
      <PanelFold open memory={memory}>
        <SelectionInspector />
        {anchor && <AnchorInspector />}
        <DimensionPanel />
        <VolumePanel />
      </PanelFold>
      <PanelFold open={false} memory={memory}>
        {catalog && <MaterialPanel catalog={catalog} />}
      </PanelFold>
      {/* Aligner et répartir servent dès que plusieurs éléments sont choisis. */}
      <PanelFold key={String(several)} open={several} memory={memory}>
        <ArrangePanel />
      </PanelFold>
    </>
  );
}

/**
 * Réglages du document : pièces, problèmes, grille et calques de référence.
 *
 * @param props - Panneaux retenus.
 * @returns Les panneaux.
 */
function DocumentPanels({ memory }: { readonly memory: TMemory }): ReactElement {
  const { document } = useShapeDocument();
  const referenced = document.references.length > 0;
  return (
    <>
      <PanelFold open memory={memory}>
        <PartList />
        <ValidationPanel />
      </PanelFold>
      <PanelFold open={false} memory={memory}>
        <GridPanel />
      </PanelFold>
      {/* Un calque présent se règle ou se calibre ici : son panneau s'ouvre avec lui. */}
      <PanelFold key={String(referenced)} open={referenced} memory={memory}>
        <ReferenceImagePanel />
      </PanelFold>
    </>
  );
}

/**
 * Titre de l'onglet du document, avec le nombre de problèmes.
 *
 * @returns Le titre.
 */
function DocumentTabLabel(): ReactElement {
  const locale = useShapeUiLocale().layout;
  const { document } = useShapeDocument();
  const count = useIssueGroups(document).length;
  return (
    <Box component="span" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      {locale.documentTab}
      {count > 0 && (
        <Box
          component="span"
          role="img"
          aria-label={interpolate(locale.issues, { count })}
          sx={{
            minWidth: 20,
            px: 0.75,
            borderRadius: 999,
            border: 1,
            borderColor: "error.main",
            color: "error.main",
            fontSize: "0.75rem",
            lineHeight: "18px",
          }}
        >
          {count}
        </Box>
      )}
    </Box>
  );
}

/**
 * Réglages de `ShapeEditor`, en deux onglets de panneaux repliables : « Pièce » suit la
 * sélection et ne montre que ce qui la concerne, « Document » réunit le reste.
 *
 * @param props - Onglet, changement et catalogue de matériaux.
 * @returns Les réglages.
 * @internal
 */
export function EditorSettings(props: {
  readonly tab: TSettingsTab;
  readonly onTabChange: (tab: TSettingsTab) => void;
  readonly catalog: IMaterialCatalog | undefined;
}): ReactNode {
  const { tab, onTabChange, catalog } = props;
  const locale = useShapeUiLocale().layout;
  const [memory] = useState<TMemory>(() => new Map());
  const id = useId();
  return (
    <>
      <Tabs
        value={tab}
        variant="fullWidth"
        aria-label={locale.settings}
        onChange={(_event, next: TSettingsTab) => {
          onTabChange(next);
        }}
        sx={{ position: "sticky", top: 0, zIndex: 1, bgcolor: "background.paper" }}
      >
        <Tab
          value="selection"
          label={locale.selectionTab}
          id={`${id}-selection`}
          aria-controls={`${id}-panel`}
          sx={{ textTransform: "none" }}
        />
        <Tab
          value="document"
          label={<DocumentTabLabel />}
          id={`${id}-document`}
          aria-controls={`${id}-panel`}
          sx={{ textTransform: "none" }}
        />
      </Tabs>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${tab}`}>
        {tab === "selection" ? (
          <SelectionPanels catalog={catalog} memory={memory} />
        ) : (
          <DocumentPanels memory={memory} />
        )}
      </div>
    </>
  );
}
