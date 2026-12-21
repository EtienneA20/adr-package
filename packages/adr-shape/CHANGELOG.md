# @etiennea20/adr-shape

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
