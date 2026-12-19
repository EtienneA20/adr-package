# @etiennea20/adr-shape

> **Pas encore publié** : publication sur npm en fin de phase 8 ([`docs/plan.md`](docs/plan.md)).

Bibliothèque pour **concevoir des objets à partir de profils 2D** dans une application web :
édition précise de tracés en millimètres, mesures et cotes, assemblage de pièces, volume
(épaisseur, profils de bord, sections), matériaux, aperçu 3D, configurateur par étapes et
exports de fabrication (SVG 1:1, DXF, gabarit imprimable, STL / GLB). Elle est générique :
aucune notion métier dans l'API.

## Installation

```bash
pnpm add @etiennea20/adr-shape
```

Le point d'entrée principal n'a aucune dépendance à installer en plus ; chaque sous-chemin
demande ses peerDependencies (tableau ci-dessous).

## Exemple

```tsx
import {
  createContour,
  createDocument,
  createPart,
  createRectanglePath,
  vec2,
} from "@etiennea20/adr-shape";
import { ShapeEditor } from "@etiennea20/adr-shape/mui";

const plate = createPart(
  createContour(createRectanglePath(vec2(0, 0), 120, 80, { cornerRadius: 8 })),
  {
    name: "Plaque",
  },
);

export function Editor() {
  return <ShapeEditor document={createDocument({ parts: [plate] })} height={480} />;
}
```

## Points d'entrée

| Spécificateur                        | Contenu                                                    | peerDependencies optionnelles                                             |
| ------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------- |
| `@etiennea20/adr-shape`              | Cœur géométrique pur, document, import / export            | aucune                                                                    |
| `@etiennea20/adr-shape/schema`       | Schémas, validation, migrations                            | `zod`                                                                     |
| `@etiennea20/adr-shape/mesh`         | Épaisseur, profils de bord, loft, STL / GLB                | aucune                                                                    |
| `@etiennea20/adr-shape/texture`      | Algorithmes sur tampons de pixels                          | aucune                                                                    |
| `@etiennea20/adr-shape/texture-node` | Lecture / écriture d'images (Node)                         | `sharp`                                                                   |
| `@etiennea20/adr-shape/three`        | `BufferGeometry`, matériaux PBR                            | `three`                                                                   |
| `@etiennea20/adr-shape/react`        | Hooks headless (`"use client"`)                            | `react`, `@etiennea20/adr-misc`                                           |
| `@etiennea20/adr-shape/react-konva`  | Canevas 2D `ShapeCanvas` (`"use client"`)                  | `konva`, `react-konva`                                                    |
| `@etiennea20/adr-shape/react-three`  | Visionneuse 3D `ShapeViewer` (`"use client"`)              | `three`, `@react-three/fiber`, `@react-three/drei`                        |
| `@etiennea20/adr-shape/mui`          | Éditeur et configurateur prêts à l'emploi (`"use client"`) | `@mui/material`, emotion, `@etiennea20/adr-react`, `@etiennea20/adr-misc` |

Le cœur et les sous-chemins sans `"use client"` sont purs : utilisables sous Node, dans un Web
Worker ou un composant serveur.

## Documentation

- Documentation en ligne : section « adr-shape » de la doc du monorepo (`apps/docs`) : prise
  en main, démos de référence (couteau, corps de guitare, plaque découpée), guides, composants
  et référence d'API.
- Skill Claude Code : `pnpm exec adr-shape-skills` (inventaire et recettes, `SKILLS.md`).

- Besoin complet : [`docs/specification.md`](docs/specification.md)
- Plan de réalisation : [`docs/plan.md`](docs/plan.md)
- Décisions : [`docs/decisions.md`](docs/decisions.md)

## Licence

MIT
