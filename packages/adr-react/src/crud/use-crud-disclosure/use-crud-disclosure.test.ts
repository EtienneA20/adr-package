import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ECrudAction, useCrudDisclosure } from "./use-crud-disclosure";

interface IBook {
  id: string;
  title: string;
}

const germinal: IBook = { id: "b-1", title: "Germinal" };

describe("useCrudDisclosure", () => {
  it("est fermé au départ", () => {
    const { result } = renderHook(() => useCrudDisclosure<IBook>());
    expect(result.current).toMatchObject({
      isOpen: false,
      action: undefined,
      item: undefined,
      isCreating: false,
      formMode: "edit",
      dialogProps: { open: false },
    });
  });

  it("ouvre chaque opération avec son entité", () => {
    const { result } = renderHook(() => useCrudDisclosure<IBook>());
    act(() => {
      result.current.openCreate();
    });
    expect(result.current).toMatchObject({
      isCreating: true,
      action: ECrudAction.CREATE,
      item: undefined,
    });
    act(() => {
      result.current.openEdit(germinal);
    });
    expect(result.current).toMatchObject({ isEditing: true, item: germinal, formMode: "edit" });
    act(() => {
      result.current.openDelete(germinal);
    });
    expect(result.current).toMatchObject({ isDeleting: true, isEditing: false });
    act(() => {
      result.current.openCreate(germinal);
    });
    expect(result.current.item).toBe(germinal);
  });

  it("passe de la consultation à la modification de la même entité", () => {
    const { result } = renderHook(() => useCrudDisclosure<IBook>());
    act(() => {
      result.current.openView(germinal);
    });
    expect(result.current).toMatchObject({ isViewing: true, formMode: "view" });
    act(() => {
      result.current.switchToEdit();
    });
    expect(result.current).toMatchObject({ isEditing: true, item: germinal, formMode: "edit" });
  });

  it("ne passe pas en modification depuis une autre opération", () => {
    const { result } = renderHook(() => useCrudDisclosure<IBook>());
    act(() => {
      result.current.openDelete(germinal);
    });
    act(() => {
      result.current.switchToEdit();
    });
    expect(result.current.action).toBe(ECrudAction.DELETE);
  });

  it("garde l'opération et l'entité après la fermeture, pour l'animation", () => {
    const { result } = renderHook(() => useCrudDisclosure<IBook>());
    act(() => {
      result.current.openEdit(germinal);
    });
    act(() => {
      result.current.dialogProps.onClose();
    });
    expect(result.current).toMatchObject({
      isOpen: false,
      isEditing: false,
      action: ECrudAction.EDIT,
      item: germinal,
      dialogProps: { open: false },
    });
  });
});
