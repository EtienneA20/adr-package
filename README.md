# adr-package

Monorepo des packages npm personnels du scope `@etiennea20`, publiés en public (licence MIT) sur
**npmjs.com**, avec un miroir sur GitHub Packages.

| Package                                         | Rôle                                                                         |
| ----------------------------------------------- | ---------------------------------------------------------------------------- |
| [`@etiennea20/adr-react`](packages/adr-react)   | Composants et hooks React catégorisés (ESM + CJS, `"use client"`)            |
| [`@etiennea20/adr-nest`](packages/adr-nest)     | Utilitaires NestJS : droits, filtrage, export Excel et JSON (CJS)            |
| [`@etiennea20/adr-misc`](packages/adr-misc)     | Utilitaires partagés front et back : parsing, base, énumérations (ESM + CJS) |
| [`@etiennea20/adr-shape`](packages/adr-shape)   | Conception d'objets à partir de profils 2D                                   |
| [`@etiennea20/config`](packages/config) (privé) | Configuration ESLint, Vitest et TSDoc partagée                               |
| [`apps/docs`](apps/docs) (privé)                | Documentation Docusaurus : démos live adr-react, guides et référence API     |

Outillage : pnpm 12 (workspaces + catalog), Turborepo, Changesets, tsup / tsc, Vitest,
ESLint 9 + Prettier, Husky + lint-staged + commitlint, TypeScript 6.

Les règles de développement (conventions, TSDoc, tests, définition de « terminé ») sont dans
[CLAUDE.md](CLAUDE.md), complété par un `CLAUDE.md` par package.

## Prérequis (Windows 11)

- **Node.js 22 LTS ou plus** : `winget install OpenJS.NodeJS.LTS`.
- **pnpm 12.16.1** (version fixée par le champ `packageManager`) :
  `npm install -g pnpm@12.16.1`. Si une autre version est installée, pnpm télécharge
  automatiquement la bonne (`devEngines`).
- **Git for Windows** (fournit le shell utilisé par les hooks Husky, sous PowerShell comme
  sous Git Bash).
- VS Code : accepter les extensions recommandées (`.vscode/extensions.json`) : ESLint,
  Prettier, EditorConfig, Vitest, MDX.

Les fins de ligne sont forcées en LF par `.gitattributes` : aucun réglage `core.autocrlf`
n'est nécessaire.

## Installation

```powershell
git clone https://github.com/EtienneA20/adr-package.git
cd adr-package
pnpm install   # installe aussi les hooks Git (script prepare)
pnpm build
```

## Scripts

| Commande                          | Rôle                                                                       |
| --------------------------------- | -------------------------------------------------------------------------- |
| `pnpm dev`                        | Packages en watch + doc sur http://localhost:3000                          |
| `pnpm build`                      | Build de tous les packages (avec leurs skills embarqués) et de la doc      |
| `pnpm lint`                       | ESLint sur tous les projets et la racine, `--max-warnings=0`               |
| `pnpm format` / `format:check`    | Prettier en écriture / en vérification                                     |
| `pnpm typecheck`                  | `tsc --noEmit` dans chaque projet                                          |
| `pnpm test`                       | Vitest avec couverture (seuil 90 %)                                        |
| `pnpm check:skills`               | Chaque export public a un TSDoc complet et une entrée dans `SKILLS.md`     |
| `pnpm run install:skills`         | Régénère `.claude/skills/` (et les `bin/` des packages) depuis `SKILLS.md` |
| `pnpm run install:skills --check` | Échoue si `.claude/skills/` n'est pas synchronisé (CI)                     |
| `pnpm changeset`                  | Décrit un changement de version                                            |

Écrire `pnpm run install:skills`, et non `pnpm install:skills`, pour ne pas confondre avec
`pnpm install`. Options : `--global` (`~/.claude/skills`), `--target <projet>`,
`--package <nom>`.

## Contribuer

