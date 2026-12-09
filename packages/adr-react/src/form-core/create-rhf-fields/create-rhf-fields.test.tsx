import { screen } from "@testing-library/react";
import { describe, expect, expectTypeOf, it } from "vitest";

import { RHFSelectField, RHFToggleButtonField } from "../../form-choice";
import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";
import { createRHFFields } from "./create-rhf-fields";

interface ITodoFormValues {
  title: string;
  priority: "LOW" | "HIGH";
  status: "all" | "open" | "done";
  project: { name: string };
}

const fields = createRHFFields<ITodoFormValues>()({
  RHFTextField,
  RHFSelectField,
  RHFToggleButtonField,
});

describe("createRHFFields", () => {
  it("renvoie les composants passés, sans les modifier", () => {
    expect(fields.RHFTextField).toBe(RHFTextField);
    expect(fields.RHFSelectField).toBe(RHFSelectField);
    expect(Object.keys(fields)).toEqual(["RHFTextField", "RHFSelectField", "RHFToggleButtonField"]);
  });

  it("rend des champs utilisables sans générique explicite", () => {
    const { RHFTextField: TitleField, RHFSelectField: PriorityField } = fields;
    renderInForm(
      <>
        <TitleField name="title" label="Titre" />
        <TitleField name="project.name" label="Projet" />
        <PriorityField
          name="priority"
          label="Priorité"
          options={[
            { value: "LOW", label: "Basse" },
            { value: "HIGH", label: "Haute" },
          ]}
        />
      </>,
      { defaultValues: { title: "Pain", project: { name: "Maison" }, priority: "LOW" } },
    );
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("Pain");
    expect(screen.getByRole("textbox", { name: "Projet" })).toHaveValue("Maison");
    expect(screen.getByRole("combobox", { name: "Priorité" })).toHaveTextContent("Basse");
  });

  it("limite name aux chemins du formulaire et refuse un champ inconnu", () => {
    type TitleProps = Parameters<typeof fields.RHFTextField>[0];
    expectTypeOf<"title">().toExtend<TitleProps["name"]>();
    expectTypeOf<"project.name">().toExtend<TitleProps["name"]>();
    expectTypeOf<"inconnu">().not.toExtend<TitleProps["name"]>();
    expectTypeOf(fields).not.toHaveProperty("RHFNumberField");

    const { RHFTextField: Field, RHFToggleButtonField: Toggle } = fields;
    // @ts-expect-error -- chemin absent du formulaire.
    expect(<Field name="inconnu" label="Inconnu" />).toBeDefined();
    // Les trois génériques de RHFToggleButtonField sont déduits (TValue des options).
    const toggle = (
      <Toggle
        name="status"
        label="Statut"
        options={[
          { value: "all", label: "Toutes" },
          { value: "open", label: "En cours" },
        ]}
      />
    );
    expect(toggle).toBeDefined();

    // @ts-expect-error -- un composant qui n'est pas un champ RHF est refusé.
    createRHFFields<ITodoFormValues>()({ Autre: () => null });
  });
});
