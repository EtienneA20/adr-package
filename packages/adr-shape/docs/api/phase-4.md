# Proposition d'API : phase 4 (interface MUI et configurateur)

Statut : **validée** (réponses au § 9), **implémentée** ; les écarts constatés en codant sont
au § 10. Les TSDoc ci-dessous sont résumés ; le code a le TSDoc complet exigé par le
`CLAUDE.md` racine.

> Noms revus en phase 7 : certains éléments cités ici ont été renommés ou retirés
> ([`phase-7.md`](phase-7.md), § 3). `SKILLS.md` fait foi.

La phase livre l'interface prête à l'emploi (`/mui`) au-dessus de l'éditeur headless de la
phase 3, et le configurateur par étapes : moteur pur dans le cœur, hook dans `/react`, stepper
dans `/mui`. Elle reprend aussi deux contraintes reportées de la phase 3 (D-028, point 4) :
verrou d'ancre et axe de symétrie actif. Hors périmètre, comme prévu par le plan :
`MaterialPicker` (phase 6), `EdgeProfileEditor` et vue en coupe (phase 5), exports DXF et
gabarit (phase 6 : le menu d'export est extensible pour les accueillir).

## 0. Décisions proposées

| Réf.  | Décision                                                                                                                                                                                                                                                         |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-031 | **Panneaux indépendants** : chaque panneau de `/mui` lit le store par les hooks de `/react` et fonctionne seul sous un `ShapeEditorProvider` ; `ShapeEditor` n'est qu'une mise en page qui les assemble (panneaux choisis par props).                            |
| D-032 | **Thème du canevas dérivé du thème MUI** au rendu, par les couleurs **résolues** : Konva dessine dans un canevas et ne lit pas les variables CSS. Avec `cssVariables`, on lit les variables calculées sur le conteneur, relues quand le mode change.             |
| D-033 | **Pas de react-hook-form dans l'éditeur** : les champs numériques des panneaux sont contrôlés par le store (valeur affichée = document) et valident à la sortie du champ ou sur Entrée, en une commande. Un formulaire RHF n'apporterait qu'une copie de l'état. |
| D-034 | **Moteur du configurateur pur** (`src/configurator/`, cœur) : étapes déclaratives, statut de chaque étape calculé à partir du document, navigation ; `useConfigurator` (`/react`) n'ajoute que l'état React et le brouillon.                                     |
| D-035 | **Brouillon par adaptateur** : l'application fournit `IDraftStorage` (texte en lecture / écriture, asynchrone) ; `/react` fournit l'adaptateur `localStorage`. Le brouillon est relu par un analyseur injecté (`parseShapeDocument` de `/schema` en pratique).   |
| D-036 | **Locale de l'interface** : `IShapeUiLocale` contient la locale de l'éditeur (`IEditorLocale`) et les textes des panneaux ; `SHAPE_UI_LOCALE_FR` (par défaut) et `SHAPE_UI_LOCALE_EN`. Surcharge partielle profonde par `mergeShapeUiLocale`.                    |

## 1. Catégories

| Dossier                 | Sous-chemin | Contenu                                                                | Éléments |
| ----------------------- | ----------- | ---------------------------------------------------------------------- | -------- |
| `src/configurator/`     | principal   | Étapes, statut, navigation, brouillon sérialisé                        | ~12      |
| `src/react/`            | `/react`    | Ajouts : `useConfigurator`, adaptateur `localStorage`, symétrie active | +8       |
| `src/mui/`              | `/mui`      | Point d'entrée seul (réexporte les trois catégories suivantes)         | 0        |
| `src/mui-editor/`       | `/mui`      | `ShapeEditor`, `ShapeToolbar`, thème du canevas dérivé, locale         | ~12      |
| `src/mui-panels/`       | `/mui`      | Inspecteurs, cotes, pièces, grille, calques, validation, export        | ~18      |
| `src/mui-configurator/` | `/mui`      | `ConfiguratorStepper`                                                  | ~2       |
| `src/icons/` (privée)   | `/mui`      | Icônes SVG en trait des outils (pas de `@mui/icons-material`)          | —        |

Découpage comme adr-react (`src/mui/` ne contient que l'`index.ts` du sous-chemin) : une
catégorie unique dépasserait la quinzaine d'éléments (leçon de `/react`, 50 exports).

Ajouts aux catégories existantes : `path` (`IAnchor.locked`), `command`
(`SET_ANCHOR_LOCKED`), `edit` (`mirrorPartner`), `schema` (champ `locked`, sans migration,
D-020), `selection` et `react` (ancres verrouillées ni déplacées ni supprimées).

Nouveau code : `EShapeErrorCode.ANCHOR_LOCKED` (commande refusée sur une ancre verrouillée,
comme `PART_LOCKED`).

## 2. Cœur

### 2.1 `configurator`

```ts
/** Étape d'un configurateur, déclarative et sérialisable hors fonctions. */
export interface IConfiguratorStep {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  /** Pièces éditées à cette étape : les autres sont verrouillées dans l'éditeur. Toutes par défaut. */
  readonly partIds?: readonly string[];
  /** Problèmes bloquants de l'étape (liste vide : étape valide). */
  readonly validate?: (document: IShapeDocument) => readonly IConfiguratorIssue[];
  /** Étape affichée seulement si vrai (ex. option choisie à une étape précédente). */
  readonly isVisible?: (document: IShapeDocument) => boolean;
}

export interface IConfiguratorIssue {
  readonly message: string;
  /** Lien facultatif vers l'élément en cause (sélectionné au clic dans le stepper). */
  readonly target?: SelectionItem;
}

export const EStepStatus = {
  UNTOUCHED: "untouched", // jamais ouverte
  MODIFIED: "modified", // document changé depuis la dernière validation de l'étape
  VALID: "valid",
  ERROR: "error",
} as const;

export interface IConfiguratorState {
  readonly activeStepId: string;
  /** Étapes ouvertes au moins une fois, dans l'ordre. */
  readonly visited: readonly string[];
  /** Empreinte du document à la dernière validation réussie de chaque étape. */
  readonly validatedAt: Readonly<Record<string, string>>;
}

export function createConfiguratorState(steps, document): IConfiguratorState;
export function configuratorStatus(steps, state, document): readonly IStepStatus[];
export function canGoToStep(steps, state, document, stepId): boolean;
export function goToStep(steps, state, document, stepId): IConfiguratorState; // ShapeError si interdit
export function nextStep(steps, state, document): IConfiguratorState; // valide l'étape courante
export function previousStep(steps, state, document): IConfiguratorState;

/** Brouillon : document sérialisé + état, texte JSON déterministe. */
export interface IConfiguratorDraft {
  readonly document: IShapeDocument;
  readonly state: IConfiguratorState;
  readonly savedAt: string;
}
export function serializeDraft(draft): string;
export function parseDraft(text, parseDocument): IConfiguratorDraft; // ShapeError INVALID_DRAFT
```

Règles : navigation libre vers une étape déjà validée et vers la première étape non validée ;
`nextStep` refuse (ShapeError `STEP_INVALID`) si `validate` renvoie des problèmes ; une
étape invisible est sautée et ne bloque pas. L'empreinte (`validatedAt`) est le
`serializeDocument` haché (FNV-1a, pur) : une étape validée repasse à `MODIFIED` si le
document change, sans observer les commandes. `savedAt` est fourni par l'appelant (pas
d'horloge dans le cœur).

### 2.2 Verrou d'ancre et symétrie

- `IAnchor.locked?: boolean`, commande `SET_ANCHOR_LOCKED` (inverse exact). Une ancre
  verrouillée n'est ni déplacée, ni supprimée, ni convertie ; ses poignées non plus.
- `mirrorPartner(path, index, axis): number | undefined` (`edit`) : ancre symétrique d'une
  ancre par rapport à un axe (position miroir à `EPSILON` près), pour l'édition symétrique.

## 3. `/react` (ajouts)

| Élément                               | Rôle                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useConfigurator(steps, options)`     | État, statuts, navigation ; verrouille les pièces hors de `partIds` ; brouillon                                             |
| `IUseConfiguratorOptions` / `…Result` | `storage`, `parseDocument`, `saveDelayMs` (500), `onComplete`                                                               |
| `IDraftStorage`                       | `load(): Promise<string \| undefined>`, `save(text)`, `clear()`                                                             |
| `createLocalStorageDraft(key)`        | Adaptateur `localStorage` (erreurs de quota avalées, comme `useColorMode` d'adr-react)                                      |
| `ISymmetrySettings`, `useSymmetry()`  | Axe actif `{ partId, axis }` dans le store : un glisser d'ancre déplace aussi sa partenaire (une seule entrée d'historique) |

Le verrou des pièces hors étape est un état de l'éditeur (non enregistré dans le document) :
il ne pollue ni l'historique ni le brouillon.

## 4. `/mui`

Tous les composants : props documentées, `sx` fusionné, textes de `IShapeUiLocale`, couleurs
du thème MUI uniquement, cibles de 44 px, utilisables au clavier.

| Composant                                                                          | Contenu                                                                                                                                                                       |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ShapeEditor`                                                                      | Fournisseur + barre d'outils + canevas + panneaux latéraux (onglets sous 996 px). Props : `document`, `onDocumentChange`, `tools`, `panels`, `locale`, `canvasProps`, `slots` |
| `ShapeToolbar`                                                                     | Outils (`ToggleButtonGroup`, icône + infobulle + raccourci), annuler / refaire, zoom (+, −, ajuster), aimantation                                                             |
| `AnchorInspector`                                                                  | Ancre sélectionnée : x, y (absolu ou relatif à l'origine), type d'ancre, poignées (longueur, angle en degrés), verrou                                                         |
| `SelectionInspector`                                                               | Sélection multiple : déplacement exact (dx, dy), dupliquer, supprimer                                                                                                         |
| `DimensionPanel`                                                                   | Liste des cotes, valeur pilotante éditable, mode pilotant (échelle / extrémité), suppression                                                                                  |
| `PartList`                                                                         | Pièces : renommer, visibilité, verrou, ordre, supprimer (confirmation par `useConfirm` d'adr-react)                                                                           |
| `GridSettings`                                                                     | Pas de grille, sous-divisions, unité d'affichage, rayon et types d'aimantation, pas d'angle                                                                                   |
| `ReferenceImagePanel`                                                              | Calques : ajouter (fichier image → URL objet), opacité, visibilité, verrou, calibrer (lance l'outil puis demande la distance)                                                 |
| `ValidationPanel`                                                                  | Problèmes du document groupés par pièce ; clic : sélection et cadrage sur l'élément ; `EmptyState` si aucun                                                                   |
| `ExportMenu`                                                                       | Formats déclaratifs (`IExportFormat`) : SVG 1:1 et JSON fournis, DXF / gabarit ajoutés en phase 6 ; téléchargement                                                            |
| `ConfiguratorStepper`                                                              | Étapes (`Stepper` MUI, vertical sous 600 px), statut par étape (icône + texte, pas de couleur seule), Précédent / Suivant, problèmes de l'étape                               |
| `useMuiCanvasTheme()`                                                              | `ICanvasTheme` dérivé du thème MUI et du mode courant (D-032)                                                                                                                 |
| `canvasThemeFromPalette(palette)`                                                  | Version pure (couleurs déjà résolues), pour un thème MUI sans `cssVariables`                                                                                                  |
| `IShapeUiLocale`, `SHAPE_UI_LOCALE_FR`, `SHAPE_UI_LOCALE_EN`, `mergeShapeUiLocale` | Locale de l'interface (D-036)                                                                                                                                                 |

Correspondance thème MUI → canevas : fond `background.paper`, grille `divider`, pièces
`text.primary`, remplissage `action.hover`, sélection et poignées `primary.main`, survol
`primary.light`, cotes `info.main`, guides `secondary.main`, erreurs `error.main`,
avertissements `warning.main`, police `typography.fontFamily`. Avec `AdrThemeProvider`, le
canevas prend l'accent violet de la section shape sans code supplémentaire.

Réutilisation d'adr-react (`/mui`) : `useConfirm` (suppression d'une pièce), `EmptyState`
(panneaux vides), `DownloadButton` n'est pas repris (il affiche des erreurs d'API HTTP ;
l'export est local).

## 5. Accessibilité

- Chaque panneau est une région nommée (`aria-labelledby` sur son titre).
- Les champs numériques ont un libellé visible avec l'unité (« X (mm) »), `inputMode="decimal"`,
  séparateur décimal de la locale, erreur de saisie annoncée (`aria-invalid` + texte d'aide).
- Les statuts du stepper sont aussi écrits (texte masqué visuellement) : jamais la couleur seule.
- Raccourcis affichés dans les infobulles et dans `aria-keyshortcuts` des boutons d'outil.
- Audit axe sans erreur sur la page `ShapeEditor` et la démo du configurateur, en clair et en
  sombre (§ 9, point 1).

## 6. Taille

Budget proposé : `/mui` 20 kB (peers ignorées) ; le cœur gagne ~1,5 kB (configurateur,
verrou), sous le plafond de 30 kB (D-029).

## 7. Tests et validation

| Propriété ou scénario                                                                     | Où                 |
| ----------------------------------------------------------------------------------------- | ------------------ |
| `parseDraft ∘ serializeDraft` = identité ; texte déterministe                             | configurator       |
| Une étape validée repasse à `MODIFIED` dès que le document change, et à `VALID` si annulé | configurator       |
| `goToStep` n'atteint jamais une étape au-delà de la première non validée                  | configurator       |
| Commande sur une ancre verrouillée : refusée, document inchangé                           | command, selection |
| `mirrorPartner` sur `mirrorComplete` : chaque ancre a sa partenaire                       | edit               |
| Hooks `useConfigurator` (brouillon restauré, sauvegarde retardée), `useSymmetry`          | react (jsdom)      |
| Chaque panneau : rendu, nom accessible des contrôles, saisie → commande, annulation       | mui (jsdom)        |
| Thème : `useMuiCanvasTheme` suit la bascule clair / sombre                                | mui (jsdom)        |
| E2E : configurateur à trois étapes (navigation, étape en erreur, brouillon rechargé)      | apps/docs          |
| E2E : audit axe de `ShapeEditor` et du configurateur, clair et sombre                     | apps/docs          |

Couverture : 100 % pour `configurator` (`STRICT_COVERAGE`), 90 % pour `/react` et `/mui`.
Documentation : pages `docs/shape/composants/` (une par composant `/mui`, démo live), guide
« Configurateur » (étapes, brouillon, intégration Next.js), démo du configurateur à trois
étapes (plaque : forme, trous, finition) sans vocabulaire métier dans `src/`.

## 8. Dépendances

Déjà prévues (D-006) : `@mui/material` ^9, `@emotion/react`, `@emotion/styled`,
`@etiennea20/adr-react` (peer optionnelles de `/mui`, et devDependencies). Conséquence à
noter : `@etiennea20/adr-react/mui` importe `@etiennea20/adr-misc` et
`@etiennea20/adr-misc/contract` (zod), qu'une application devra donc installer pour `/mui`.

## 9. Points à trancher dans la relecture

1. **Audit d'accessibilité** : nouvelle devDependency `@axe-core/playwright` dans `apps/docs`
   (audit dans le vrai navigateur, contrastes compris), ou `axe-core` + test jsdom dans le
   package (plus rapide, mais jsdom ne calcule pas les contrastes) ? Recommandé : la première.
2. **adr-react dans `/mui`** : l'utiliser (cohérence, plan et `CLAUDE.md`), au prix
   d'adr-misc et zod à installer chez le consommateur ; ou ne dépendre que de
   `@mui/material` (et recoder la confirmation et l'état vide, ~2 composants) ? Recommandé :
   adr-react, peer `>=0.6 <1`.
3. **Verrou d'ancre et symétrie active** dans cette phase (comme prévu par D-028), ou
   reportés en phase 7 pour garder la phase centrée sur l'interface ?
4. **Découpage** : une PR (comme la phase 3), ou deux (4a : cœur, `/react`, configurateur ;
   4b : `/mui`, docs, e2e) ?

Réponses (relecture du 2026-12-14) :

1. `@axe-core/playwright` dans `apps/docs`, accepté.
2. adr-react dans `/mui`, peer `>=0.6.0 <1.0.0`, accepté.
3. Laissé au choix de l'implémentation : verrou d'ancre et symétrie active sont livrés dans
   cette phase.
4. Une seule PR.

## 10. Écarts de l'implémentation

Constatés en codant la phase ; à valider avec le reste dans la PR.

### Catégories et nombre d'exports

| Dossier                 | Exports | Contenu                                                                                   |
| ----------------------- | ------- | ----------------------------------------------------------------------------------------- |
| `src/symmetry/`         | 3       | `ISymmetryAxis`, `mirrorPartner`, `symmetricCommand` (catégorie du cœur, et non `edit`)   |
| `src/configurator/`     | 14      | étapes, statuts, état, navigation, brouillon (voir ci-dessous)                            |
| `src/mui-theme/`        | 11      | locales FR / EN, fusion, fournisseur, `useShapeUiLocale`, palette et thème du canevas     |
| `src/mui-editor/`       | 4       | `ShapeEditor`, `ShapeToolbar` et leurs props                                              |
| `src/mui-panels/`       | 14      | les huit panneaux, `IExportFormat`, `IExportedFile`, `defaultExportFormats`, `IImageFile` |
| `src/mui-configurator/` | 2       | `ConfiguratorStepper` et ses props                                                        |

`/mui` est réparti en quatre catégories `mui-*` (au lieu de trois) pour éviter les cycles :
`mui-theme` ← `mui-shared` (privée) ← `mui-panels` ← `mui-editor`. Catégories privées :
`mui-icons` (icônes au trait dessinées pour le package), `mui-shared` (champ numérique et
champ texte validés à la sortie, cadre de panneau, bouton icône, garde d'erreurs) et
`mui-test-utils` (rendu sous un éditeur, réservé aux tests). Le glob `src/mui*/**` d'ESLint
(`optionalPeers`) et du projet Vitest `dom` les couvre toutes.

### Verrou d'ancre

- Pas de code `EShapeErrorCode.ANCHOR_LOCKED` : comme le verrou de pièce (phase 3), le verrou
  d'ancre relève de l'**éditeur**. `applyCommand` ne le vérifie pas (une application peut
  toujours modifier son document) ; les gestes l'annoncent (« Ancre verrouillée »),
  `moveSelectionCommand` et `deleteSelectionCommand` ignorent l'ancre et ses poignées, et une
  cote pilotante qui la déplacerait est refusée (`NOT_DRIVABLE`, « son ancre déplacée est
  verrouillée » ; mise à l'échelle d'une pièce qui a des ancres verrouillées : idem).
- `SET_ANCHOR_LOCKED` retire le champ `locked` au déverrouillage (document identique à
  l'original) ; `updateAnchor` le conserve. Le canevas remplit une ancre verrouillée avec
  `colors.partLocked`.

### Symétrie

- `mirrorPartner(contour, anchorId, axis, tolerance?)` renvoie l'**identifiant** de l'ancre
  partenaire (le reflet le plus proche à `DEFAULT_SYMMETRY_TOLERANCE` = 0,01 mm près, nouvelle
  constante de `units`) ; une ancre sur l'axe est sa propre partenaire. `ANCHOR_NOT_FOUND` si
  l'ancre n'existe pas.
- `symmetricCommand(document, command, axis)` complète une commande par son reflet
  (`MOVE_ANCHOR` : une ancre sur l'axe y reste ; `SET_HANDLE` ; `SET_ANCHOR_KIND` ;
  `REMOVE_ANCHOR`), lots compris ; la première ancre d'une paire l'emporte. Un partenaire
  absent ou verrouillé laisse la commande seule ; une insertion n'est pas reflétée (la
  position miroir sur le segment partenaire n'est pas garantie). Le store l'applique dans
  `execute` quand un axe est actif : une seule entrée d'historique.
- `ISymmetryAxis { partId, axis }` remplace `ISymmetrySettings` ; `useSymmetry()` renvoie
  `{ symmetry, setSymmetry }`, option `symmetry` du store. Le canevas dessine l'axe actif en
  tirets (`colors.symmetryAxis`, nouvelle couleur d'`ICanvasTheme`).

### Configurateur

- Nouveaux codes d'erreur : `STEP_NOT_FOUND`, `STEP_NOT_REACHABLE`, `STEP_INVALID` (détails :
  `stepId`, `issues`) et `INVALID_DRAFT`.
- Statut : une étape non visitée est « à faire » ; une étape avec des problèmes est « à
  corriger » si elle n'est pas active, ou si l'utilisateur a déjà tenté de la franchir ;
  sans problème, elle est « validée » si son empreinte n'a pas changé depuis sa validation,
  « modifiée » si elle a changé (depuis sa validation, sinon depuis le document de départ).
  Une étape est atteignable si elle est validée ou si toutes les précédentes le sont.
- Empreinte d'une étape : FNV-1a du JSON stable de `select(document)`, à défaut des pièces de
  `partIds` et de leurs cotes, à défaut du document entier.
- **`useConfigurator` ne verrouille pas les pièces hors de `partIds`** : il faudrait filtrer
  toutes les fonctions de sélection et de gestes par un état supplémentaire. `partIds` ne sert
  qu'à l'empreinte ; une application qui veut ce verrou utilise `SET_PART_LOCKED`.
- Brouillon : format `adr-shape-configurator-draft`, version 1 (`serializeDraft` /
  `parseDraft`) ; la restauration dépend de l'identité du stockage (le créer une fois).

### `/mui`

- **Thème du canevas (D-032 révisée)** : au lieu des variables CSS calculées, la palette du
  mode actif est lue dans `theme.colorSchemes[mode]` (mode = attribut `data-theme` de `<html>`,
  lu par `useColorMode` d'adr-react), à défaut `theme.palette`. Les couleurs y sont déjà
  résolues, sans accès au DOM ni observation de styles. Correspondance : fond
  `background.default`, grille `text.primary` à 7 % (16 % pour les lignes principales),
  remplissage `text.primary` à 6 %, pièce verrouillée `text.secondary`, survol
  `primary.main` à 60 %, règles `background.paper`, cadre des calques `divider`, axe de
  symétrie `info.main`. Une couleur que MUI ne sait pas rendre transparente est gardée opaque.
- **`ShapeEditor`** : props `document`, `store`, `options` (`onDocumentChange` y passe),
  `locale`, `canvasTheme`, `height`, `tools`, `symmetryAxis`, `panels` (nœud React ; `null`
  pour aucun), `toolbarActions` (menu d'export par défaut) et `canvasProps`. Pas de `slots` ni
  d'onglets : sous `md`, les panneaux passent sous le canevas.
- **`ShapeToolbar`** : `getViewSize` (zoom et ajustement affichés seulement s'il est donné ;
  ajustement ignoré tant que le canevas n'a pas de taille), `symmetryAxis`, enfants ajoutés à
  la fin. Raccourcis dans l'infobulle et `aria-keyshortcuts`, d'après `DEFAULT_SHORTCUTS`
  (une liaison surchargée par l'application n'y apparaît pas).
- **`AnchorInspector`** : coordonnées dans le repère de la pièce seulement (pas de bascule
  absolu / relatif). **`PartList`** : pas de visibilité (le modèle n'a pas de pièce masquée ;
  à ajouter avec la vue 3D si besoin) ; un bouton « Sélectionner » par pièce. **`GridSettings`**
  : pas de choix des types d'aimantation. **`ValidationPanel`** : liste à plat (gravité et
  pièce écrites) ; choisir un problème sélectionne sa pièce, sans cadrage.
  **`ReferenceImagePanel`** : image gardée en **data URL** (une URL objet meurt avec la page
  alors que le document se sérialise), prop `readImage` pour téléverser à la place.
  **`ExportMenu`** : `IExportFormat.write(document)`, `onExport` (fichier `IExportedFile`) ;
  `defaultExportFormats(locale)` remplace la constante `DEFAULT_EXPORT_FORMATS` (libellés
  traduits).
- **`ConfiguratorStepper`** : props `configurator`, `children` (nœud ou fonction de l'étape
  active) et `orientation` (pas de bascule automatique sous 600 px). MUI 9 rend un stepper non
  linéaire à boutons comme une liste d'onglets (`tablist`, flèches du clavier) : chaque
  `StepButton` doit être l'enfant direct de son `Step`. Statuts écrits en clair (pas masqués
  visuellement) ; focus sur le titre de l'étape à chaque changement.
- Locale : `mergeShapeUiLocale` fusionne à toute profondeur ; `ShapeUiLocaleProvider` et
  `useShapeUiLocale` servent les panneaux utilisés hors de `ShapeEditor`.
- `EmptyState` d'adr-react n'est pas repris : un panneau vide n'affiche qu'une phrase, le bloc
  bordé d'`EmptyState` alourdissait une colonne de panneaux. `useConfirm` l'est (suppression
  d'une pièce, par son option `action`).
- Cibles tactiles : boutons MUI `small` (environ 34 px), pas 44 px ; à revoir avec la démo
  mobile de la phase 7.
- Infobulles des boutons icônes en `describeChild` : sans cela MUI pose un `aria-label` sur le
  `<span>` qui entoure le bouton (nécessaire pour un bouton désactivé), attribut interdit sur
  un élément générique.

### Taille

`/mui` pèse 10,4 kB (peers et cœur ignorés) : budget fixé à 15 kB au lieu de 20 kB.
