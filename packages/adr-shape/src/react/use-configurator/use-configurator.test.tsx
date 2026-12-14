import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EShapeCommandType } from "../../command";
import { EStepStatus, serializeDraft } from "../../configurator";
import type { IShapeDocument } from "../../document";
import { configuredDocument, STEPS, withMetadata } from "../../test-utils";
import type { IDraftStorage } from "../draft-storage";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { type IUseConfiguratorOptions, useConfigurator } from "./use-configurator";

const asDocument = (input: unknown) => input as IShapeDocument;

/**
 * Rend le hook dans un éditeur.
 *
 * @param options - Options du hook.
 * @param document - Document de départ.
 * @returns Le rendu et le store.
 */
function setup(options: IUseConfiguratorOptions = {}, document = configuredDocument()) {
  const store = createShapeEditorStore(document);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
  );
  return { store, ...renderHook(() => useConfigurator(STEPS, options), { wrapper }) };
}

/**
 * Stockage en mémoire, espionné.
 *
 * @param initial - Texte enregistré au départ.
 * @returns Le stockage.
 */
function memoryStorage(initial?: string) {
  let text = initial;
  return {
    load: vi.fn(() => Promise.resolve(text)),
    save: vi.fn((next: string) => {
      text = next;
      return Promise.resolve();
    }),
    clear: vi.fn(() => {
      text = undefined;
      return Promise.resolve();
    }),
  } satisfies IDraftStorage;
}

const chooseFinish = {
  type: EShapeCommandType.SET_DOCUMENT_METADATA,
  metadata: { finition: "brossé" },
} as const;

describe("useConfigurator", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("ouvre la première étape et avance quand elle est valide", () => {
    const { result } = setup();
    expect(result.current.active?.step.id).toBe("forme");
    expect(result.current.activeIndex).toBe(0);
    let moved = false;
    act(() => {
      moved = result.current.next();
    });
    expect(moved).toBe(true);
    expect(result.current.active?.step.id).toBe("finition");
    expect(result.current.statuses[0]?.status).toBe(EStepStatus.VALID);
  });

  it("refuse une étape invalide et signale ses problèmes", () => {
    const { result } = setup();
    act(() => {
      result.current.next();
    });
    let moved = true;
    act(() => {
      moved = result.current.next();
    });
    expect(moved).toBe(false);
    expect(result.current.showIssues).toBe(true);
    expect(result.current.active?.issues).toEqual([{ message: "Choisissez une finition." }]);
  });

  it("revient en arrière et ouvre une étape atteignable seulement", () => {
    const { result } = setup();
    let opened = true;
    act(() => {
      opened = result.current.goTo("finition");
    });
    expect(opened).toBe(false);
    act(() => {
      result.current.next();
    });
    act(() => {
      result.current.previous();
    });
    expect(result.current.active?.step.id).toBe("forme");
    act(() => {
      opened = result.current.goTo("finition");
    });
    expect(opened).toBe(true);
    expect(result.current.active?.step.id).toBe("finition");
  });

  it("appelle onComplete quand la dernière étape est validée", () => {
    const onComplete = vi.fn();
    const { result, store } = setup({ onComplete });
    act(() => {
      result.current.next();
      store.execute(chooseFinish);
    });
    act(() => {
      result.current.next();
    });
    expect(result.current.complete).toBe(true);
    expect(onComplete).toHaveBeenCalledWith(store.getState().editor.document);
  });

  it("propage une erreur autre qu'une étape invalide", () => {
    const { result, store } = setup();
    vi.spyOn(store, "getState").mockImplementation(() => {
      throw new Error("panne");
    });
    expect(() => result.current.next()).toThrow("panne");
  });

  it("reprend un brouillon enregistré", async () => {
    const document = withMetadata(configuredDocument(), { finition: "mat" });
    const state = { activeStepId: "finition", visited: {}, validated: {} };
    const storage = memoryStorage(
      serializeDraft({ document, state, savedAt: "2026-12-14T10:00:00.000Z" }),
    );
    const { result, store } = setup({ draft: { storage, parseDocument: asDocument } });
    expect(result.current.restoring).toBe(true);
    await waitFor(() => {
      expect(result.current.restoring).toBe(false);
    });
    expect(result.current.restored).toBe(true);
    expect(result.current.state).toEqual(state);
    expect(store.getState().editor.document.metadata).toEqual({ finition: "mat" });
  });

  it("ignore un brouillon illisible, absent ou un stockage en échec", async () => {
    for (const storage of [
      memoryStorage("pas un brouillon"),
      memoryStorage(),
      { ...memoryStorage(), load: () => Promise.reject(new Error("hors ligne")) },
    ]) {
      const { result, unmount } = setup({ draft: { storage, parseDocument: asDocument } });
      await waitFor(() => {
        expect(result.current.restoring).toBe(false);
      });
      expect(result.current.restored).toBe(false);
      unmount();
    }
  });

  it("enregistre le brouillon après un délai, puis l'efface", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    vi.setSystemTime(new Date("2026-12-14T10:00:00.000Z"));
    const storage = memoryStorage();
    const { result, store } = setup({
      draft: { storage, parseDocument: asDocument, saveDelayMs: 100 },
    });
    await act(async () => {
      await Promise.resolve();
    });
    act(() => {
      store.execute(chooseFinish);
    });
    expect(storage.save).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(storage.save).toHaveBeenCalledTimes(1);
    const saved = JSON.parse(storage.save.mock.calls[0]?.[0] ?? "{}") as Record<string, unknown>;
    expect(saved.savedAt).toBe("2026-12-14T10:00:00.100Z");
    await act(async () => {
      await result.current.discardDraft();
    });
    expect(storage.clear).toHaveBeenCalledTimes(1);
  });

  it("garde la configuration quand l'enregistrement échoue", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const storage = { ...memoryStorage(), save: vi.fn(() => Promise.reject(new Error("quota"))) };
    const { result } = setup({ draft: { storage, parseDocument: asDocument } });
    await act(async () => {
      await Promise.resolve();
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(storage.save).toHaveBeenCalled();
    expect(result.current.active?.step.id).toBe("forme");
  });

  it("efface sans stockage sans erreur", async () => {
    const { result } = setup();
    await expect(result.current.discardDraft()).resolves.toBeUndefined();
  });
});
