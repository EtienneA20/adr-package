import { afterEach, describe, expect, it, vi } from "vitest";

import { EShapeErrorCode, ShapeError } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { exposeMeshWorker } from "../expose-mesh-worker";
import type { IMeshWorkerPort } from "../mesh-worker-port";
import { MESH_RESPONSE } from "../mesh-worker-protocol";
import { createMeshWorkerClient } from "./mesh-worker-client";

const open: MessagePort[] = [];

/**
 * Canal réel (`MessageChannel` de Node) : un côté page, un côté worker.
 *
 * @returns Les deux extrémités.
 */
function channel(): { page: IMeshWorkerPort; worker: IMeshWorkerPort } {
  const { port1, port2 } = new MessageChannel();
  open.push(port1, port2);
  return { page: port1, worker: port2 };
}

describe("createMeshWorkerClient", () => {
  afterEach(() => {
    for (const port of open.splice(0)) port.close();
  });

  it("maille un document dans le worker, tampons transférés", async () => {
    const { page, worker } = channel();
    exposeMeshWorker(worker);
    const client = createMeshWorkerClient(page);
    const [first, second] = await Promise.all([
      client.meshDocument(twoPartDocument()),
      client.meshDocument(twoPartDocument(), { tolerance: 0.5 }),
    ]);
    expect(first.parts.map(({ partId }) => partId)).toEqual(["a", "b"]);
    expect(first.parts[0]?.mesh.positions).toBeInstanceOf(Float32Array);
    expect(second.issues).toEqual([]);
    client.dispose();
  });

  it("relève une ShapeError du worker avec son code", async () => {
    const { page, worker } = channel();
    exposeMeshWorker(worker);
    const client = createMeshWorkerClient(page);
    const failure = client.meshDocument(twoPartDocument(), { tolerance: -1 });
    await expect(failure).rejects.toBeInstanceOf(ShapeError);
    await expect(failure).rejects.toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
    client.dispose();
  });

  it("ignore les messages étrangers et les réponses inconnues", async () => {
    const { page, worker } = channel();
    const client = createMeshWorkerClient(page);
    const pending = client.meshDocument(twoPartDocument());
    worker.postMessage({ autre: true });
    worker.postMessage({ type: MESH_RESPONSE, id: 99, mesh: { parts: [], issues: [] } });
    worker.postMessage({ type: MESH_RESPONSE, id: 0, mesh: { parts: [], issues: [] } });
    await expect(pending).resolves.toEqual({ parts: [], issues: [] });
    client.dispose();
  });

  it("rejette les requêtes en attente et les suivantes après sa fermeture", async () => {
    const { page } = channel();
    const client = createMeshWorkerClient(page);
    const pending = client.meshDocument(twoPartDocument());
    client.dispose();
    await expect(pending).rejects.toThrow("fermé");
    await expect(client.meshDocument(twoPartDocument())).rejects.toThrow("fermé");
  });
});

describe("exposeMeshWorker", () => {
  it("cesse d'écouter le canal, même sans méthode start", () => {
    const port = { postMessage: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() };
    const stop = exposeMeshWorker(port);
    const listener = port.addEventListener.mock.calls[0]?.[1] as (event: { data: unknown }) => void;
    listener({ data: { autre: true } });
    expect(port.postMessage).not.toHaveBeenCalled();
    stop();
    expect(port.removeEventListener).toHaveBeenCalledWith("message", listener);
  });

  it("renvoie une erreur imprévue avec son nom", () => {
    const port = { postMessage: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() };
    exposeMeshWorker(port);
    const listener = port.addEventListener.mock.calls[0]?.[1] as (event: { data: unknown }) => void;
    listener({
      data: { type: "adr-shape:mesh-document", id: 4, document: { parts: null }, options: {} },
    });
    expect(port.postMessage).toHaveBeenCalledWith({
      type: MESH_RESPONSE,
      id: 4,
      error: expect.objectContaining({ name: "TypeError" }) as unknown,
    });
  });
});
