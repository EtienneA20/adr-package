import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { type INumberFieldProps, NumberField } from "./number-field";

/**
 * Champ relié à un état, comme dans une application.
 *
 * @param props - Props du champ, sauf la valeur.
 * @returns Le champ et sa valeur validée.
 */
function Controlled(
  props: Omit<INumberFieldProps, "value" | "onCommit"> & {
    readonly initial: number | null;
    readonly onCommit?: (value: number | null) => void;
  },
) {
  const { initial, onCommit, ...rest } = props;
  const [value, setValue] = useState(initial);
  return (
    <>
      <NumberField
        {...rest}
        value={value}
        onCommit={(next) => {
          setValue(next);
          onCommit?.(next);
        }}
      />
      <output>{String(value)}</output>
    </>
  );
}

describe("NumberField", () => {
  it("affiche la valeur avec une virgule et son unité", () => {
    render(<NumberField label="Largeur" value={12.5} onCommit={vi.fn()} unit="mm" />);
    expect(screen.getByRole("textbox", { name: "Largeur" })).toHaveValue("12,5");
    expect(screen.getByText("mm")).toBeInTheDocument();
  });

  it("ne valide qu'à la sortie du champ, une seule fois", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Controlled label="Largeur" initial={10} onCommit={onCommit} />);
    const field = screen.getByRole("textbox", { name: "Largeur" });
    await user.clear(field);
    await user.type(field, "42,5");
    expect(onCommit).not.toHaveBeenCalled();
    await user.tab();
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(42.5);
    expect(screen.getByRole("status")).toHaveTextContent("42.5");
  });

  it("valide sur Entrée et rétablit la valeur sur Échap", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Controlled label="Hauteur" initial={8} onCommit={onCommit} />);
    const field = screen.getByRole("textbox", { name: "Hauteur" });
    await user.clear(field);
    await user.type(field, "9{Enter}");
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(9);
    await user.clear(field);
    await user.type(field, "300{Escape}");
    expect(field).toHaveValue("9");
    await user.tab();
  });

  it("ramène la saisie entre les bornes et l'arrondit", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(
      <Controlled
        label="Épaisseur"
        initial={2}
        onCommit={onCommit}
        min={1}
        max={10}
        decimals={1}
      />,
    );
    const field = screen.getByRole("textbox", { name: "Épaisseur" });
    await user.clear(field);
    await user.type(field, "25{Enter}");
    expect(onCommit).toHaveBeenLastCalledWith(10);
    await user.clear(field);
    await user.type(field, "0.2{Enter}");
    expect(onCommit).toHaveBeenLastCalledWith(1);
    await user.clear(field);
    await user.type(field, "3,14159{Enter}");
    expect(onCommit).toHaveBeenLastCalledWith(3.1);
    expect(field).toHaveValue("3,1");
  });

  it("n'appelle rien si la valeur n'a pas changé", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<NumberField label="Largeur" value={5} onCommit={onCommit} />);
    const field = screen.getByRole("textbox", { name: "Largeur" });
    await user.type(field, "{Backspace}5,{Enter}");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("garde une saisie illisible, marquée invalide avec un message", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<NumberField label="Largeur" value={5} onCommit={onCommit} helperText="En mm" />);
    const field = screen.getByRole("textbox", { name: "Largeur" });
    expect(screen.getByText("En mm")).toBeInTheDocument();
    await user.clear(field);
    await user.type(field, "abc");
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();
    expect(field).toHaveValue("abc");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Saisissez un nombre.")).toBeInTheDocument();
  });

  it("refuse un champ vide par défaut, l'accepte avec allowEmpty", async () => {
    const user = userEvent.setup();
    const refused = vi.fn();
    const { unmount } = render(
      <NumberField label="Prix" value={5} onCommit={refused} invalidMessage="Prix requis." />,
    );
    await user.clear(screen.getByRole("textbox", { name: "Prix" }));
    await user.tab();
    expect(refused).not.toHaveBeenCalled();
    expect(screen.getByText("Prix requis.")).toBeInTheDocument();
    unmount();

    const accepted = vi.fn();
    render(<Controlled label="Remise" initial={5} onCommit={accepted} allowEmpty />);
    await user.clear(screen.getByRole("textbox", { name: "Remise" }));
    await user.tab();
    expect(accepted).toHaveBeenCalledWith(null);
    expect(screen.getByRole("textbox", { name: "Remise" })).toHaveValue("");
  });

  it("suit une valeur changée de l'extérieur hors saisie", () => {
    const { rerender } = render(<NumberField label="Angle" value={10} onCommit={vi.fn()} />);
    rerender(<NumberField label="Angle" value={-0} onCommit={vi.fn()} decimals={2} />);
    expect(screen.getByRole("textbox", { name: "Angle" })).toHaveValue("0");
    rerender(<NumberField label="Angle" value={1.005} onCommit={vi.fn()} decimals={2} />);
    expect(screen.getByRole("textbox", { name: "Angle" })).toHaveValue("1");
  });

  it("affiche le séparateur choisi et un clavier numérique sans décimales", () => {
    render(
      <>
        <NumberField label="Ratio" value={0.25} onCommit={vi.fn()} decimalSeparator="." />
        <NumberField label="Quantité" value={3} onCommit={vi.fn()} decimals={0} />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Ratio" })).toHaveValue("0.25");
    expect(screen.getByRole("textbox", { name: "Ratio" })).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByRole("textbox", { name: "Quantité" })).toHaveAttribute(
      "inputmode",
      "numeric",
    );
  });

  it("transmet l'état désactivé, obligatoire, le nom et l'identifiant", () => {
    render(
      <NumberField
        label="Largeur"
        value={null}
        onCommit={vi.fn()}
        disabled
        required
        name="width"
        id="largeur"
      />,
    );
    const field = screen.getByRole("textbox", { name: /Largeur/ });
    expect(field).toBeDisabled();
    expect(field).toBeRequired();
    expect(field).toHaveAttribute("name", "width");
    expect(field).toHaveAttribute("id", "largeur");
    expect(field).toHaveValue("");
  });

  it("avance aux flèches avec un pas, Maj pour dix, et valide en une fois", async () => {
    const onCommit = vi.fn();
    render(<Controlled label="Largeur" initial={9.5} step={1} max={25} onCommit={onCommit} />);
    const field = screen.getByRole("spinbutton", { name: "Largeur" });
    expect(field).toHaveAttribute("aria-valuemax", "25");
    const user = userEvent.setup();
    await user.click(field);
    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}");
    expect(field).toHaveValue("10,5");
    expect(field).toHaveAttribute("aria-valuenow", "10.5");
    expect(onCommit).not.toHaveBeenCalled();
    await user.keyboard("{Shift>}{ArrowUp}{ArrowUp}{/Shift}{Enter}");
    expect(onCommit.mock.calls).toEqual([[25]]);
  });

  it("part de zéro dans un champ vide, et ignore les flèches sans pas", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Controlled label="Largeur" initial={null} allowEmpty step={0.5} />);
    await user.click(screen.getByRole("spinbutton"));
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("spinbutton")).toHaveValue("-0,5");
    unmount();
    render(<Controlled label="Largeur" initial={4} />);
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("textbox")).toHaveValue("4");
  });
});
