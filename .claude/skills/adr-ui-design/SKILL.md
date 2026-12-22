---
name: adr-ui-design
description: "À utiliser pour concevoir, styliser ou relire une interface (application React, page de documentation, tableau de bord) selon les règles d'UI adr : interface épurée, rayons imbriqués, mouvements utiles (pulsation de réussite, agrandissement, icônes en fondu flou, balayage, fin de défilement élastique), dialogues mis en avant, cibles faciles à atteindre, peu de choix à la fois, réponse rapide, responsive mobile et accessible. Ne définit aucune couleur : la palette est choisie par le développeur de chaque projet. Donne les rôles de couleur à remplir, les rayons, les durées, les règles des composants (navbar, menus, boutons, cartes, tableaux, dialogues) et une checklist."
metadata:
  generated-by: adr-package/install-skills
  source: packages/adr-react/skills-src/adr-ui-design.md
---

<!-- Généré par `pnpm run install:skills` à partir de packages/adr-react/skills-src/adr-ui-design.md, ne pas modifier à la main. -->

# Règles d'UI adr

Règles d'interface communes aux projets @etiennea20 : forme, mouvement, disposition,
accessibilité. À suivre pour toute nouvelle interface, et pour relire une interface existante.

## La couleur n'est pas définie ici

Ce skill ne contient **aucune couleur**, et n'en suggère aucune. Chaque projet a la sienne.

- **Nouveau projet** : demander sa palette au développeur (ou sa charte) avant d'écrire les
  styles. Ne pas en inventer une, ne pas reprendre celle de la documentation d'adr-package ni les
  valeurs par défaut de `@etiennea20/adr-react`.
- **Projet existant** : garder sa palette. Une relecture selon ce skill ne change pas les couleurs.
- Les règles ci-dessous ne parlent que de **rôles** (« fond », « accent ») et de **contraste**.

### Rôles à remplir par le projet

Chaque couleur passe par une variable CSS nommée d'après son rôle, jamais d'après sa teinte.
Aucune couleur en dur dans un composant.

| Token                   | Rôle                                                             |
| ----------------------- | ---------------------------------------------------------------- |
| `--adr-bg`              | Fond de page                                                     |
| `--adr-surface`         | Navbar, cartes, champs, dialogues                                |
| `--adr-muted`           | Pied de page, en-têtes de tableau, survol d'un menu              |
| `--adr-border`          | Bordures et séparateurs                                          |
| `--adr-text`            | Texte principal, titres                                          |
| `--adr-text-2`          | Texte secondaire, liens de menu inactifs                         |
| `--adr-accent`          | Aplat de l'action principale                                     |
| `--adr-accent-text`     | Texte et liens en accent, lisibles sur le fond                   |
| `--adr-accent-hover`    | Survol de l'aplat : le contraste avec son texte ne baisse jamais |
| `--adr-accent-soft`     | Fond teinté (sélection, élément actif)                           |
| `--adr-accent-contrast` | Texte posé sur l'aplat                                           |
| `--adr-success`         | Réussite                                                         |
| `--adr-error`           | Échec, action destructive                                        |

- Un seul accent par écran ; les neutres portent le reste.
- Contraste vérifié pour chaque couple texte / fond, dans chaque mode : ≥ 4,5:1 pour le texte,
  ≥ 3:1 pour les icônes et les bordures de champ.
- Une information n'est jamais portée par la couleur seule : ajouter un texte, une icône ou un
  soulignement.

### Mode clair et sombre

Quand le projet propose les deux modes :

- La bascule a deux états. L'utilisateur choisit, le thème du système n'est pas suivi.
- Les tokens sont déclarés sur `:root`, puis redéfinis sur `html[data-theme="dark"]` : les
  composants ne connaissent pas le mode.
- Le choix est mémorisé et appliqué **avant** le premier rendu (cookie relu par le serveur, ou
  `localStorage` relu par un court script en tête de page), pour éviter un flash.
