import Link from "@docusaurus/Link";
import type { ReactNode } from "react";

import { CopyButton } from "../copy-button";
import styles from "./home.module.css";

const INSTALL_COMMAND = "pnpm add @etiennea20/adr-misc";

/** Bloc de commande d'installation avec bouton de copie dans le presse-papiers. */
function InstallCommand(): ReactNode {
  return (
    <div className={styles.install}>
      <code>
        <span className={styles.prompt}>$ </span>
        {INSTALL_COMMAND}
      </code>
      <CopyButton text={INSTALL_COMMAND} />
    </div>
  );
}

/** En-tête de la page d'accueil : accroche, appels à l'action et commande d'installation. */
export function HomeHero(): ReactNode {
  return (
    <header className={styles.hero}>
      <div className="container">
        <p className={styles.eyebrow}>Monorepo @etiennea20</p>
        <h1 className={styles.title}>Des briques TypeScript prêtes à l&apos;emploi.</h1>
        <p className={styles.tagline}>
          Composants React, utilitaires NestJS et fonctions partagées front et back : typés, testés
          et documentés en français.
        </p>
        <div className={styles.actions}>
          <Link className="button button--primary button--lg" to="/react">
            Découvrir les composants
          </Link>
          <Link className="button button--secondary button--lg" to="/misc">
            Parcourir les utilitaires
          </Link>
        </div>
        <InstallCommand />
      </div>
    </header>
  );
}
