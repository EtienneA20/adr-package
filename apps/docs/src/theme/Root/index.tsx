import Head from "@docusaurus/Head";
import { useLocation } from "@docusaurus/router";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { AdrThemeProvider, EAdrAccent } from "@etiennea20/adr-react/mui";
import type { ReactNode } from "react";

/** Sections de la doc qui ont leur propre palette (le reste du site reste en corail). */
const SECTIONS = ["react", "nest", "misc", "shape"] as const;

type Section = (typeof SECTIONS)[number];

interface IRootProps {
  children: ReactNode;
}

/** Section correspondant au premier segment du chemin (après la `baseUrl`), s'il y en a une. */
function findSection(pathname: string, baseUrl: string): Section | undefined {
  const [segment] = pathname.slice(baseUrl.length).split("/");
  return SECTIONS.find((section) => section === segment);
}

/** Accent MUI de chaque section (thème des démos live, identique aux tokens CSS du site). */
const ACCENTS: Record<Section | "home", EAdrAccent> = {
  home: EAdrAccent.CORAL,
  react: EAdrAccent.REACT,
  nest: EAdrAccent.NEST,
  misc: EAdrAccent.MISC,
  shape: EAdrAccent.SHAPE,
};

/**
 * Enveloppe de toute l'application : expose la section courante sur `<html data-adr-section>`
 * et fournit le thème MUI adr de la section aux démos (le mode suit `html[data-theme]`, posé
 * par Docusaurus ; pas de CssBaseline pour ne pas toucher aux styles du site).
 *
 * L'attribut passe par `<Head>` plutôt que par un effet : il est ainsi présent dans le HTML
 * généré au build, et la page s'affiche directement avec la palette de sa section.
 */
export default function Root({ children }: IRootProps): ReactNode {
  const { pathname } = useLocation();
  const { siteConfig } = useDocusaurusContext();
  const section = findSection(pathname, siteConfig.baseUrl) ?? "home";

  return (
    <>
      <Head>
        {/* eslint-disable-next-line jsx-a11y/html-has-lang -- `lang` est posé par Docusaurus, Helmet fusionne les attributs. */}
        <html data-adr-section={section} />
      </Head>
      <AdrThemeProvider accent={ACCENTS[section]} cssBaseline={false}>
        {children}
      </AdrThemeProvider>
    </>
  );
}