1. Créer une branche depuis `main` (`feat/…`, `fix/…`, `docs/…`, `chore/…`).
2. Développer en suivant [CLAUDE.md](CLAUDE.md) et le `CLAUDE.md` du package.
3. Commits au format **Conventional Commits**, type en anglais et description en français :
   `feat(adr-react): ajoute le composant DataTable`. Le hook `commit-msg` refuse les autres
   formats ; le hook `pre-commit` lance ESLint et Prettier sur les fichiers indexés et
   régénère les skills si un `SKILLS.md` a changé.
4. Ajouter un **changeset** dès qu'un package publié change : `pnpm changeset`.
5. Ouvrir une pull request vers `main`, avec un titre au format Conventional Commits. La CI
   (`ci.yml`) lance trois jobs bloquants en parallèle : **Qualité** (commits, changeset,
   format, lint, types, skills, extraits de la doc), **Tests** et **Build**. Le contrôle du
   titre n'est qu'un avertissement.
6. Fusionner (squash possible : le titre de la PR devient le message du commit, le corriger
   s'il a déclenché l'avertissement).

## Publication

- Chaque merge dans `main` déclenche `release.yml` : s'il reste des changesets,
  `changesets/action` ouvre ou met à jour la PR **« chore: version des packages »** (versions,
  CHANGELOG).
- Le merge de cette PR relance `release.yml`, qui exécute `pnpm release` (build des packages
  puis `changeset publish`) et publie sur npmjs.com par _trusted publishing_ (OIDC, sans token
  stocké, avec provenance), puis recopie les nouvelles versions sur GitHub Packages avec le
  `GITHUB_TOKEN` du workflow.
- Versionnage indépendant par package. Les packages privés (`config`, `docs`) ne sont jamais
  versionnés ni publiés.
- `docs-image.yml` construit l'image Docker de la doc et la pousse sur
  `ghcr.io/etiennea20/adr-docs` (tags : SHA du commit et `latest`, 5 versions conservées).
  `apps/docs/compose.yaml` l'exécute (`docker compose -f apps/docs/compose.yaml up -d --wait`).
  Le déploiement automatique n'est pas encore défini.

## Utiliser un package dans un autre projet

Les packages sont publics sur npmjs.com : aucune configuration ni token.

```sh
pnpm add @etiennea20/adr-react   # ou npm install, yarn add
```

Voir le README de chaque package pour les peerDependencies.

Le miroir GitHub Packages reste disponible, mais il exige un token GitHub (classic,
`read:packages`) même pour lire, déclaré dans le `.npmrc` du projet consommateur :

