import { renderHook } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";

import { RHFFormProvider } from "../rhf-form-provider";
import type { IRHFFieldDefaults, RHFFormMode } from "../rhf-form-types";
import { useRHFFieldProps } from "./use-rhf-field-props";

/**
 * Crée un provider de test avec un mode et des valeurs par défaut.
 *
 * @param mode - Mode du formulaire.
 * @param fieldDefaults - Valeurs par défaut des champs.
 * @returns Le composant d'enveloppe de `renderHook`.
 */
function providerWith(mode: RHFFormMode, fieldDefaults: IRHFFieldDefaults) {
  return function Wrapper({ children }: { children: ReactNode }): ReactElement {
    const form = useForm();
    return (
      <RHFFormProvider form={form} mode={mode} fieldDefaults={fieldDefaults}>
        {children}
      </RHFFormProvider>
    );
  };
}

/** Props d'un champ de test. */
interface ILabelledProps extends IRHFFieldDefaults {
  label: string;
}

describe("useRHFFieldProps", () => {
  it("garde les props telles quelles hors d'un provider", () => {
    const { result } = renderHook(() =>
      useRHFFieldProps<ILabelledProps>({ size: "small", label: "Titre" }),
    );
    expect(result.current).toMatchObject({ size: "small", label: "Titre" });
    expect(result.current.readOnly).toBeUndefined();
  });

  it("complète les props avec les valeurs par défaut du formulaire", () => {
    const { result } = renderHook(() => useRHFFieldProps<ILabelledProps>({ label: "Titre" }), {
      wrapper: providerWith("edit", { size: "small", variant: "filled", fullWidth: false }),
    });
    expect(result.current).toMatchObject({ size: "small", variant: "filled", fullWidth: false });
  });

  it("laisse les props du champ l'emporter", () => {
    const { result } = renderHook(
      () => useRHFFieldProps({ size: "medium" as const, readOnly: false }),
      {
        wrapper: providerWith("edit", { size: "small", readOnly: true }),
      },
    );
    expect(result.current).toMatchObject({ size: "medium", readOnly: false });
  });

  it("force la lecture seule en mode consultation", () => {
    const { result } = renderHook(() => useRHFFieldProps({ readOnly: false }), {
      wrapper: providerWith("view", {}),
    });
    expect(result.current.readOnly).toBe(true);
  });
});
