import { describe, expect, it } from "vitest";

import { boxMesh } from "../../test-utils";
import { toBufferGeometry } from "./to-buffer-geometry";

describe("toBufferGeometry", () => {
  it("reprend attributs, indices et zones sans copie", () => {
    const mesh = boxMesh(2, 3, 4);
    const geometry = toBufferGeometry(mesh);
    expect(geometry.getAttribute("position").array).toBe(mesh.positions);
    expect(geometry.getAttribute("normal").array).toBe(mesh.normals);
    expect(geometry.getAttribute("uv").itemSize).toBe(2);
    expect(geometry.getIndex()?.array).toBe(mesh.indices);
    expect(geometry.groups).toEqual([
      { start: 0, count: 6, materialIndex: 0 },
      { start: 6, count: 30, materialIndex: 1 },
    ]);
    expect(geometry.boundingBox?.max.toArray()).toEqual([2, 3, 4]);
    geometry.dispose();
  });
});
