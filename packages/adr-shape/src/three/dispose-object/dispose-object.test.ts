import { BufferGeometry, Group, Mesh, MeshBasicMaterial, Object3D } from "three";
import { describe, expect, it, vi } from "vitest";

import { disposeObject } from "./dispose-object";

describe("disposeObject", () => {
  it("libère géométries et matériaux une seule fois, sans toucher aux autres objets", () => {
    const shared = new MeshBasicMaterial();
    const own = new MeshBasicMaterial();
    const [first, second] = [new BufferGeometry(), new BufferGeometry()];
    const root = new Group();
    const child = new Group();
    child.add(new Mesh(second, [shared, own]));
    root.add(new Mesh(first, shared), child, new Object3D());
    const spies = [first, second, shared, own].map((item) => vi.spyOn(item, "dispose"));
    disposeObject(root);
    for (const spy of spies) expect(spy).toHaveBeenCalledTimes(1);
  });
});
