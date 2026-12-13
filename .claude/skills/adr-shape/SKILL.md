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

- [errors](reference.md#errors) : erreurs levées par la bibliothèque et leurs codes stables
  - [`EShapeErrorCode`](reference.md#eshapeerrorcode)
  - [`ShapeError`](reference.md#shapeerror)
- [units](reference.md#units) : unités de longueur, conversions, angles et tolérances
  - [`degreesToRadians`](reference.md#degreestoradians)
  - [`radiansToDegrees`](reference.md#radianstodegrees)
  - [`IUnitOptions`](reference.md#iunitoptions)
  - [`convertLength`](reference.md#convertlength)
  - [`toMillimeters`](reference.md#tomillimeters)
  - [`fromMillimeters`](reference.md#frommillimeters)
  - [`ELengthUnit`](reference.md#elengthunit)
  - [`DEFAULT_DPI`](reference.md#default_dpi)
  - [`nearlyEqual`](reference.md#nearlyequal)
  - [`EPSILON`](reference.md#epsilon)
  - [`DEFAULT_PRECISION`](reference.md#default_precision)
  - [`DEFAULT_FLATTEN_TOLERANCE`](reference.md#default_flatten_tolerance)
  - [`DEFAULT_MIN_SEGMENT_LENGTH`](reference.md#default_min_segment_length)
  - [`DEFAULT_ARC_TOLERANCE`](reference.md#default_arc_tolerance)
- [vector](reference.md#vector) : vecteurs et points 2D et leurs opérations
  - [`vec2Add`](reference.md#vec2add)
  - [`vec2Sub`](reference.md#vec2sub)
  - [`vec2Scale`](reference.md#vec2scale)
  - [`vec2Lerp`](reference.md#vec2lerp)
  - [`vec2Length`](reference.md#vec2length)
  - [`vec2Distance`](reference.md#vec2distance)
  - [`vec2Normalize`](reference.md#vec2normalize)
  - [`vec2Angle`](reference.md#vec2angle)
  - [`vec2Dot`](reference.md#vec2dot)
  - [`vec2Cross`](reference.md#vec2cross)
  - [`vec2Perp`](reference.md#vec2perp)
  - [`vec2Rotate`](reference.md#vec2rotate)
  - [`IVec2`](reference.md#ivec2)
  - [`vec2`](reference.md#vec2)
  - [`vec2Equals`](reference.md#vec2equals)
- [transform](reference.md#transform) : matrices affines 2D (translation, rotation, échelle, symétrie)
  - [`applyToPoint`](reference.md#applytopoint)
  - [`applyToVector`](reference.md#applytovector)
  - [`IMatrix2D`](reference.md#imatrix2d)
  - [`IDENTITY_MATRIX`](reference.md#identity_matrix)
  - [`ILine`](reference.md#iline)
  - [`translationMatrix`](reference.md#translationmatrix)
  - [`rotationMatrix`](reference.md#rotationmatrix)
  - [`scalingMatrix`](reference.md#scalingmatrix)
  - [`mirrorMatrix`](reference.md#mirrormatrix)
  - [`multiplyMatrices`](reference.md#multiplymatrices)
  - [`invertMatrix`](reference.md#invertmatrix)
  - [`isMirroring`](reference.md#ismirroring)
- [bezier](reference.md#bezier) : segment de Bézier cubique isolé : évaluation, découpe, aplatissement
  - [`ICurveSample`](reference.md#icurvesample)
  - [`bezierPoint`](reference.md#bezierpoint)
  - [`bezierDerivative`](reference.md#bezierderivative)
  - [`bezierSample`](reference.md#beziersample)
  - [`ICubicBezier`](reference.md#icubicbezier)
  - [`IFlattenOptions`](reference.md#iflattenoptions)
  - [`IFlattenedBezier`](reference.md#iflattenedbezier)
  - [`flattenBezier`](reference.md#flattenbezier)
  - [`isBezierLinear`](reference.md#isbezierlinear)
  - [`splitBezier`](reference.md#splitbezier)
  - [`bezierSlice`](reference.md#bezierslice)
- [path](reference.md#path) : ancres, tracés, contours avec trous, positions, points nommés, plages de bord
  - [`anchorIndex`](reference.md#anchorindex)
  - [`EAnchorKind`](reference.md#eanchorkind)
  - [`IArcOrigin`](reference.md#iarcorigin)
  - [`IAnchor`](reference.md#ianchor)
  - [`arcOriginDeviation`](reference.md#arcorigindeviation)
  - [`findPathOfAnchor`](reference.md#findpathofanchor)
  - [`IFlattenedPath`](reference.md#iflattenedpath)
  - [`flattenPath`](reference.md#flattenpath)
  - [`IPathLocation`](reference.md#ipathlocation)
  - [`INamedPoint`](reference.md#inamedpoint)
  - [`IEdgeRange`](reference.md#iedgerange)
  - [`IPath`](reference.md#ipath)
  - [`IContour`](reference.md#icontour)
  - [`segmentCount`](reference.md#segmentcount)
  - [`pathSegments`](reference.md#pathsegments)
  - [`pathSegment`](reference.md#pathsegment)
  - [`IResolvedLocation`](reference.md#iresolvedlocation)
  - [`resolveLocation`](reference.md#resolvelocation)
  - [`samplePath`](reference.md#samplepath)
- [create](reference.md#create) : création de tracés : ancres, polylignes, arcs, cercles, rectangles
  - [`ICreateAnchorOptions`](reference.md#icreateanchoroptions)
  - [`createAnchor`](reference.md#createanchor)
  - [`IArcPathOptions`](reference.md#iarcpathoptions)
  - [`createArcPath`](reference.md#createarcpath)
  - [`createCirclePath`](reference.md#createcirclepath)
  - [`createPath`](reference.md#createpath)
  - [`createContour`](reference.md#createcontour)
  - [`IPolylinePathOptions`](reference.md#ipolylinepathoptions)
  - [`createPolylinePath`](reference.md#createpolylinepath)
  - [`IRectanglePathOptions`](reference.md#irectanglepathoptions)
  - [`createRectanglePath`](reference.md#createrectanglepath)
  - [`IIdOptions`](reference.md#iidoptions)

## Retrouver un élément

- L'inventaire complet est dans [reference.md](reference.md) : une entrée
  `` ### `NomExporté` `` par élément public (signature, paramètres, retour, erreurs, exemple,
  point d'entrée, statut, version d'introduction, fichiers source et test).
- Importer uniquement depuis le « Point d'entrée » indiqué, jamais depuis un chemin interne.
- Les chemins « Source » et « Tests » sont relatifs au package (`packages/adr-shape/`
  dans le monorepo adr-package).
- Pour modifier le package : lire d'abord `packages/adr-shape/CLAUDE.md` et le
  `CLAUDE.md` racine du monorepo.
