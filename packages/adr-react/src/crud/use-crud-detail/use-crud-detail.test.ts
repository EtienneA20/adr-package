import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCrudDetail } from "./use-crud-detail";

const settings = { notifyByEmail: true, reminderDays: 3 };

describe("useCrudDetail", () => {
  it("n'est pas modifié au départ, puis compare le brouillon à la référence", () => {
    const { result } = renderHook(() => useCrudDetail(settings));
    expect(result.current.isDirty).toBe(false);
    act(() => {
      result.current.patch({ notifyByEmail: false });
    });
    expect(result.current.draft).toEqual({ notifyByEmail: false, reminderDays: 3 });
    expect(result.current.isDirty).toBe(true);
    act(() => {
      result.current.patch({ notifyByEmail: true });
    });
    expect(result.current.isDirty).toBe(false);
  });

  it("accepte une valeur ou une fonction du brouillon", () => {
    const { result } = renderHook(() => useCrudDetail(settings));
    act(() => {
      result.current.setDraft((draft) => ({ ...draft, reminderDays: draft.reminderDays + 1 }));
    });
    expect(result.current.draft.reminderDays).toBe(4);
    act(() => {
      result.current.setDraft({ notifyByEmail: false, reminderDays: 1 });
    });
    expect(result.current.draft).toEqual({ notifyByEmail: false, reminderDays: 1 });
  });

  it("valide le brouillon avec commit et l'abandonne avec reset", () => {
    const { result } = renderHook(() => useCrudDetail(settings));
    act(() => {
      result.current.patch({ reminderDays: 7 });
    });
    act(() => {
      result.current.commit();
    });
    expect(result.current.original.reminderDays).toBe(7);
    expect(result.current.isDirty).toBe(false);
    act(() => {
      result.current.patch({ reminderDays: 1 });
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.draft.reminderDays).toBe(7);
  });

  it("remplace la référence avec reset(valeur) après un rechargement", () => {
    const { result } = renderHook(() => useCrudDetail(settings));
    act(() => {
      result.current.reset({ notifyByEmail: false, reminderDays: 10 });
    });
    expect(result.current.original).toEqual({ notifyByEmail: false, reminderDays: 10 });
    expect(result.current.draft).toBe(result.current.original);
  });
});
