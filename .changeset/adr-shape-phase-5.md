---
---

adr-shape, phase 5 : volume et 3D. Cœur : modèle de volume (extrusion, loft, profils de bord,
`src/volume/`). Sous-chemin `/mesh` : maillage des pièces (épaisseur, profils de bord avec plis
des coins saillants, loft ajusté au contour), analyse, export STL et GLB, client de Web Worker.
`/three` : conversion en géométries three.js. `/react-three` : `ShapeViewer` (vues, éclairage,
capture PNG). `/react-konva` : `SectionView`. `/mui` : `VolumePanel` et `EdgeProfileEditor`.
Package non publié avant la phase 8 (changeset vide).