- Le bouton est une icône dans un `<button>`, avec un `aria-label` qui décrit l'action.

## Principes

1. **Épuré** : aplats et bordures fines de 1 px. L'information prime sur la décoration.
2. **Le mouvement explique** : il montre d'où vient un élément, ce qui a changé, ce qui a réussi.
   Un mouvement qui n'explique rien est retiré.
3. **Interdits** : dégradés, halos, ombres portées décoratives, effets qui suivent le pointeur,
   cartes qui se soulèvent au survol, liseré coloré à gauche des cartes, emoji utilisés comme
   icônes, animation en boucle hors chargement.
4. **Flou** : réservé à deux usages, l'arrière-plan d'un dialogue et le passage d'une icône à
   l'autre. Pas de verre dépoli ailleurs.
5. **Mobile d'abord** : tout écran fonctionne à 360 px de large, sans défilement horizontal de la
   page.
6. **Accessible** : contraste, clavier, focus visible, mouvements réduits (voir plus bas).

## Forme

| Token / règle            | Valeur                                                                  |
| ------------------------ | ----------------------------------------------------------------------- |
| `--adr-radius`           | `0.625rem` : cartes, tableaux, blocs de code                            |
| `--adr-radius-sm`        | `0.4rem` : boutons, éléments de menu, pastilles d'icône                 |
| Pilules (badges)         | `999px`                                                                 |
| Titre principal          | `clamp(2.2rem, 6vw, 3.5rem)`, graisse 750, `letter-spacing: -0.035em`   |
| Titres de page / section | graisse 700, `letter-spacing` entre `-0.025em` et `-0.015em`            |
| Surtitre                 | `0.8rem`, majuscules, `letter-spacing: 0.08em`                          |
| Police de texte          | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial` |
| Police de code           | `ui-monospace, "Cascadia Code", "JetBrains Mono", Menlo, Consolas`      |

### Rayons imbriqués

Quand un élément arrondi en contient un autre près de son bord, les deux courbes sont
concentriques :

**rayon extérieur = rayon intérieur + padding**

```css
.search {
  --inner: var(--adr-radius-sm);
  --pad: 0.4rem;

  padding: var(--pad);
  border-radius: calc(var(--inner) + var(--pad));
}

.search button {
  border-radius: var(--inner);
}
```

- Concerne les groupes de boutons, champs avec bouton intégré, menus, vignettes dans une carte,
  blocs de commande, messages avec action.
- Partir du rayon intérieur et calculer l'extérieur. Si l'extérieur est imposé, calculer
  l'intérieur : `max(0px, extérieur − padding)`.
- Quand le padding dépasse environ `1rem`, les courbes ne se lisent plus ensemble : chaque
  élément garde le rayon de l'échelle (un bouton dans une carte à `1.5rem` de padding).

## Mouvement

| Token                 | Valeur                              | Usage                                       |
| --------------------- | ----------------------------------- | ------------------------------------------- |
| `--adr-duration`      | `150ms`                             | Couleur, bordure, icônes                    |
| `--adr-duration-move` | `250ms`                             | Agrandissement, balayage, dialogue          |
| `--adr-ease`          | `cubic-bezier(0.2, 0, 0, 1)`        | Tout déplacement ou changement de taille    |
| `--adr-ease-spring`   | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Pulsation, retour élastique : bref et léger |

- Aucune animation ne dépasse 400 ms et aucune ne bloque la saisie ou le clic.
- La sortie est au moins aussi rapide que l'entrée.
- Animer `transform`, `opacity`, `clip-path` et `filter`. La taille ne s'anime que pour un
  agrandissement, sur une zone limitée.

### Confirmer une réussite : pulsation du bouton

Le bouton d'envoi porte lui-même le résultat : libellé, puis chargement, puis coche avec **une**
pulsation, puis retour au libellé.

```css
@keyframes adr-pulse {
  50% {
    transform: scale(1.05);
  }
}

