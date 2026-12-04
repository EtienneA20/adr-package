import { Button } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { EAdrAccent } from "../adr-accent";
import { createAdrTheme } from "../create-adr-theme";
import { AdrThemeProvider } from "./adr-theme-provider";

/**
 * Affiche la couleur primaire du thème courant.
 *
 * @returns Un paragraphe avec la couleur.
 */
function PrimaryColor(): React.ReactElement {
  const theme = useTheme();
  return <p>{theme.palette.primary.main}</p>;
}

describe("AdrThemeProvider", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("data-theme");
  });

  it("rend ses enfants avec le thème de l'accent demandé", () => {
    render(
      <AdrThemeProvider accent={EAdrAccent.NEST}>
        <Button>Enregistrer</Button>
        <PrimaryColor />
      </AdrThemeProvider>,
    );
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBeInTheDocument();
    expect(screen.getByText("#b3242c")).toBeInTheDocument();
  });

  it("privilégie un thème fourni", () => {
    const theme = createAdrTheme({ accent: EAdrAccent.MISC });
    render(
      <AdrThemeProvider theme={theme} accent={EAdrAccent.NEST}>
        <PrimaryColor />
      </AdrThemeProvider>,
    );
    expect(screen.getByText("#2b7548")).toBeInTheDocument();
  });

  it("laisse l'application maîtresse de l'attribut de mode de <html>", () => {
    document.documentElement.setAttribute("data-theme", "dark");
    render(
      <AdrThemeProvider>
        <p>Contenu</p>
      </AdrThemeProvider>,
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.length).toBe(0);
  });

  it("n'ajoute le CssBaseline que s'il est demandé", () => {
    const { unmount } = render(
      <AdrThemeProvider cssBaseline={false}>
        <p>Sans base</p>
      </AdrThemeProvider>,
    );
    const withoutBaseline = getComputedStyle(document.body).backgroundColor;
    unmount();
    render(
      <AdrThemeProvider>
        <p>Avec base</p>
      </AdrThemeProvider>,
    );
    expect(getComputedStyle(document.body).backgroundColor).not.toBe(withoutBaseline);
  });
});
