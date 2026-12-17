---
---

adr-shape, phase 6 : matériaux, textures, formats de fabrication. Cœur : matériaux et motifs
de surface embarqués dans le document, apparence des pièces, catalogue abstrait (`material`),
import / export DXF (`io-dxf`) et gabarit imprimable multipage (`io-print`). `/texture` :
traitements de tampons de pixels (raccord, éclairage, normales, rugosité, variantes).
`/texture-node` : lecture / écriture d'images avec `sharp`. `/mesh` : zones de motif. `/three`
et `/react-three` : matériaux PBR du document et cache de textures. `/react` :
`useMaterialCatalog`. `/react-konva` : remplissage des pièces par leur matériau. `/mui` :
`MaterialPicker`, `MaterialPanel`, menu d'export complet (SVG, JSON, DXF, PNG, gabarit, STL,
GLB). Package non publié avant la phase 8 (changeset vide).
