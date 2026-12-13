# @etiennea20/adr-shape

> **En développement, pas encore publié.** Les points d'entrée existent, sans élément public
> pour l'instant. Avancement : [`docs/plan.md`](docs/plan.md).

Bibliothèque pour **concevoir des objets à partir de profils 2D** dans une application web :
édition précise de tracés en millimètres, mesures et cotes, assemblage de pièces, volume
(épaisseur, profils de bord, sections), matériaux, aperçu 3D, configurateur par étapes et
exports de fabrication (SVG 1:1, DXF, gabarit imprimable, STL / GLB). Elle est générique :
aucune notion métier dans l'API.

## Points d'entrée

| Spécificateur                        | Contenu                                                    | peerDependencies optionnelles                      |
| ------------------------------------ | ---------------------------------------------------------- | -------------------------------------------------- |
| `@etiennea20/adr-shape`              | Cœur géométrique pur, document, import / export            | aucune                                             |
| `@etiennea20/adr-shape/schema`       | Schémas, validation, migrations                            | `zod`                                              |
| `@etiennea20/adr-shape/mesh`         | Épaisseur, profils de bord, loft, STL / GLB                | aucune                                             |
| `@etiennea20/adr-shape/texture`      | Algorithmes sur tampons de pixels                          | aucune                                             |
| `@etiennea20/adr-shape/texture-node` | Lecture / écriture d'images (Node)                         | `sharp`                                            |
| `@etiennea20/adr-shape/three`        | `BufferGeometry`, matériaux PBR                            | `three`                                            |
| `@etiennea20/adr-shape/react`        | Hooks headless (`"use client"`)                            | `react`                                            |
| `@etiennea20/adr-shape/react-konva`  | Canevas 2D `ShapeCanvas` (`"use client"`)                  | `konva`, `react-konva`                             |
| `@etiennea20/adr-shape/react-three`  | Visionneuse 3D `ShapeViewer` (`"use client"`)              | `three`, `@react-three/fiber`, `@react-three/drei` |
| `@etiennea20/adr-shape/mui`          | Éditeur et configurateur prêts à l'emploi (`"use client"`) | `@mui/material`, emotion, `@etiennea20/adr-react`  |

Le cœur et les sous-chemins sans `"use client"` sont purs : utilisables sous Node, dans un Web
Worker ou un composant serveur.

## Documentation

- Besoin complet : [`docs/specification.md`](docs/specification.md)
- Plan de réalisation : [`docs/plan.md`](docs/plan.md)
- Décisions : [`docs/decisions.md`](docs/decisions.md)

## Licence

MIT
