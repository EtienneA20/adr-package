import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFOtpField } from "./rhf-otp-field";

describe("RHFOtpField", () => {
  it("affiche une case nommée par caractère dans un groupe", () => {
    renderInForm(
      <RHFOtpField name="code" label="Code reçu" length={4} helperText="Valable 10 minutes" />,
      {
        defaultValues: { code: "" },
      },
    );
    const group = screen.getByRole("group", { name: "Code reçu" });
    expect(group).toHaveTextContent("Valable 10 minutes");
    expect(screen.getAllByRole("textbox")).toHaveLength(4);
    expect(screen.getByRole("textbox", { name: "Caractère 1 sur 4" })).toHaveAttribute(
      "autocomplete",
      "one-time-code",
    );
  });

  it("avance de case à chaque chiffre, ignore les lettres et revient en arrière", async () => {
    const { user, form } = renderInForm(<RHFOtpField name="code" label="Code" length={4} />, {
      defaultValues: { code: "" },
    });
    await user.click(screen.getByRole("textbox", { name: "Caractère 1 sur 4" }));
    await user.keyboard("1a2");
    expect(form().getValues("code")).toBe("12");
    expect(screen.getByRole("textbox", { name: "Caractère 3 sur 4" })).toHaveFocus();
    await user.keyboard("{Backspace}");
    expect(screen.getByRole("textbox", { name: "Caractère 2 sur 4" })).toHaveFocus();
    await user.keyboard("{Backspace}");
    expect(form().getValues("code")).toBe("1");
  });

  it("remplit les cases depuis un code collé et remplace un caractère existant", async () => {
    const { user, form } = renderInForm(<RHFOtpField name="code" label="Code" length={4} />, {
      defaultValues: { code: "" },
    });
    await user.click(screen.getByRole("textbox", { name: "Caractère 1 sur 4" }));
    await user.paste("9876");
    expect(form().getValues("code")).toBe("9876");
    await user.click(screen.getByRole("textbox", { name: "Caractère 2 sur 4" }));
    await user.keyboard("5");
    expect(form().getValues("code")).toBe("9576");
  });

  it("accepte des lettres en majuscules si numeric vaut false", async () => {
    const { user, form } = renderInForm(
      <RHFOtpField name="code" label="Code" length={3} numeric={false} />,
      {
        defaultValues: { code: "" },
      },
    );
    await user.click(screen.getByRole("textbox", { name: "Caractère 1 sur 3" }));
    await user.keyboard("a1b");
    expect(form().getValues("code")).toBe("A1B");
  });
});
