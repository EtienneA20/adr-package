# @etiennea20/adr-shape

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
