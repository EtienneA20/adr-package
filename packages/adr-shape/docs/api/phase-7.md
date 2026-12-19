# Proposition : phase 7 (démos de référence et documentation)

Statut : **validée** le 2026-12-17 (réponses au § 8).

La phase termine la bibliothèque avant sa publication :

- **Trois démos de référence** dans `apps/docs` : couteau, corps de guitare, plaque découpée
  (spécification, § 1). Ce sont les seuls endroits du dépôt avec du vocabulaire métier.
- **Documentation** : prise en main en 5 minutes, intégration Next.js, pages à jour (présentation,
  README, skill), référence d'API générée.
- **Revue finale de l'API** : cohérence des noms, exports inutiles retirés.

Le cœur ne gagne aucune fonctionnalité. Si une démo révèle un manque, deux cas se présentent.
S'il est générique, il est corrigé dans le package et consigné au § 9. Sinon, il reste dans le
code de la démo, comme le ferait une application consommatrice.

## 0. Décisions

| Réf.  | Décision                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-061 | **Démos en blocs live** (` ```jsx live noInline `), comme les pages de composants : l'utilisateur de la doc modifie la démo et voit le résultat. Pages `docs/shape/demos/<démo>.mdx`, le bloc est le code complet de la démo.                                                                                                                                                                                                                                                   |
| D-062 | **API publique uniquement** : la portée des blocs live (`ReactLiveScope`) ne contient que les exports publics des sous-chemins ; une démo n'a donc accès à rien d'autre. Ce qui manque à une démo et qui n'est pas générique s'écrit dans le bloc, comme dans une application.                                                                                                                                                                                                  |
| D-063 | **Ruptures directes, sans dépréciation** : le package n'est publié qu'à la fin de la phase 8 (D-008), il n'a d'ici là aucun consommateur. Un renommage ou un retrait se fait directement, sans `@deprecated` ni alias de transition. Le changeset reste vide. La règle de dépréciation (spécification, § 11) s'applique à partir de la première publication.                                                                                                                    |
| D-064 | **Conventions de noms écrites** dans le `CLAUDE.md` du package, et appliquées au § 3 :<br>- tout objet d'options est une interface exportée et nommée, jamais un type littéral en ligne ;<br>- options propres à une fonction : `I<Fonction>Options` ;<br>- options d'une famille (format, algorithme partagé) : nommées par la famille ;<br>- hooks : `IUse<Hook>Options` et `IUse<Hook>Result` ;<br>- panneaux MUI suffixés `Panel`, `Inspector`, `List`, `Menu` ou `Editor`. |
| D-065 | **Textures du couteau** : trois textures CC0 de plus, de Poly Haven ou ambientCG : un acier brossé pour la lame et deux bois de manche. Même chaîne que la phase 6 (WebP 1K, carte de normales, vignette de 128 px, `LICENSE.md`), environ 70 kB chacune.                                                                                                                                                                                                                       |
| D-066 | **Prise en main vérifiée** : son code est un bloc live, et un test e2e vérifie qu'il affiche un éditeur fonctionnel (dessiner une pièce, annuler). Le guide Next.js n'est pas exécuté : il n'y a pas d'application Next.js dans le dépôt. Son code s'appuie sur l'API vérifiée par les tests du package.                                                                                                                                                                        |

## 1. Démos de référence

Section `docs/shape/demos/` (« Démos de référence », juste après la présentation). Chaque
page contient :

- l'objet et ce que la démo montre, avec des liens vers les guides ;
- la démo, en bloc live modifiable (son code est le code complet) ;
- les limites, c'est-à-dire ce qui reste dans l'application.

Une démo sert d'exemple d'intégration : le bloc est découpé en fonctions nommées (document de
départ, catalogue, étapes, composant), avec des identifiants en anglais et des textes affichés
en français.

### 1.1 Couteau : configurateur par étapes

Elle illustre la spécification, § 1.1 : profils de lame et de manche, épaisseur variable
depuis le tranchant, section de manche interpolée, matériaux bois et acier, motif sur le dos.

- **Document** : deux pièces, « Lame » et « Manche ».
  - Le manche est ancré au talon de la lame par des points nommés (`IAnchoredPlacement`) : il
    suit la lame quand elle change.
- **Lame** : extrusion de 3,5 mm.
  - Émouture plate sur la plage « tranchant » : traitement de bord sur les deux faces, avec un
    micro-biseau.
  - Motif de stries sur la plage « dos ».
  - Acier brossé (texture de D-065), finition satinée.
- **Manche** : loft de trois sections (talon, milieu, pommeau), interpolation lisse.
  - Bois au choix dans le catalogue, teinte réglable.
- **Étapes** (`ConfiguratorStepper`) :
  1. **Lame** : choix parmi trois formes de départ, ajustement au canevas
     (`ShapeCanvas` limité à la lame) et longueur par cote pilotante.
  2. **Manche** : longueur par cote pilotante, épaisseur des sections.
  3. **Matériaux** : `MaterialPicker` pour la lame et pour le manche, motif du dos activable.
  4. **Aperçu et fabrication** : `ShapeViewer` (vues prédéfinies, capture PNG) et `ExportMenu`
     (gabarit imprimable, SVG, DXF, STL, GLB).
- **Brouillon** : enregistré dans le navigateur (`createLocalStorageDraft`) et repris au
  rechargement.
- **Validation par étape** : une lame trop courte, ou un manche qui croise la lame, bloque
  l'étape avec un message.

### 1.2 Corps de guitare : éditeur complet

Elle illustre la spécification, § 1.2 : un contour avec cavités, une épaisseur constante, des
bords arrondis, du bois et du vernis.

- **Document** : une pièce de 45 mm d'épaisseur, avec trois cavités (deux micros et
  l'électronique).
  - Les bords sont arrondis sur tout le contour, avec un rayon plus grand sur la face avant.
- **Interface** : `ShapeEditor` avec le catalogue et un `ShapeViewer` à côté, mis à jour en
  direct par `useDocumentMesh`.
  - Sur mobile, les deux vues passent l'une sous l'autre.
- **Ce qu'on y fait** :
  - édition symétrique autour de l'axe du corps ;
  - cotes de largeur et de longueur ;
  - choix du bois (frêne, aulne) et d'une finition brillante pour le vernis.
- **Exports** : SVG à l'échelle 1:1, DXF, gabarit imprimable, STL et GLB.

### 1.3 Plaque découpée : pièce paramétrique

Elle illustre la spécification, § 1.3 : une plaque avec des perçages, exportée en DXF à
l'échelle.

- **Formulaire** (composants d'`adr-react`, validation zod) :
  - largeur, hauteur et épaisseur ;
  - rayon des angles ;
  - nombre, diamètre et entraxe des perçages ;
  - matière (acier, aluminium).
- **Génération** : le document est recalculé à chaque saisie avec les fonctions du cœur
  (`createRectanglePath`, `createCirclePath`, `createContour`, `createPart`). Pour les angles
  arrondis, j'utilise `offsetContour` s'il convient, sinon des ancres d'arc, selon ce que la
  démo révèle.
- **Contrôles** :
  - `validateDocument` ;
  - une règle propre à l'application, qui reste dans la démo : un perçage doit être à au
    moins une épaisseur du bord.
  - Les problèmes s'affichent en clair, et l'export reste possible avec un avertissement.
- **Vues** : `ShapeCanvas` en lecture seule avec ses cotes, et `ShapeViewer` en métal.
- **Fabrication** : DXF R12 (découpe laser ou jet d'eau) et R2000, SVG, gabarit imprimable.
  - Un encadré explique qu'on peut produire le DXF côté serveur, puisque le cœur est pur.

## 2. Guides et pages

| Page                                      | Contenu                                                                                                                                                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docs/shape/prise-en-main.mdx` (nouvelle) | Installation (peerDependencies selon les sous-chemins utilisés), éditeur minimal en quelques lignes (`ShapeEditor` + `createDocument`), sauvegarde (`serializeDocument`, `parseShapeDocument`), premier export. Bloc live, testé en e2e (D-066). |
| `guides/nextjs.mdx` (nouvelle)            | Frontières `"use client"`, rendu serveur (Konva et WebGL dans un composant client chargé sans SSR), export SVG ou DXF dans un route handler ou une Server Action, validation par `/schema` côté serveur, maillage dans un Web Worker.            |
| `docs/shape/index.mdx`                    | Fin de l'encadré « en développement » et des renvois phase par phase. Présentation, points d'entrée, liens vers la prise en main, les démos et les guides.                                                                                       |
| `packages/adr-shape/README.md`            | Mis à jour (il dit encore « sans élément public ») : installation, exemple minimal, liens vers la doc.                                                                                                                                           |
| `packages/adr-shape/CLAUDE.md`            | Conventions de noms (D-064). La section « Élément de référence » est à jour (`src/path/`, `shape-canvas`).                                                                                                                                       |
| Pages existantes                          | Relecture d'ensemble : noms renommés au § 3, liens vers les démos. Les démos simplifiées de la phase 5 (couteau dans `ShapeViewer`, guitare dans `VolumePanel`) restent des exemples courts et renvoient aux démos complètes.                    |
| Référence d'API                           | Toujours générée par typedoc. Je vérifie qu'aucun export n'y manque de TSDoc ni de lien.                                                                                                                                                         |

## 3. Revue de l'API

J'ai relu les 548 exports à partir de `SKILLS.md`. Les familles de noms sont cohérentes :
`vec2*`, `bezier*`, `create*`, `I*Command`, `I*Props`, formats `I<Format><Sens>Options`. Ce qui
s'en écarte :

### 3.1 Renommages

| Actuel                     | Proposé                        | Raison                                                                                 |
| -------------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `IArcPathOptions`          | `ICreateArcPathOptions`        | Même catégorie que `ICreateAnchorOptions` : préfixe `ICreate` partout                  |
| `IPolylinePathOptions`     | `ICreatePolylinePathOptions`   | idem                                                                                   |
| `IRectanglePathOptions`    | `ICreateRectanglePathOptions`  | idem                                                                                   |
| `IValidateOptions`         | `IValidateContourOptions`      | Ambigu à côté d'`IValidateDocumentOptions`                                             |
| `IMemoryCatalogOptions`    | `ICreateMemoryCatalogOptions`  | Même catégorie que `ICreateMaterialOptions`                                            |
| `IRoughnessOptions`        | `IRoughnessMapOptions`         | Paire avec `INormalMapOptions` (§ 3.2)                                                 |
| `IMaterialCatalogState`    | `IUseMaterialCatalogResult`    | Convention des hooks (`IUseHistoryResult`…)                                            |
| `IDefaultExportOptions`    | `IDefaultExportFormatsOptions` | Options de `defaultExportFormats`                                                      |
| `GridSettings` (composant) | `GridPanel`                    | Se lisait comme un type, et côtoie `IGridSettings`. Les autres panneaux ont un suffixe |

### 3.2 Types d'options nommés (aujourd'hui en ligne)

| Fonction                             | Nouveau type                         |
| ------------------------------------ | ------------------------------------ |
| `createHistory`, `createEditorState` | `IHistoryOptions` (`limit`, partagé) |
| `exportStl`                          | `IExportStlOptions`                  |
| `exportGlb`                          | `IExportGlbOptions`                  |
| `equalizeLighting`                   | `IEqualizeLightingOptions`           |
| `makeSeamless`                       | `IMakeSeamlessOptions`               |
| `normalMapFromImage`                 | `INormalMapOptions`                  |
| `createDocumentMaterials`            | `ICreateDocumentMaterialsOptions`    |
| `createDocumentObject`               | `ICreateDocumentObjectOptions`       |
| `useMaterialCatalog`                 | `IUseMaterialCatalogOptions`         |

`createReferenceImage(source, size, options)` garde son paramètre `size` en ligne : c'est une
taille (largeur et hauteur), pas un objet d'options.

### 3.3 Retraits

| Export           | Raison                                                                                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EMeshGroupKind` | Alias d'`ESurfaceZone` gardé en phase 6 « sans rupture » (D-056) : sans consommateur, deux noms pour un même objet ne font que dérouter. `ESurfaceZone` le remplace partout (`IMeshGroup.kind`, `exportGlb`, `/three`). |

Conservés après examen :

- `stableStringify` : diffs et comparaisons de documents, documenté ;
- `createPreviewMaterials` et `IPreviewColors` : rendu des pièces sans matériau, substituables ;
- les deux locales (`IEditorLocale` pour l'annonce des actions headless, `IShapeUiLocale` pour
  `/mui`) : elles n'ont pas le même public.

Chaque renommage met à jour ensemble le code, les tests, le TSDoc, `SKILLS.md`, les pages de
la doc et les propositions des phases précédentes (une note y renvoie au § 3). Les tailles ne
bougent pas, puisque les types disparaissent au build.

## 4. Skills Claude Code

Un seul skill `adr-shape` (commande `adr-shape-skills`), comme les autres packages : `SKILL.md`
(introduction de `SKILLS.md`, 150 lignes au plus) et `reference.md` (inventaire complet).
L'introduction gagne une section **Recettes**, les guides condensés :

- éditeur minimal ;
- configurateur ;
- volume et matériaux ;
- exports de fabrication ;
- Next.js et Web Worker.

Pour chaque recette, quels exports enchaîner, et un renvoi aux démos. Le principe de
généricité y est aussi : traduire un besoin métier en concept générique, comme « émouture » →
profil de bord sur une plage.

## 5. Tests et budgets

- **e2e** : un scénario par démo, plus la prise en main.
  - **Couteau** : parcourir les étapes au clavier, changer le bois puis voir les pixels du
    manche changer, recharger puis retrouver le brouillon, télécharger le gabarit.
  - **Guitare** : déplacer une ancre puis voir son symétrique suivre, avec une 3D mise à jour.
  - **Plaque** : changer le nombre de perçages, télécharger le DXF puis le relire (`importDxf`)
    et trouver autant de cercles, voir l'avertissement de bord.
  - **Audit axe** sur les quatre pages, à 360 px et en mode sombre.
- **Budget d'images par seconde** de la démo guitare (éditeur et 3D ensemble) : mesuré et
  consigné.
- **Tailles** : inchangées. La vérification finale est en phase 8.

## 6. Dépendances

Aucune. Les démos utilisent ce que `apps/docs` a déjà : MUI, `adr-react`, zod, three et drei.

## 7. Découpage

Une seule PR, après la fusion de la phase 6, en commits séparés : revue de l'API, prise en
main et Next.js, une démo par commit, skill et pages, e2e.

## 8. Questions

1. Démos en modules TSX synchronisés plutôt qu'en blocs live (D-061, D-062) ?
2. Ruptures directes sans `@deprecated` tant que rien n'est publié (D-063) ?
3. Conventions de noms (D-064), avec les renommages et types nommés des § 3.1 et 3.2, dont
   `GridSettings` → `GridPanel` ?
4. Retrait de l'alias `EMeshGroupKind` (§ 3.3) ?
5. Textures du couteau (D-065) : acier brossé et combien de bois pour le manche (un ou
   deux) ?
6. Contenu des trois démos (§ 1) : étapes du couteau, éditeur complet pour la guitare,
   formulaire paramétrique pour la plaque ?
7. Section « Recettes » dans l'introduction du skill existant, plutôt qu'un skill
   additionnel (§ 4) ?

Réponses (2026-12-17) :

1. Non : blocs live, pour tester les démos dans la doc (D-061 et D-062 réécrites).
2. Oui : le package n'est publié qu'à la fin de la phase 8.
3. Oui.
4. Oui.
5. Deux bois, plus l'acier brossé.
6. Oui.
7. Un seul skill pour adr-shape, comme les autres packages, avec toutes les fonctionnalités et
   les guides : c'est le skill existant, enrichi des recettes.

## 9. Écarts de l'implémentation

Constatés en codant la phase ; à valider avec le reste dans la PR.

### Correctif du package

- **`ShapeEditor` sur mobile** : sous `md`, la `Stack` du canevas et des panneaux passe en
  colonne, et le `flex: 1` du canevas (base 0) y annulait sa hauteur : zone de dessin de 0 px
  à 360 px de large. `flex` ne s'applique plus qu'à partir de `md`. Reproduit par le scénario
  e2e « tient sur un écran de 360 px » de la démo guitare (jsdom ne calcule pas la mise en
  page).

### Démos

| Démo     | Proposition (§ 1)                           | Réalisé                                                                                                                                                                           |
| -------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Couteau  | Canevas limité à la lame aux étapes 1 et 2  | Canevas du couteau entier : le manche ancré suit la lame, ce qui est le propos de l'étape.                                                                                        |
| Couteau  | Un manche qui croise la lame bloque l'étape | L'ancrage rend le croisement impossible ; la règle devient « manche d'au moins les trois quarts de la lame », message chiffré.                                                    |
| Couteau  | Champs numériques pour les longueurs        | Curseurs MUI (`Slider`, valeur validée au relâchement). `adr-react` n'a de champ numérique en millimètres que pour react-hook-form (`RHFNumberField`) : manque générique signalé. |
| Couteau  | Teinte du bois réglable                     | Teinte portée par le matériau du catalogue (noyer teinté) ; le choix se fait dans `MaterialPicker`.                                                                               |
| Guitare  | Bois frêne et aulne                         | Noyer et chêne vernis (`GLOSS`), olivier, palissandre, laque noire : textures déjà présentes, aucune de plus (D-065 limitait l'ajout au couteau).                                 |
| Guitare  | Aperçu par `useDocumentMesh`                | `ShapeViewer` (qui l'utilise), lu par `useSyncExternalStore` dans un composant à part : l'éditeur ne se rend pas à chaque maillage.                                               |
| Plaque   | Angles par `offsetContour` ou ancres d'arc  | `createRectanglePath` avec rayon d'angle suffit.                                                                                                                                  |
| Plaque   | Acier « métal »                             | Métallicité ramenée à 0,75 (acier) et 0,7 (aluminium) : à 1, sans environnement réfléchi, la plaque paraissait noire.                                                             |
| Textures | Acier brossé de Poly Haven ou ambientCG     | `Metal009` d'ambientCG (procédural) : la source ne donne pas de taille réelle ; `textureSize: 120` (mm) donne un brossage fin à l'échelle d'une lame.                             |

### Maillage et budgets

- **Options de maillage** des aperçus :
  - guitare : `{ tolerance: 1, profileEdgeLength: 3 }`. Avec les réglages par défaut, les
    arrondis de 9 et 5 mm sur tout le contour donnaient un maillage lent à refaire à chaque
    modification ;
  - plaque et couteau : `{ tolerance: 0.1 }`, pour des perçages et une pointe nets.
- **Budget de la démo guitare** (éditeur et 3D ensemble), mesuré par
  `e2e/shape-reference-demos.spec.ts` :
  - glisser une ancre à la souris : médiane de 16,7 ms par image (60 images/s, D-023), p95
    de 50 à 67 ms, identique avec SwiftShader et avec un GPU Intel UHD 620. Pendant le
    glisser, le document ne change pas (aperçu transitoire), la 3D n'est pas remaillée ;
  - chaque modification validée (relâchement, flèche du clavier) : de 45 à 80 ms de travail
    de l'éditeur (rendu React des panneaux, surtout), puis le maillage une seule fois, 150 ms
    après la dernière modification : de 115 à 165 ms de calcul. Le rendu WebGL qui suit prend
    environ 1,5 s avec SwiftShader (Chromium sans écran, CI), et moins de 50 ms sur GPU.
  - Piste pour la phase 8 : le coût d'une modification validée vient du rendu des panneaux
    MUI. Il reste sous 100 ms, mais une rafale au clavier tombe à environ 12 images/s.
- **e2e** :
  - l'édition symétrique de la guitare est vérifiée au clavier (Tab jusqu'à une ancre, puis
    Alt + flèche), et le budget au glisser à la souris ;
  - la mise à jour de la 3D est vérifiée par une capture de la visionneuse qui change.
- **D-066** : la prise en main ajoute une ancre puis l'annule (au lieu de dessiner une pièce),
  ce qui teste le même chemin (commande, historique, bouton « Annuler »).