.submit[data-state="success"] {
  animation: adr-pulse 300ms var(--adr-ease-spring);
}
```

- Seulement après la réponse du serveur, jamais au clic, et jamais pour un échec.
- La largeur du bouton ne saute pas entre les états. La coche reste environ 1,5 s.
- La réussite est aussi annoncée (`role="status"`) : la pulsation ne se voit pas partout.

### Agrandir ou rétrécir plutôt que remplacer

Un élément qui change de contenu ou de taille se transforme, il n'est pas échangé d'un coup :
section dépliée, ligne qui s'ouvre, champ de recherche qui s'élargit, bouton qui devient un
formulaire court.

```css
.panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--adr-duration-move) var(--adr-ease);
}

.panel[data-open="true"] {
  grid-template-rows: 1fr;
}

.panel > * {
  min-height: 0;
  overflow: hidden;
}
```

- L'élément grandit depuis l'endroit cliqué et y retourne en se fermant.
- Fermé, son contenu n'est ni atteignable au clavier ni lu (`hidden`, `inert` ou démontage).
- Avec MUI : `Collapse` (vertical ou horizontal).

### Enchaîner deux icônes : fondu légèrement flou

Quand une icône en remplace une autre au même endroit (croix / coche, soleil / lune, copier /
copié, afficher / masquer), les deux se superposent et se croisent.

```css
.icon-swap {
  display: inline-grid;
}

.icon-swap > * {
  grid-area: 1 / 1;
  transition:
    opacity var(--adr-duration) ease,
    filter var(--adr-duration) ease,
    transform var(--adr-duration) var(--adr-ease);
}

.icon-swap > [data-active="false"] {
  filter: blur(4px);
  opacity: 0;
  transform: scale(0.8);
}
```

- Flou de 2 à 4 px : il masque le croisement, il ne se remarque pas.
- Le nom accessible du bouton change avec l'état ; les deux icônes sont `aria-hidden`.

### Fin de défilement élastique

Dans une zone qui défile (tableau, liste, panneau), arriver au bout se sent : le contenu dépasse
de quelques pixels puis revient.

- Garder le défilement natif. Le rebond ne s'ajoute qu'au bout, à la molette ou au doigt, par un
  `transform` amorti (12 px au plus) puis un retour de 250 ms.
- Laisser faire le système quand il a déjà son rebond (iOS, macOS) : ne pas en ajouter un second.
- `overscroll-behavior: contain` tant que la zone déborde, pour que la page ne prenne pas le
  relais ; sinon la page doit pouvoir défiler.
- L'en-tête fixe du tableau et la barre de défilement ne bougent pas.

### Faire apparaître : balayage

Un élément qui arrive se dévoile dans le sens de lecture, au lieu de surgir.

```css
@keyframes adr-reveal {
  from {
    clip-path: inset(0 100% 0 0);
    opacity: 0;
  }

  to {
    clip-path: inset(0);
    opacity: 1;
  }
}

