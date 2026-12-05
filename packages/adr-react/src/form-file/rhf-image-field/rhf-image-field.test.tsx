import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFImageField } from "./rhf-image-field";

const cover = new File(["img"], "couverture.png", { type: "image/png" });

describe("RHFImageField", () => {
  const revoke = vi.fn();

  beforeEach(() => {
    // jsdom n'implémente pas les adresses d'objets.
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: () => "blob:apercu",
    });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revoke });
  });

  afterEach(() => {
    Reflect.deleteProperty(URL, "createObjectURL");
    Reflect.deleteProperty(URL, "revokeObjectURL");
  });

  it("affiche l'image actuelle puis l'aperçu du fichier choisi", async () => {
    const { user, form, unmount } = renderInForm(
      <RHFImageField
        name="cover"
        label="Couverture"
        alt="Couverture du livre"
        currentUrl="/covers/dune.png"
        previewHeight={120}
      />,
      { defaultValues: { cover: null } },
    );
    expect(screen.getByRole("img", { name: "Couverture du livre" })).toHaveAttribute(
      "src",
      "/covers/dune.png",
    );
    expect(screen.queryByRole("button", { name: "Retirer l'image" })).not.toBeInTheDocument();
    await user.upload(document.querySelector<HTMLInputElement>("input[type=file]")!, cover);
    expect(form().getValues("cover")).toBe(cover);
    expect(screen.getByRole("img", { name: "Couverture du livre" })).toHaveAttribute(
      "src",
      "blob:apercu",
    );
    await user.click(screen.getByRole("button", { name: "Retirer l'image" }));
    expect(form().getValues("cover")).toBeNull();
    expect(revoke).toHaveBeenCalledWith("blob:apercu");
    unmount();
  });

  it("propose de choisir une image sans image actuelle, et ouvre le sélecteur", async () => {
    const { user } = renderInForm(<RHFImageField name="cover" label="Couverture" alt="" />, {
      defaultValues: { cover: null },
    });
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
    expect(input).toHaveAttribute("accept", "image/*");
    let opened = false;
    input.addEventListener("click", () => {
      opened = true;
    });
    await user.click(screen.getByRole("button", { name: "Choisir une image" }));
    expect(opened).toBe(true);
  });
});
