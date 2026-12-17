import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SliderField } from "./slider-field";

describe("SliderField", () => {
  it("affiche le libellé avec la valeur et nomme le curseur", () => {
    render(
      <SliderField label="Longueur" value={160} onCommit={vi.fn()} min={70} max={220} unit="mm" />,
    );
    expect(screen.getByText("Longueur : 160 mm")).toBeInTheDocument();
    const slider = screen.getByRole("slider", { name: /Longueur/ });
    expect(slider).toHaveValue("160");
    expect(slider).toHaveAttribute("aria-valuetext", "160 mm");
  });

  it("valide chaque touche du clavier et prévient pendant le réglage", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    const onChange = vi.fn();
    render(
      <SliderField
        label="Opacité"
        value={50}
        onCommit={onCommit}
        onChange={onChange}
        min={0}
        max={100}
        step={5}
      />,
    );
    const slider = screen.getByRole("slider", { name: /Opacité/ });
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith(55);
    expect(onCommit).toHaveBeenCalledWith(55);
    expect(screen.getByText("Opacité : 50")).toBeInTheDocument();
  });

  it("n'appelle rien quand la valeur validée n'a pas changé", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<SliderField label="Zoom" value={0} onCommit={onCommit} min={0} max={10} />);
    screen.getByRole("slider", { name: /Zoom/ }).focus();
    await user.keyboard("{ArrowLeft}");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("suit le glisser à la souris et ne valide qu'au relâchement", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    const { container } = render(
      <SliderField label="Longueur" value={0} onCommit={onCommit} min={0} max={100} unit="mm" />,
    );
    const rail = container.querySelector(".MuiSlider-root");
    if (!(rail instanceof HTMLElement)) throw new Error("curseur absent");
    rail.getBoundingClientRect = () =>
      ({ left: 0, width: 100, top: 0, height: 10, bottom: 10, right: 100 }) as DOMRect;
    await user.pointer({ keys: "[MouseLeft>]", target: rail, coords: { clientX: 30, clientY: 5 } });
    expect(screen.getByText("Longueur : 30 mm")).toBeInTheDocument();
    expect(onCommit).not.toHaveBeenCalled();
    await user.pointer({ keys: "[/MouseLeft]", target: rail, coords: { clientX: 30, clientY: 5 } });
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(30);
  });

  it("applique un format de valeur, des graduations et l'état désactivé", () => {
    render(
      <SliderField
        label="Taille"
        value={2}
        onCommit={vi.fn()}
        min={1}
        max={3}
        marks={[
          { value: 1, label: "S" },
          { value: 3, label: "L" },
        ]}
        formatValue={(value) => ["", "S", "M", "L"][value] ?? ""}
        disabled
      />,
    );
    expect(screen.getByText("Taille : M")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: /Taille/ })).toBeDisabled();
    expect(screen.getByText("S")).toBeInTheDocument();
  });

  it("accepte une graduation à chaque pas et va au maximum avec Fin", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<SliderField label="Pas" value={1} onCommit={onCommit} min={0} max={5} marks />);
    screen.getByRole("slider", { name: /Pas/ }).focus();
    await user.keyboard("{End}");
    expect(onCommit).toHaveBeenCalledWith(5);
  });
});
