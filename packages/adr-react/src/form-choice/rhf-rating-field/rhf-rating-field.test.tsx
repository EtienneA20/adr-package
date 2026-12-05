import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFRatingField } from "./rhf-rating-field";

describe("RHFRatingField", () => {
  it("nomme chaque étoile et enregistre la note", async () => {
    const { user, form } = renderInForm(<RHFRatingField name="stars" label="Votre note" />, {
      defaultValues: { stars: null },
    });
    expect(screen.getByRole("group", { name: "Votre note" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Aucune note" })).toBeChecked();
    // Le clic de MUI Rating dépend de la position du pointeur (absente dans jsdom) : clavier.
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(form().getValues("stars")).toBe(4);
    expect(screen.getByRole("radio", { name: "4 étoiles" })).toBeChecked();
  });

  it("accepte des demi-étoiles et une autre échelle", () => {
    renderInForm(<RHFRatingField name="stars" label="Note" max={3} precision={0.5} />, {
      defaultValues: { stars: 1.5 },
    });
    expect(screen.getByRole("radio", { name: "1,5 étoiles" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "0,5 étoile" })).toBeInTheDocument();
  });
});
