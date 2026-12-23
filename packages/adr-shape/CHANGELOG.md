# @etiennea20/adr-shape

## 0.3.0

### Minor Changes

- [#76](https://github.com/EtienneA20/adr-package/pull/76) [`2f8174c`](https://github.com/EtienneA20/adr-package/commit/2f8174c4bcb9d20e032f795f4365aaedd8f10adc) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Interface épurée de l'éditeur et de l'aperçu 3D, et styles ouverts.

  **Ruptures**

  - `ShapeEditor` change de disposition : un seul cadre avec un bandeau, des outils nommés et groupés
    (Formes, Points, Mesures) et des réglages en deux onglets, « Pièce » et « Document », aux panneaux
    repliables. `height` est la hauteur de la zone de travail, sans le bandeau. `ShapeToolbar` groupe
    ses outils de la même façon.
  - `ViewerToolbar` montre des boutons avec leur texte ; la projection, les contours, l'ombre et la
    capture passent dans un menu « Affichage ».
  - Locale : `IShapeUiLocale` gagne la section `layout` et des textes dans `toolbar` et `viewer`
    (`viewer.orthographic` devient `viewer.projections`). Quelques textes changent : « Recadrer »,
    « Contours », « Droite » au lieu de « Côté ». Une locale faite avec `mergeShapeUiLocale` reste
    valable, sauf pour une clé renommée.
  - `EViewPreset` a trois valeurs de plus (`BACK`, `LEFT`, `BOTTOM`) : compléter les objets indexés par
    toutes les vues.

  **Ajouts**

  - `ViewerControls` et `useViewerControls` : interface complète d'un aperçu 3D (cube de vue, vignettes
    au doigt, barre, titre, plein écran avec les commandes). `ViewCube` s'utilise aussi seul.
  - `ShapeEditor` : `preview` et `defaultWorkspace` (dessin, 3D ou les deux), `title`, `slotProps`, `sx`.
  - `sx` sur tous les composants de `/mui` ; `className` et `style` sur `ShapeViewer`.
  - `ShapeViewer` : `onOrientationChange`, passage animé d'une vue à l'autre, et `capture({ view })`.

### Patch Changes

- Updated dependencies [[`f4a5b07`](https://github.com/EtienneA20/adr-package/commit/f4a5b070fbaf18dce51bb61a2a162c588ebcf5b2)]:
  - @etiennea20/adr-react@0.9.0

## 0.2.1

### Patch Changes

- [#71](https://github.com/EtienneA20/adr-package/pull/71) [`708bf02`](https://github.com/EtienneA20/adr-package/commit/708bf0269bf0a745dbae7469e8325854b547820c) Thanks [@dependabot](https://github.com/apps/dependabot)! - Met à jour la dépendance `earcut` en 3.2.5 (triangulation des faces). Les autres montées de
  version du groupe ne concernent que les outils de développement et de test.

## 0.2.0

### Minor Changes

- [#69](https://github.com/EtienneA20/adr-package/pull/69) [`31f88e7`](https://github.com/EtienneA20/adr-package/commit/31f88e768c922185df57722498fc327f6b5d6e3b) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Corrections et ajouts issus de l'audit visuel de la 0.1.0.

  - Cœur : opérations booléennes exactes (`combineContours`), congés et chanfreins
    (`filletCorner`, `chamferCorner`, commandes `FILLET_CORNER` et `CHAMFER_CORNER`), polygones
    réguliers (`createRegularPolygonPath`), commandes d'arrangement de la sélection (aligner,
    répartir, transformer, combiner, répéter un trou, copier et coller). Une ancre ne se retire
    plus d'un contour fermé qui n'en a que trois.
  - `/react` : outils Rectangle, Cercle, Polygone, Plume et Mesurer ; presse-papiers ; repères
    tirés des règles ; aide des raccourcis (`?`) ; annonces après suppression, duplication et
    déplacement au clavier.
  - `/react-konva` et `/react-three` : molette et doigts actifs après un clic (prop
    `activation`) ; zoom 3D borné, ombre sous l'objet, dessous éclairé, pièce qui ne se coupe plus
    quand on la tourne vers soi, vue de côté sans déformation de perspective ; projection
    orthographique, arêtes, recadrage et plein écran.
  - `/mui` : `ArrangePanel`, `ShortcutHelp`, `ViewerToolbar` ; congé, chanfrein et série de trous
    dans l'inspecteur d'ancre ; copier / coller, ajout de pièce, Maj + clic dans la liste des pièces pour
    sélectionner plusieurs pièces, repères ; refus affichés sous
    les champs ; champs numériques au pas des flèches ; cibles tactiles de 44 px ; problèmes
    identiques regroupés.

### Patch Changes

- Updated dependencies [[`fde8319`](https://github.com/EtienneA20/adr-package/commit/fde83197d87044426acb94b70876760d9316c8e3)]:
  - @etiennea20/adr-react@0.8.0

## 0.1.0

### Minor Changes

- [#67](https://github.com/EtienneA20/adr-package/pull/67) [`e89bb05`](https://github.com/EtienneA20/adr-package/commit/e89bb058442e0242a1e69d5cb2b6b81c38805680) Thanks [@EtienneA20](https://github.com/EtienneA20)! - Première version publiée : conception d'objets à partir de profils 2D dans une application web.

  - Cœur (TypeScript pur) : tracés de Bézier en millimètres, contours avec trous, mesures et cotes,
    validation, édition, aimantation, décalage, pièces et assemblage, document sérialisable, historique
    de commandes, import et export SVG, DXF et gabarit imprimable.
  - `/schema` (validation zod et migrations), `/mesh` (épaisseur, profils de bord, loft, STL et GLB),
    `/texture` et `/texture-node` (préparation des textures), `/three`.
  - `/react` (éditeur et configurateur headless), `/react-konva` (`ShapeCanvas`), `/react-three`
    (`ShapeViewer`) et `/mui` (`ShapeEditor`, `ConfiguratorStepper`).

  Tant que le package est en `0.x`, une version mineure peut contenir une rupture, signalée ici. Les
  documents enregistrés restent lisibles d'une version à l'autre (`parseShapeDocument`).