.reveal {
  animation: adr-reveal var(--adr-duration-move) var(--adr-ease);
}
```

- Pour ce qui arrive vraiment : résultats chargés, ligne ajoutée, message, bloc déplié. Une seule
  fois, jamais à chaque nouveau rendu, tri ou changement de page.
- Pas sur le texte principal d'une page, qui doit être lisible tout de suite.
- Liste : décalage de 20 ms par élément, sur les 8 premiers ; les suivants arrivent ensemble.
- Le contenu est dans le DOM dès le départ : sans animation, il est simplement visible. Retirer
  le `clip-path` à la fin, sinon il coupe le contour de focus.

### Mouvements réduits

Sous `@media (prefers-reduced-motion: reduce)`, pulsation, balayage, rebond, agrandissement et
flou des icônes disparaissent : l'état final s'affiche directement. Aucune information ne dépend
d'un mouvement.

## Dialogues

Un dialogue interrompt : l'intention doit se voir.

- L'arrière-plan est **flouté et assombri** (`backdrop-filter: blur(6px)` et voile), pour que
  seule la question reste nette. Le voile suffit si le flou n'est pas pris en charge.
- Il arrive avec une légère mise à l'échelle (0,96 à 1), en 250 ms au plus.
- Une seule question, dans le titre. Le bouton nomme l'action (« Supprimer le livre »), pas « OK ».
- Focus piégé puis rendu à l'élément d'origine, fermeture par Échap, `aria-labelledby`.
- Réservé aux décisions et aux saisies courtes. Menus, infobulles et messages ne floutent rien.

## Interaction

### Des cibles grandes et proches

Plus une cible est grande et proche du pointeur, plus elle est rapide à atteindre.

- Cible d'au moins 44 × 44 px au doigt, même si l'icône est plus petite ; 32 px suffisent à la
  souris dans une liste dense. Au moins 8 px entre deux cibles isolées.
- Toute la surface est cliquable : ligne de menu entière, carte entière, libellé d'une case.
- L'action est placée là où se trouve déjà l'utilisateur : bouton d'envoi sous le dernier champ,
  actions d'une ligne dans la ligne, menu ouvert contre son bouton.
- Sur mobile, l'action principale est en bas, sur toute la largeur.
- Une action destructive est éloignée de l'action courante.

### Peu de choix à la fois

Plus il y a d'options visibles, plus la décision est lente.

- Un seul bouton principal par zone, deux ou trois actions visibles ; le reste dans un menu.
- Navigation : 7 entrées au plus par niveau, regroupées et nommées.
- Une option recommandée ou une valeur par défaut chaque fois que c'est possible.
- Formulaire long : découpé en étapes ou en sections ; réglages avancés repliés.
- Plus de 10 options dans une liste : ajouter une recherche.

### Répondre en moins de 400 ms

Au-delà d'environ 400 ms sans réponse, l'utilisateur décroche. L'interface réagit donc toujours
avant, même si le travail n'est pas fini.

- Retour visible en moins de 100 ms à chaque action : état pressé, bouton en chargement.
- Moins de 400 ms : pas d'indicateur de chargement, qui ne ferait que clignoter. Au-delà :
  squelette à la forme du contenu, ou barre de progression.
- Mise à jour optimiste pour une action sûre et réversible, avec retour en arrière en cas d'échec.
- Garder les données précédentes pendant un rafraîchissement ; précharger au survol d'un lien.
- Au-delà de 10 s : dire ce qui se passe, et permettre d'annuler.

## Composants

### Navbar et menus

- Navbar : fond `surface`, hauteur `3.75rem`, bordure inférieure.
- Lien actif : `accent-text`, graisse 600 et soulignement ; `aria-current="page"`.
- Élément de menu : rayon `--adr-radius-sm`. Survol : fond `muted`. Actif : fond `accent-soft`,
  texte `accent-text`, graisse 600. Pas de barre verticale colorée.

### Boutons

| Variante   | Fond                             | Bordure                    | Texte             |
| ---------- | -------------------------------- | -------------------------- | ----------------- |
| Primaire   | `accent` (survol `accent-hover`) | identique au fond          | `accent-contrast` |
| Secondaire | `surface`                        | `border` (survol `text-2`) | `text`            |
| Icône      | transparent                      | `border`                   | `text-2`          |

- Graisse 600, rayon `--adr-radius-sm`, hauteur minimale 44 px.
- Au survol, seules la couleur et la bordure changent.

### Cartes

- Fond `surface`, bordure `border`, rayon `0.875rem`, padding `1.5rem`.
- Carte cliquable : un seul lien couvre toute la carte ; au survol, la bordure prend l'accent.

### Messages après une action (snackbar)

- Après chaque écriture : réussite dans le rôle `success`, échec dans le rôle `error`, avec une
  icône et le texte du serveur. Rien après une simple lecture.
- En bas à droite (toute la largeur sur mobile), 4 s pour une réussite, 6 s pour un échec, en pause
  au survol et au focus, avec un bouton de fermeture.
- Trois messages empilés au plus ; une réussite ne cache jamais un échec.
- Une erreur de saisie s'affiche sous son champ, pas dans une snackbar.

### Badges, code, tableaux, liens

- **Badge** : pilule, fond `accent-soft`, texte `accent-text`, `0.8rem`, graisse 600.
- **Code** : fond `muted`, bordure `border`, padding `0.1rem 0.35rem` en ligne.
- **Tableaux** : séparateurs de lignes, en-tête sur `muted`, pas de rayures. Le tableau défile
  **dans sa boîte**, avec une fin de défilement élastique ; la page ne défile pas en largeur.
- **Liens dans le texte** : toujours soulignés (1 px, `text-underline-offset: 0.2em`).
- **Focus** : `outline: 2px solid var(--adr-accent-text)`, `outline-offset: 2px`, sur
  `:focus-visible`.

## Responsive

| Largeur  | Comportement                                                         |
| -------- | -------------------------------------------------------------------- |
| > 996 px | Navbar complète, barre latérale fixe, table des matières à droite    |
| ≤ 996 px | Menu burger en tiroir ; la bascule de thème reste dans la barre      |
| ≤ 600 px | Boutons d'action et blocs de commande pleine largeur, titre resserré |

- Grilles en `repeat(auto-fit, minmax(min(16rem, 100%), 1fr))`, sans media query.
- Tailles de titre fluides (`clamp`) plutôt que des paliers.

## Avec `@etiennea20/adr-react`

Le thème et les composants du package appliquent déjà ces règles. Le projet fournit ses couleurs :

```tsx
import { AdrThemeProvider, createAdrTheme } from "@etiennea20/adr-react/mui";

