import { describe, expect, it } from "vitest";

import { EShapeCommandType, type ShapeCommand } from "../../command";
import { EDimensionDrive, EDimensionKind, findPart, freePlacement } from "../../document";
import { EAxis, EHandleSide } from "../../edit";
import { createMaterial } from "../../material";
import { EAnchorKind } from "../../path";
import { twoPartDocument } from "../../test-utils";
import { ELengthUnit } from "../../units";
import { vec2 } from "../../vector";
import { createExtrusion } from "../../volume";
import { shapeCommandSchema } from "./command-schema";

const document = twoPartDocument();
const a = findPart(document, "a");

/** Une commande de chaque type. */
const COMMANDS: readonly ShapeCommand[] = [
  { type: EShapeCommandType.SET_DISPLAY_UNIT, unit: ELengthUnit.INCH },
  { type: EShapeCommandType.SET_GRID, grid: { spacing: 5, subdivisions: 2 } },
  { type: EShapeCommandType.SET_DOCUMENT_METADATA, metadata: { titre: "x" } },
  { type: EShapeCommandType.ADD_PART, part: { ...a, id: "c" }, index: 0 },
  { type: EShapeCommandType.ADD_PART, part: { ...a, id: "c" } },
  { type: EShapeCommandType.REMOVE_PART, partId: "b" },
  { type: EShapeCommandType.MOVE_PART_IN_ORDER, partId: "a", index: 1 },
  { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" },
  { type: EShapeCommandType.SET_PART_METADATA, partId: "a", metadata: {} },
  { type: EShapeCommandType.SET_PLACEMENT, partId: "a", placement: freePlacement() },
  { type: EShapeCommandType.SET_CONTOUR, partId: "a", contour: a.contour },
  { type: EShapeCommandType.MOVE_ANCHOR, partId: "a", anchorId: "o1", position: vec2(1, 2) },
  {
    type: EShapeCommandType.SET_HANDLE,
    partId: "a",
    anchorId: "o1",
    side: EHandleSide.IN,
    handle: vec2(1, 0),
  },
  {
    type: EShapeCommandType.SET_ANCHOR_KIND,
    partId: "a",
    anchorId: "o1",
    kind: EAnchorKind.SMOOTH,
  },
  {
    type: EShapeCommandType.INSERT_ANCHOR,
    partId: "a",
    location: { anchorId: "o1", t: 0.5 },
    anchorId: "n",
  },
  { type: EShapeCommandType.REMOVE_ANCHOR, partId: "a", anchorId: "o1" },
  { type: EShapeCommandType.FILLET_CORNER, partId: "a", anchorId: "o1", radius: 2 },
  { type: EShapeCommandType.CHAMFER_CORNER, partId: "a", anchorId: "o1", distance: 2 },
  {
    type: EShapeCommandType.SET_NAMED_POINT,
    partId: "a",
    point: { name: "p", location: { anchorId: "o0", t: 0 } },
  },
  { type: EShapeCommandType.REMOVE_NAMED_POINT, partId: "a", name: "p" },
  {
    type: EShapeCommandType.SET_EDGE_RANGE,
    partId: "a",
    range: { name: "r", start: { anchorId: "o0", t: 0 }, end: { anchorId: "o1", t: 1 } },
  },
  { type: EShapeCommandType.REMOVE_EDGE_RANGE, partId: "a", name: "r" },
  { type: EShapeCommandType.RESTORE_PART, part: a },
  { type: EShapeCommandType.SET_PART_LOCKED, partId: "a", locked: true },
  { type: EShapeCommandType.SET_PART_VOLUME, partId: "a", volume: createExtrusion(4) },
  { type: EShapeCommandType.SET_PART_VOLUME, partId: "a" },
  { type: EShapeCommandType.SET_ANCHOR_LOCKED, partId: "a", anchorId: "o0", locked: true },
  {
    type: EShapeCommandType.SET_DIMENSION,
    dimension: {
      id: "d",
      kind: EDimensionKind.EXTENT,
      partId: "a",
      axis: EAxis.X,
      offset: 5,
      drive: EDimensionDrive.SCALE,
    },
    index: 0,
  },
  { type: EShapeCommandType.REMOVE_DIMENSION, dimensionId: "d" },
  {
    type: EShapeCommandType.SET_REFERENCE,
    reference: {
      id: "r",
      name: "Photo",
      source: "data:image/png;base64,AAAA",
      width: 400,
      height: 300,
      position: vec2(0, 0),
      rotation: 0,
      scale: 0.25,
      opacity: 0.5,
      visible: true,
      locked: false,
    },
  },
  { type: EShapeCommandType.REMOVE_REFERENCE, referenceId: "r" },
  { type: EShapeCommandType.SET_MATERIAL, material: createMaterial({ id: "noyer" }), index: 0 },
  { type: EShapeCommandType.REMOVE_MATERIAL, materialId: "noyer" },
  {
    type: EShapeCommandType.SET_PART_APPEARANCE,
    partId: "a",
    appearance: { materialId: "noyer", zoneMaterials: {}, patterns: [] },
  },
  { type: EShapeCommandType.SET_PART_APPEARANCE, partId: "a" },
];

describe("shapeCommandSchema", () => {
  it.each(COMMANDS.map((command) => [command.type, command] as const))(
    "accepte la commande %s",
    (_type, command) => {
      expect(shapeCommandSchema.parse(command)).toEqual(command);
    },
  );

  it("accepte les lots imbriqués", () => {
    const batch: ShapeCommand = {
      type: EShapeCommandType.BATCH,
      commands: [{ type: EShapeCommandType.BATCH, commands: COMMANDS.slice(0, 3) }],
    };
    expect(shapeCommandSchema.parse(batch)).toEqual(batch);
  });

  it("refuse un type inconnu, un champ manquant ou une valeur invalide", () => {
    expect(shapeCommandSchema.safeParse({ type: "explode" }).success).toBe(false);
    expect(shapeCommandSchema.safeParse({ type: EShapeCommandType.REMOVE_PART }).success).toBe(
      false,
    );
    const negative = { type: EShapeCommandType.MOVE_PART_IN_ORDER, partId: "a", index: -1 };
    expect(shapeCommandSchema.safeParse(negative).success).toBe(false);
    const nested = { type: EShapeCommandType.BATCH, commands: [{ type: "explode" }] };
    expect(shapeCommandSchema.safeParse(nested).success).toBe(false);
  });

  it("refuse une commande groupée trop imbriquée, sans épuiser la pile", () => {
    let command: unknown = { type: EShapeCommandType.REMOVE_PART, partId: "a" };
    for (let level = 0; level < 20_000; level++)
      command = { type: EShapeCommandType.BATCH, commands: [command] };
    expect(shapeCommandSchema.safeParse(command).success).toBe(false);
  });
});
