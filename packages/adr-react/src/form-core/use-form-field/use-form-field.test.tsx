import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";

import { useFormField } from "./use-form-field";

/**
 * Fournit un formulaire aux hooks testés.
 *
 * @param props - Enfants.
 * @returns Le fournisseur.
 */
function Wrapper(props: { children: ReactNode }): React.ReactElement {
  const form = useForm({ defaultValues: { title: "Dune" } });
  return <FormProvider {...form}>{props.children}</FormProvider>;
}

describe("useFormField", () => {
  it("relie le champ au formulaire du contexte et génère un identifiant", () => {
    const { result } = renderHook(
      () => useFormField({ name: "title", label: "Titre", helperText: "Aide" }),
      {
        wrapper: Wrapper,
      },
    );
    expect(result.current.field.value).toBe("Dune");
    expect(result.current.helperText).toBe("Aide");
    expect(result.current.errorMessage).toBeUndefined();
    expect(result.current.inputId).not.toBe("");
  });

  it("utilise l'identifiant fourni et propage la désactivation", () => {
    const { result } = renderHook(
      () => useFormField({ name: "title", label: "Titre", id: "titre", disabled: true }),
      {
        wrapper: Wrapper,
      },
    );
    expect(result.current.inputId).toBe("titre");
    expect(result.current.field.disabled).toBe(true);
  });
});