```ini
@etiennea20:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

### Installer les skills Claude Code d'un package

Chaque package publié embarque son skill Claude Code (inventaire de ses éléments publics).
adr-react embarque en plus `adr-ui-design` (règles d'UI : forme, mouvement, interaction,
responsive ; aucune couleur), avec sa propre commande. Aucune installation automatique : depuis la
racine du projet consommateur,

```powershell
pnpm exec adr-react-skills                # → .claude/skills/adr-react/
pnpm exec adr-nest-skills --global        # → ~/.claude/skills/adr-nest/
pnpm exec adr-ui-design-skills --global   # → ~/.claude/skills/adr-ui-design/ (toute la machine)
```

ou, dans le `package.json` du projet consommateur :

```json
{ "scripts": { "install:skills": "adr-react-skills && adr-misc-skills" } }
```

Relancer la commande après une mise à jour du package. Un dossier de skill existant qui n'a
pas été généré par adr-package n'est jamais écrasé.

## Réglages manuels à faire sur GitHub

### Maintenant (dépôt privé, offre gratuite)

1. **Settings → Actions → General → Workflow permissions** : cocher **« Allow GitHub Actions
   to create and approve pull requests »** (nécessaire à la PR « chore: version des
   packages »). Les permissions par défaut peuvent rester en lecture : chaque workflow
   déclare les siennes.
2. **Settings → General → Pull Requests** : autoriser le **squash merge** avec « Default
   commit message : Pull request title », et cocher **« Automatically delete head branches »**.
3. **Settings → Code security** : activer les **Dependabot alerts** et les **Dependabot
   security updates** (les mises à jour de version sont configurées par
   `.github/dependabot.yml`).
4. Après la **première publication** de chaque package (onglet Packages du profil) :
   vérifier qu'il est lié au dépôt `adr-package` et que le dépôt a l'accès **Write** dans
   « Manage Actions access ».
5. Après le **premier push de l'image** `adr-docs` : dans les réglages du package conteneur,
   donner au dépôt l'accès **Admin** dans « Manage Actions access » (nécessaire au nettoyage
   des anciennes versions par `actions/delete-package-versions`).
6. Aucun secret à créer : tous les workflows utilisent `GITHUB_TOKEN`.

À savoir : une PR créée par `GITHUB_TOKEN` (la PR « chore: version des packages ») ne
déclenche pas les workflows `pull_request`. Elle n'a donc pas de checks CI : c'est attendu,
elle ne contient que des versions et des CHANGELOG.

### Quotas de l'offre gratuite (dépôt privé)

- **≈ 2 000 minutes d'Actions par mois** : la CI se découpe en trois jobs (Qualité, Tests,
  Build), chacun refait l'installation (≈ 1 min) ; elle ne relance que les projets touchés
  (`turbo --affected`) et réutilise le cache Turborepo et pnpm ; `docs-image.yml` ne tourne
  que si la doc ou les packages changent.
- **500 Mo de stockage Packages** (partagé avec les artefacts Actions) : aucun artefact n'est
  téléversé et seules les 5 dernières versions de l'image `adr-docs` sont conservées.
- Les runners auto-hébergés ne sont pas utilisés pour le lint, les tests ou le build.

### Le jour où le dépôt passe en public ou en offre payante

La protection de branche n'est pas disponible pour un dépôt privé en offre gratuite. Ensuite :

1. **Settings → Rules → Rulesets** (ou Branches) sur `main` :
   - exiger une pull request avant de fusionner (pas de push direct) ;
   - exiger les checks **« Qualité (commits, changeset, format, lint, types, skills) »**,
     **« Tests (couverture ≥ 90 %) »** et **« Build »**, et que la branche soit à jour (pas le
     titre de la PR : il n'est qu'indicatif) ;
   - interdire les force push et la suppression de `main`.
2. La PR « chore: version des packages » n'ayant pas de checks (voir plus haut), soit
   l'exclure des checks requis via une règle de contournement, soit faire tourner
   `changesets/action` avec un token de GitHub App pour que la CI s'y exécute.

## Mise en place de la publication sur npmjs.com

À faire une seule fois, dans cet ordre (npm ne permet de configurer le trusted publishing que
sur un package qui existe déjà).

1. **Compte npm** : créer le compte `etiennea20` sur npmjs.com (ou, si le nom d'utilisateur est
   différent, une organisation gratuite `etiennea20` : le scope doit correspondre). Activer la
   double authentification.
2. **Première publication, depuis le poste** (sur `main` à jour, après le merge de la PR qui
   passe les packages en public) :

   ```sh
   npm login
   pnpm build
   pnpm publish -r --filter "./packages/*" --registry https://registry.npmjs.org --no-git-checks
   ```

3. **Trusted publisher** : sur npmjs.com, pour chaque package, Settings → Trusted
   Publisher → GitHub Actions : propriétaire `EtienneA20`, dépôt `adr-package`, workflow
   `release.yml`. Puis, dans Publishing access, choisir « Require two-factor authentication and
   disallow tokens » : seule la CI peut alors publier.
4. **Packages GitHub** : pour chaque package, Package settings → Change visibility → Public (le
   miroir suit sinon la visibilité par défaut).
5. **Nouveau package** : avant de fusionner la PR « chore: version des packages » qui contient sa
   première version, réserver son nom en publiant la `0.0.0` depuis `main`, puis faire les étapes 3
   et 4 pour lui. La CI publie ensuite la vraie version (provenance, tag, miroir) ; sans cela, elle
   échoue sur ce package.

   ```sh
   npm login
   pnpm install
   pnpm build
   pnpm --filter @etiennea20/<package> publish --registry https://registry.npmjs.org
   ```

6. Les versions suivantes passent par le flux normal (changeset, PR « chore: version des
   packages ») : la CI publie sur npmjs.com puis sur GitHub Packages.
