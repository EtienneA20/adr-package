import { useEffect, useState, type ReactNode } from "react";

import styles from "./copy-button.module.css";

const COPIED_FEEDBACK_MS = 2000;

interface ICopyButtonProps {
  /** Texte copié dans le presse-papiers. */
  text: string;
}

/**
 * Bouton de copie des blocs de commande de la doc : l'icône « copier » se fond dans la coche, et
 * une pulsation confirme la copie. Réservé à la documentation.
 *
 * @param props - Texte à copier.
 * @returns Le bouton.
 */
export function CopyButton({ text }: ICopyButtonProps): ReactNode {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setCopied(false);
    }, COPIED_FEEDBACK_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [copied]);

  const copy = (): void => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
      },
      () => {
        setCopied(false);
      },
    );
  };

  return (
    <button
      type="button"
      className={styles.copy}
      data-copied={copied}
      onClick={copy}
      aria-live="polite"
    >
      <span className={styles.icons} aria-hidden="true">
        <svg viewBox="0 0 24 24" data-active={!copied}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4V5a1 1 0 0 1 1-1h10v1" />
        </svg>
        <svg viewBox="0 0 24 24" data-active={copied}>
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
      {copied ? "Copié !" : "Copier"}
    </button>
  );
}
