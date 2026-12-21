import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EShapeCommandType } from "../../command";
import type { IConfiguratorStep } from "../../configurator";
import { renderInEditor } from "../../mui-test-utils";
import { SHAPE_UI_LOCALE_EN } from "../../mui-theme";
import { type IDraftStorage, type IUseConfiguratorOptions, useConfigurator } from "../../react";
import { configuredDocument, STEPS } from "../../test-utils";
import { ConfiguratorStepper, type IConfiguratorStepperProps } from "./configurator-stepper";

/** Étapes de test, la première décrite. */
const DESCRIBED: readonly IConfiguratorStep[] = [
  { ...STEPS[0], id: "forme", title: "Forme", description: "Dimensions de la plaque." },
  ...STEPS.slice(1),
];

/** Props du banc de test. */
interface IHarnessProps extends Omit<IConfiguratorStepperProps, "configurator"> {
  readonly options?: IUseConfiguratorOptions;
}

/**
 * Configurateur de test : les étapes `DESCRIBED` et le stepper.
 *
 * @param props - Options du configurateur et props du stepper.
 * @returns Le stepper.
 */
function Harness({ options, ...props }: IHarnessProps) {
  const configurator = useConfigurator(DESCRIBED, options);
  return <ConfiguratorStepper configurator={configurator} {...props} />;
}

/**
 * Rend le configurateur sur le document de la plaque.
 *
 * @param props - Props du banc de test.
 * @returns Le rendu, le store et l'utilisateur.
 */
function setup(props: IHarnessProps = {}) {
  return renderInEditor(
    <Harness {...props}>{(step) => <p>{`Contenu de ${step.step.id}`}</p>}</Harness>,
    { document: configuredDocument() },
  );
}

describe("ConfiguratorStepper", () => {
  it("présente les étapes visibles, leur statut et l'étape active", () => {
    setup();
    const nav = screen.getByRole("tablist", { name: "Étapes de la configuration" });
    expect(within(nav).getAllByRole("tab")).toHaveLength(2);
    expect(within(nav).getByRole("tab", { name: "Forme À faire" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(within(nav).getByRole("tab", { name: "Finition À faire" })).toBeDisabled();
    expect(within(nav).getAllByText("À faire")).toHaveLength(2);
    expect(screen.getByText("Étape 1 sur 2")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Forme" })).toBeInTheDocument();
    expect(screen.getByText("Dimensions de la plaque.")).toBeInTheDocument();
    expect(screen.getByText("Contenu de forme")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Précédent" })).toBeDisabled();
  });

  it("avance, met le focus sur le titre, et bloque une étape à corriger", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    const heading = screen.getByRole("heading", { level: 2, name: "Finition" });
    expect(heading).toHaveFocus();
    expect(screen.getByText("Étape 2 sur 2")).toBeInTheDocument();
    expect(screen.getByText("Validée")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Terminer" }));
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("À corriger avant de continuer");
    expect(within(alert).getByRole("listitem")).toHaveTextContent("Choisissez une finition.");
    await user.click(screen.getByRole("button", { name: "Précédent" }));
    expect(screen.getByRole("heading", { level: 2, name: "Forme" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Finition À corriger" })).toBeEnabled();
    await user.click(screen.getByRole("tab", { name: "Finition À corriger" }));
    expect(screen.getByRole("heading", { level: 2, name: "Finition" })).toBeInTheDocument();
  });

  it("annonce la fin de la configuration", async () => {
    const onComplete = vi.fn();
    const { store, user } = setup({ options: { onComplete } });
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    act(() => {
      store.execute({
        type: EShapeCommandType.SET_DOCUMENT_METADATA,
        metadata: { finition: "brut" },
      });
    });
    await user.click(screen.getByRole("button", { name: "Terminer" }));
    expect(onComplete).toHaveBeenCalledOnce();
    expect(screen.getByText("Configuration terminée.")).toBeInTheDocument();
  });

  it("signale la reprise d'un brouillon, en anglais, à la verticale", async () => {
    const saved = {
      format: "adr-shape-configurator-draft",
      version: 1,
      savedAt: "2026-12-01T10:00:00.000Z",
      document: configuredDocument(),
      state: { activeStepId: "finition", visited: {}, validated: {} },
    };
    const storage: IDraftStorage = {
      load: () => Promise.resolve(JSON.stringify(saved)),
      save: () => Promise.resolve(),
      clear: () => Promise.resolve(),
    };
    renderInEditor(
      <Harness
        orientation="vertical"
        options={{ draft: { storage, parseDocument: (input) => input as never } }}
      >
        <p>Contenu fixe</p>
      </Harness>,
      { document: configuredDocument(), locale: SHAPE_UI_LOCALE_EN },
    );
    await waitFor(() => {
      expect(screen.getByText("Your previous configuration was restored.")).toBeInTheDocument();
    });
    expect(screen.getByRole("heading", { level: 2, name: "Finition" })).toBeInTheDocument();
    expect(screen.getByText("Contenu fixe")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Finish" })).toBeEnabled();
  });

  it("affiche les alertes sous les boutons, qui ne bougent pas sous le clic", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    const finish = screen.getByRole("button", { name: "Terminer" });
    await user.click(finish);
    const position = finish.compareDocumentPosition(screen.getByRole("alert"));
    expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
