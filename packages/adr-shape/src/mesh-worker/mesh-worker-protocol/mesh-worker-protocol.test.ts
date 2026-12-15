import { describe, expect, it } from "vitest";

import { EShapeErrorCode, ShapeError } from "../../errors";
import { boxMesh } from "../../test-utils";
import { IDENTITY_MATRIX } from "../../transform";
import {
  MESH_REQUEST,
  MESH_RESPONSE,
  isMeshRequest,
  isMeshResponse,
  meshBuffers,
  restoreError,
  serializeError,
} from "./mesh-worker-protocol";

describe("isMeshRequest et isMeshResponse", () => {
  it("reconnaissent leurs messages et ignorent les autres", () => {
    expect(isMeshRequest({ type: MESH_REQUEST, id: 1 })).toBe(true);
    expect(isMeshResponse({ type: MESH_RESPONSE, id: 1 })).toBe(true);
    for (const other of [null, 3, {}, { type: MESH_REQUEST }, { type: MESH_REQUEST, id: "1" }]) {
      expect(isMeshRequest(other)).toBe(false);
    }
    expect(isMeshResponse({ type: MESH_REQUEST, id: 1 })).toBe(false);
  });
});

describe("meshBuffers", () => {
  it("liste chaque tampon une fois, sans les tampons partagés", () => {
    const mesh = boxMesh();
    const shared = new Float32Array(new SharedArrayBuffer(12));
    const parts = [
      { partId: "a", mesh, matrix: IDENTITY_MATRIX },
      { partId: "b", mesh: { ...mesh, uvs: shared }, matrix: IDENTITY_MATRIX },
    ];
    expect(meshBuffers({ parts, issues: [] })).toEqual([
      mesh.positions.buffer,
      mesh.normals.buffer,
      mesh.uvs.buffer,
      mesh.indices.buffer,
    ]);
  });
});

describe("serializeError et restoreError", () => {
  it("transmettent une ShapeError avec son code et ses détails", () => {
    const error = new ShapeError(EShapeErrorCode.INVALID_VOLUME, "Volume invalide.", {
      issues: [],
    });
    const restored = restoreError(structuredClone(serializeError(error)));
    expect(restored).toBeInstanceOf(ShapeError);
    expect(restored).toMatchObject({
      code: error.code,
      message: error.message,
      details: { issues: [] },
    });
  });

  it("transmettent une autre erreur avec son nom", () => {
    const restored = restoreError(serializeError(new TypeError("oups")));
    expect(restored).not.toBeInstanceOf(ShapeError);
    expect(restored).toMatchObject({ name: "TypeError", message: "oups" });
  });

  it("transmettent une valeur levée qui n'est pas une erreur", () => {
    expect(serializeError("oups")).toEqual({ name: "Error", message: "oups" });
  });
});
