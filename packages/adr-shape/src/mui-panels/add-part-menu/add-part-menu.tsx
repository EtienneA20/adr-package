import { Button, Menu, MenuItem } from "@mui/material";
import { type ReactElement, useId, useState } from "react";

import { EShapeCommandType } from "../../command";
import {
  createCirclePath,
  createContour,
  createRectanglePath,
  createRegularPolygonPath,
} from "../../create";
import { createPart, documentBounds, freePlacement } from "../../document";
import { AddIcon } from "../../mui-icons";
import { useExecuteSafely } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import type { IPath } from "../../path";
import { EEditorTool, useShapeEditorStore } from "../../react";
import { ESelectionKind } from "../../selection";
import { vec2 } from "../../vector";

/** Côté ou diamètre d'une pièce ajoutée (mm). */
const SIZE = 40;

/** Écart avec le reste du document (mm). */
const GAP = 10;

/** Tracé de chaque forme, dans un carré posé sur l'origine. */
const SHAPES: readonly {
  readonly tool:
    typeof EEditorTool.RECTANGLE | typeof EEditorTool.CIRCLE | typeof EEditorTool.POLYGON;
  readonly path: (createId: () => string, sides: number) => IPath;
}[] = [
  {
    tool: EEditorTool.RECTANGLE,
    path: (createId) => createRectanglePath(vec2(0, 0), SIZE, SIZE, { createId }),
  },
  {
    tool: EEditorTool.CIRCLE,
    path: (createId) => createCirclePath(vec2(SIZE / 2, SIZE / 2), SIZE / 2, { createId }),
  },
  {
    tool: EEditorTool.POLYGON,
    path: (createId, sides) =>
      createRegularPolygonPath(vec2(SIZE / 2, SIZE / 2), SIZE / 2, sides, { createId }),
  },
];

/**
 * Menu « Ajouter une pièce » : un rectangle, un cercle ou un polygone, posé à droite du document
 * et sélectionné. Il remplace au clavier les outils de dessin du canevas.
 *
 * @returns Le bouton et son menu.
 * @internal
 */
export function AddPartMenu(): ReactElement {
  const locale = useShapeUiLocale();
  const store = useShapeEditorStore();
  const run = useExecuteSafely();
  const id = useId();
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const add =
    ({ tool, path }: (typeof SHAPES)[number]) =>
    () => {
      setTarget(null);
      const { editor, drawing } = store.getState();
      const bounds = documentBounds(editor.document);
      const position = bounds ? vec2(bounds.maxX + GAP, bounds.minY) : vec2(0, 0);
      const part = createPart(createContour(path(store.createId, drawing.polygonSides)), {
        id: store.createId(),
        name: locale.editor.shapes[tool],
        placement: freePlacement(position),
      });
      const command = { type: EShapeCommandType.ADD_PART, part };
      if (run(command, { label: locale.editor.actions.addPart }))
        store.setSelection([{ kind: ESelectionKind.PART, partId: part.id }]);
    };
  return (
    <>
      <Button
        size="small"
        variant="outlined"
        startIcon={<AddIcon />}
        aria-haspopup="menu"
        aria-expanded={target !== null}
        aria-controls={target ? id : undefined}
        sx={{ alignSelf: "flex-start" }}
        onClick={(event) => {
          setTarget(event.currentTarget);
        }}
      >
        {locale.parts.add}
      </Button>
      <Menu
        id={id}
        anchorEl={target}
        open={target !== null}
        onClose={() => {
          setTarget(null);
        }}
      >
        {SHAPES.map((shape) => (
          <MenuItem key={shape.tool} onClick={add(shape)}>
            {locale.editor.shapes[shape.tool]}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
