---
name: adr-shape
description: "À utiliser pour développer ou utiliser @etiennea20/adr-shape : conception d'objets à partir de profils 2D dans une application web : tracés de Bézier précis en millimètres, contours avec trous, mesures et cotes, validation géométrique, édition pure, aimantation, pièces et assemblage, document sérialisable et historique de commandes, import / export SVG, DXF et gabarit imprimable, matériaux. Sous-chemins : /schema (zod, migrations), /mesh (épaisseur, profils de bord, loft, STL / GLB), /texture et /texture-node (sharp), /three, /react (hooks headless de l'éditeur et du configurateur), /react-konva (ShapeCanvas), /react-three (ShapeViewer), /mui (ShapeEditor, ConfiguratorStepper). Donne l'inventaire des éléments publics, leur signature, leurs erreurs et un exemple d'utilisation."
metadata:
  generated-by: adr-package/install-skills
  source: packages/adr-shape/SKILLS.md
---

<!-- Généré par `pnpm run install:skills` à partir de packages/adr-shape/SKILLS.md, ne pas modifier à la main. -->

# @etiennea20/adr-shape

Bibliothèque générique pour concevoir des objets à partir de profils 2D : édition de tracés
en millimètres, mesures, assemblage de pièces, volume, matériaux, aperçu 3D, configurateur
par étapes et exports de fabrication. Aucune notion métier dans l'API.

**En développement** (phase 0 du plan) : les points d'entrée existent mais n'exportent encore
aucun élément, et le package n'est pas encore publié sur npm.

- Unité interne unique : le millimètre ; repère mathématique (y vers le haut).
- Le cœur, `/schema`, `/mesh`, `/texture`, `/texture-node` et `/three` sont purs et sans
  `"use client"` (Node, Web Worker, composant serveur) ; `/react`, `/react-konva`,
  `/react-three` et `/mui` portent `"use client"`.
- Points d'entrée : `@etiennea20/adr-shape` (cœur, sans peerDependency),
  `@etiennea20/adr-shape/schema` (`zod`), `/mesh`, `/texture`, `/texture-node` (`sharp`),
  `/three` (`three`), `/react` (`react`), `/react-konva` (`konva`, `react-konva`),
  `/react-three` (`three`, `@react-three/fiber`, `@react-three/drei`) et `/mui`
  (`@mui/material`, emotion, `@etiennea20/adr-react`).

## Catégories

Aucun élément public pour l'instant.

## Retrouver un élément

- L'inventaire complet est dans [reference.md](reference.md) : une entrée
  `` ### `NomExporté` `` par élément public (signature, paramètres, retour, erreurs, exemple,
  point d'entrée, statut, version d'introduction, fichiers source et test).
- Importer uniquement depuis le « Point d'entrée » indiqué, jamais depuis un chemin interne.
- Les chemins « Source » et « Tests » sont relatifs au package (`packages/adr-shape/`
  dans le monorepo adr-package).
- Pour modifier le package : lire d'abord `packages/adr-shape/CLAUDE.md` et le
  `CLAUDE.md` racine du monorepo.