// LIGHT et DARK : couleurs choisies par le développeur du projet.
const theme = createAdrTheme({ palette: { light: LIGHT, dark: DARK } });

<AdrThemeProvider theme={theme}>
  <App />
</AdrThemeProvider>;
```

- Toujours passer `palette` dans un nouveau projet : sans elle, le thème prend les couleurs des
  projets adr.
- Styles par `sx` et la palette du thème (`primary`, `divider`, `text.secondary`), jamais de couleur
  en dur ni de test de `theme.palette.mode`.
- Déjà conformes : `RHFSubmitButton` (pulsation), `HttpSnackbarProvider` (messages), `DataTable`
  (balayage, fin élastique), `ColorModeToggle` et `CopyableText` (fondu d'icônes), `Dialog` et
  `ConfirmDialog` (arrière-plan flouté). Détails : skill `adr-react`.

## Checklist de relecture

- [ ] La palette vient du projet : aucune couleur en dur, aucune couleur inventée.
- [ ] Contraste du texte ≥ 4,5:1 dans chaque mode, liens soulignés, focus visible.
- [ ] Éléments imbriqués : rayon extérieur = rayon intérieur + padding.
- [ ] L'envoi réussi se voit sur le bouton (une pulsation) et il est annoncé.
- [ ] Ce qui s'ouvre s'agrandit, ce qui se ferme rétrécit ; les icônes se croisent en fondu flou.
- [ ] Ce qui arrive se dévoile une seule fois, par balayage ; aucune animation au-delà de 400 ms.
- [ ] Les zones qui défilent ont une fin élastique et ne font pas défiler la page.
- [ ] Derrière un dialogue, la page est floutée et assombrie.
- [ ] Cibles ≥ 44 px, proches de l'endroit où l'on agit ; un seul bouton principal par zone.
- [ ] Chaque action a un retour immédiat ; un squelette au-delà de 400 ms.
- [ ] Tout reste compréhensible avec les mouvements réduits.
- [ ] À 360 px : pas de défilement horizontal de la page.
