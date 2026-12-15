import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { IShapeDocument } from "../../document";
import type { IDocumentMesh, IMeshOptions, IMeshWorkerClient } from "../../mesh";
import { twoPartDocument } from "../../test-utils";
import { useDocumentMesh, type IUseDocumentMeshOptions } from "./use-document-mesh";

const EMPTY: IDocumentMesh = { parts: [], issues: [] };

/**
 * Client de worker factice : chaque requête attend sa résolution par le test.
 *
 * @returns Le client, son espion et les requêtes reçues.
 */
function fakeWorker() {
  const requests: { resolve: (mesh: IDocumentMesh) => void; reject: (error: unknown) => void }[] =
    [];
  const meshDocument = vi.fn<IMeshWorkerClient["meshDocument"]>(
    () =>
      new Promise<IDocumentMesh>((resolve, reject) => {
        requests.push({ resolve, reject });
      }),
  );
  const client: IMeshWorkerClient = { meshDocument, dispose: vi.fn() };
  return { client, meshDocument, requests };
}

/**
 * Laisse passer le délai puis les promesses en cours.
 *
 * @param ms - Délai (ms).
 */
async function wait(ms = 150): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe("useDocumentMesh", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("maille le document sur le fil principal après le délai", async () => {
    const document = twoPartDocument();
    const { result: stable } = renderHook(() => useDocumentMesh(document));
    expect(stable.current).toEqual({ pending: true });
    await wait(149);
    expect(stable.current.mesh).toBeUndefined();
    await wait(1);
    expect(stable.current.pending).toBe(false);
    expect(stable.current.mesh?.parts.map(({ partId }) => partId)).toEqual(["a", "b"]);
  });

  it("passe par le worker et ignore un résultat devenu obsolète", async () => {
    const { client, meshDocument, requests } = fakeWorker();
    const first = twoPartDocument();
    const second = { ...first };
    const { result, rerender } = renderHook(
      ({ document }: { document: IShapeDocument }) =>
        useDocumentMesh(document, { worker: client, debounceMs: 10 }),
      { initialProps: { document: first } },
    );
    await wait(10);
    rerender({ document: second });
    await act(async () => {
      requests[0]?.resolve({ parts: [], issues: [] });
      await Promise.resolve();
    });
    expect(result.current).toEqual({ pending: true });
    await wait(10);
    await act(async () => {
      requests[1]?.resolve(EMPTY);
      await Promise.resolve();
    });
    expect(result.current).toEqual({ pending: false, mesh: EMPTY });
    expect(meshDocument).toHaveBeenLastCalledWith(second, {});
  });

  it("garde le dernier maillage et signale l'erreur d'un calcul", async () => {
    const document = twoPartDocument();
    const { result, rerender } = renderHook(
      (options: IUseDocumentMeshOptions) => useDocumentMesh(document, options),
      { initialProps: {} },
    );
    await wait();
    const mesh = result.current.mesh;
    rerender({ meshOptions: { tolerance: -1 } });
    expect(result.current.pending).toBe(true);
    expect(result.current.mesh).toBe(mesh);
    await wait();
    expect(result.current.pending).toBe(false);
    expect(result.current.mesh).toBe(mesh);
    expect(result.current.error?.message).toMatch(/tolerance/);
  });

  it("convertit en erreur une valeur rejetée par le worker", async () => {
    const { client, requests } = fakeWorker();
    const document = twoPartDocument();
    const { result } = renderHook(() => useDocumentMesh(document, { worker: client }));
    await wait();
    await act(async () => {
      requests[0]?.reject("panne");
      await Promise.resolve();
    });
    expect(result.current.error).toEqual(new Error("panne"));
  });

  it("ne relance pas le calcul pour des réglages recréés à l'identique", async () => {
    const { client, meshDocument } = fakeWorker();
    const document = twoPartDocument();
    const { rerender } = renderHook(
      (meshOptions: IMeshOptions) => useDocumentMesh(document, { worker: client, meshOptions }),
      { initialProps: { tolerance: 0.2 } },
    );
    await wait();
    rerender({ tolerance: 0.2 });
    await wait();
    expect(meshDocument).toHaveBeenCalledTimes(1);
    expect(meshDocument).toHaveBeenCalledWith(document, { tolerance: 0.2 });
  });
});
