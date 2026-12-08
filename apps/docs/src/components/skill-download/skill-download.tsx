import useBaseUrl from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useIsBrowser from "@docusaurus/useIsBrowser";
import { useEffect, useState, type ReactNode } from "react";

import styles from "./skill-download.module.css";

const COPIED_FEEDBACK_MS = 2000;
const DEFAULT_FILES = ["SKILL.md", "reference.md"] as const;

type Scope = "project" | "global";

interface ISkillDownloadProps {
  /** Nom du skill : dossier servi sous `/skills/<skill>/` (généré au build de la doc). */
  skill: string;
  /** Fichiers du skill ; par défaut `SKILL.md` et `reference.md`. */
  files?: readonly string[];
}

interface ICommandBlockProps {
  /** Libellé du bloc (shell visé). */
  label: string;
  /** Commande affichée et copiée. */
  command: string;
}

/**
 * Origine du site. Le rendu statique ne connaît que `siteConfig.url` ; l'origine réelle (celle
 * où la doc est déployée) la remplace après l'hydratation, pour que les commandes copiées
 * pointent vers le bon serveur.
 *
 * @returns L'origine, sans barre oblique finale.
 */
function useSiteOrigin(): string {
  const { siteConfig } = useDocusaurusContext();
  const isBrowser = useIsBrowser();
  return isBrowser ? window.location.origin : siteConfig.url.replace(/\/$/, "");
}

/**
 * Commande dans un bloc de code, avec un bouton de copie.
 *
 * @param props - Libellé et commande.
 * @returns Le bloc de commande.
 */
function CommandBlock({ label, command }: ICommandBlockProps): ReactNode {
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
    navigator.clipboard.writeText(command).then(
      () => {
        setCopied(true);
      },
      () => {
        setCopied(false);
      },
    );
  };

  return (
    <div className={styles.command}>
      <div className={styles.commandHeader}>
        <span className={styles.commandLabel}>{label}</span>
        <button type="button" className={styles.copy} onClick={copy} aria-live="polite">
          {copied ? "Copié !" : "Copier"}
        </button>
      </div>
      <pre className={styles.code}>
        <code>{command}</code>
      </pre>
    </div>
  );
}

/**
 * Téléchargement d'un skill Claude Code depuis la doc : liens vers ses fichiers et commandes
 * d'installation (projet courant ou toute la machine), sans passer par npm. Réservé à la
 * documentation.
 *
 * @param props - Nom du skill et fichiers.
 * @returns Le bloc de téléchargement.
 */
export function SkillDownload({ skill, files = DEFAULT_FILES }: ISkillDownloadProps): ReactNode {
  const [scope, setScope] = useState<Scope>("project");
  const origin = useSiteOrigin();
  const basePath = useBaseUrl(`/skills/${skill}/`);
  const baseUrl = `${origin}${basePath}`;

  const bashDir = `${scope === "global" ? "~/" : ""}.claude/skills/${skill}`;
  const bash = [
    "curl -fsSL --create-dirs \\",
    ...files.map(
      (file, index) =>
        `  -o ${bashDir}/${file} ${baseUrl}${file}${index < files.length - 1 ? " \\" : ""}`,
    ),
  ].join("\n");

  const psDir = `${scope === "global" ? "$HOME\\" : ""}.claude\\skills\\${skill}`;
  const powershell = [
    `$dir = "${psDir}"`,
    "New-Item -ItemType Directory -Force $dir | Out-Null",
    `foreach ($file in ${files.map((file) => `"${file}"`).join(", ")}) {`,
    `  Invoke-WebRequest "${baseUrl}$file" -OutFile "$dir\\$file"`,
    "}",
  ].join("\n");

  return (
    <div className={styles.root}>
      <div className={styles.files}>
        <span className={styles.filesLabel}>Fichiers :</span>
        {files.map((file) => (
          <a key={file} href={`${basePath}${file}`} download={file}>
            {file}
          </a>
        ))}
      </div>
      <div className={styles.scope} role="group" aria-label="Où installer le skill">
        <button
          type="button"
          className={styles.scopeButton}
          aria-pressed={scope === "project"}
          onClick={() => {
            setScope("project");
          }}
        >
          Ce projet
        </button>
        <button
          type="button"
          className={styles.scopeButton}
          aria-pressed={scope === "global"}
          onClick={() => {
            setScope("global");
          }}
        >
          Toute la machine
        </button>
      </div>
      <CommandBlock label="macOS, Linux, Git Bash" command={bash} />
      <CommandBlock label="Windows PowerShell" command={powershell} />
    </div>
  );
}
