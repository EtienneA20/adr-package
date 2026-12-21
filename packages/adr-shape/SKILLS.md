---
skill: adr-shape
description: >-
  À utiliser pour développer ou utiliser @etiennea20/adr-shape : conception d'objets à partir de
  profils 2D dans une application web : tracés de Bézier précis en millimètres, contours avec
  trous, mesures et cotes, validation géométrique, édition pure, aimantation, pièces et
  assemblage, document sérialisable et historique de commandes, import / export SVG, DXF et
  gabarit imprimable, matériaux. Sous-chemins : /schema (zod, migrations), /mesh (épaisseur,
  profils de bord, loft, STL / GLB), /texture et /texture-node (sharp), /three, /react (hooks
  headless de l'éditeur et du configurateur), /react-konva (ShapeCanvas), /react-three
  (ShapeViewer), /mui (ShapeEditor, ConfiguratorStepper). Donne des recettes (éditeur, pièce
  paramétrique, assemblage, 3D, matériaux, configurateur, fabrication, Next.js) et l'inventaire
  des éléments publics, leur signature, leurs erreurs et un exemple d'utilisation.
---

# SKILLS : @etiennea20/adr-shape

## Introduction

Bibliothèque générique pour concevoir des objets à partir de profils 2D : tracés en
millimètres, mesures, assemblage de pièces, volume, matériaux, aperçu 3D, configurateur par
étapes et exports de fabrication. Doc : section « adr-shape » du monorepo (prise en main, guides,
démos couteau, guitare, plaque découpée, sécurité des fichiers reçus).

- Unité : le millimètre ; repère mathématique (y vers le haut). Tracé (`IPath`) : ancres à
  poignées **relatives**, segments cubiques ; position sur un tracé `{ anchorId, t }`.
- Document (`IShapeDocument`) immuable, modifié par commandes sérialisables (`applyCommand`,
  ou `execute` / `undo` / `redo`) ; donnée externe relue par `parseShapeDocument`
  (`/schema`), jamais par un simple `JSON.parse`. Erreurs : `ShapeError` au `code` stable.
- Purs et sans `"use client"` : cœur, `/schema`, `/mesh`, `/texture`, `/texture-node`,
  `/three` (Node, Web Worker, serveur). Avec `"use client"` : `/react` (store et hooks
  headless), `/react-konva` (`ShapeCanvas`, `SectionView`), `/react-three` (`ShapeViewer`),
  `/mui` (`ShapeEditor`, panneaux, `ViewerControls`, `MaterialPicker`, `ConfiguratorStepper`, textes par
  `IShapeUiLocale`). peerDependencies : `zod` (`/schema`), `sharp` (`/texture-node`), `three`
  (`/three`), `konva` + `react-konva`, `@react-three/fiber` + `drei`, `@mui/material` +
  emotion + `@etiennea20/adr-react` (`/mui`), `@etiennea20/adr-misc` (`/react`, `/mui`).
- Généricité : aucun vocabulaire métier dans l'API. « Émouture » → profil de bord `FLAT` sur
  une plage de bord ; « manche » → pièce en loft ancrée à une autre ; « gravure le long du
  dos » → motif de surface ; option choisie → métadonnée suivie par `select` d'une étape. Le
  reste (prix, règles d'un métier) appartient à l'application.

### Recettes

1. **Éditeur** : `<ShapeEditor document={createDocument({ parts })} />` sous le thème MUI ;
   enregistrer par `createShapeEditorStore(document, { onDocumentChange })` passé en `store`
   et `serializeDocument`. Aperçu 3D dans l'éditeur : `preview={<Preview />}`, qui lit
   `useShapeDocument`. Styles : `sx` et `slotProps`. Interface composée : `ShapeEditorProvider` + `ShapeCanvas`
   (`theme={useMuiCanvasTheme()}`) + panneaux (`GridPanel`, `VolumePanel`, `ExportMenu`…) ;
   hooks `useShapeDocument` (`execute`), `useDimensions` (`setValue`), `useShapeEditorStore`.
2. **Pièce paramétrique** : document recalculé (`createRectanglePath` avec `cornerRadius`,
   `createCirclePath`, `normalizeOrientation`) puis `store.replaceDocument` ; pièce
   `locked: true` pour un canevas en lecture seule ; `validateDocument` pour la géométrie.
3. **Assemblage** : `namedPoints` et placement `{ kind: EPlacementKind.ANCHORED, targetPartId,
targetPoint, point, rotation, mirrored }` ; garder des identifiants d'ancres stables pour
   que plages et points survivent à un `SET_CONTOUR`. Symétrie : `mirrorComplete`.
4. **Volume et 3D** : `createExtrusion(épaisseur, traitements)` (profil sur des `edgeRanges`,
   `faces`) ou `createLoft(axe, sections)`. Affichage : `const { controls, viewerProps } =
useViewerControls()`, puis `<ViewerControls controls={controls}><ShapeViewer document
{...viewerProps} /></ViewerControls>` (cube de vue, vignettes au doigt, barre) ; `ShapeViewer`
   seul pour un aperçu figé. Hors de l'éditeur, lire le document par `useSyncExternalStore` ;
   gros document : `createMeshWorkerClient` + `exposeMeshWorker` (prop `worker`).
5. **Matériaux** : `createMaterial` (cartes, `textureSize` en mm, finition, teinte),
   `createMemoryCatalog` ; `ShapeEditor catalog` ajoute `MaterialPanel` ; sinon
   `MaterialPicker` puis `BATCH` de `SET_MATERIAL` et `SET_PART_APPEARANCE` ;
   `createSurfacePattern` pour un motif le long d'une plage.
6. **Configurateur** : `IConfiguratorStep[]` (`partIds`, `select`, `validate`) ;
   `useConfigurator(steps, { draft: { storage: createLocalStorageDraft(clé), parseDocument:
parseShapeDocument }, onComplete })` et `ConfiguratorStepper` ; une commande par réglage.
7. **Fabrication** : `exportSvg` (1:1), `exportDxf` (R12 par défaut, R2000),
   `exportPrintTemplate` (gabarit à imprimer à 100 %), `meshDocument` puis `exportStl` /
   `exportGlb` ; `ExportMenu` et `defaultExportFormats` dans l'interface. Côté serveur :
   `parseShapeDocument`, `validateDocument`, puis l'export.
8. **Next.js** : éditeur et visionneuse par `next/dynamic` sans SSR ; cœur et `/schema` dans
   les Server Actions et route handlers ; `/texture-node` jamais côté client.

## Table des matières

- [errors](#errors) : erreurs levées par la bibliothèque et leurs codes stables (`EShapeErrorCode`, `ShapeError`)
- [units](#units) : unités de longueur, conversions, angles et tolérances (`degreesToRadians`, `radiansToDegrees`, `IUnitOptions`, `convertLength`, `toMillimeters`, `fromMillimeters`, `ELengthUnit`, `DEFAULT_DPI`, `nearlyEqual`, `EPSILON`, `MAX_COORDINATE`, `DEFAULT_PRECISION`, `DEFAULT_FLATTEN_TOLERANCE`, `DEFAULT_MIN_SEGMENT_LENGTH`, `DEFAULT_ARC_TOLERANCE`, `DEFAULT_FIT_TOLERANCE`, `DEFAULT_SYMMETRY_TOLERANCE`, `DEFAULT_MIN_THICKNESS`)
- [vector](#vector) : vecteurs et points 2D et leurs opérations (`vec2Add`, `vec2Sub`, `vec2Scale`, `vec2Lerp`, `vec2Length`, `vec2Distance`, `vec2Normalize`, `vec2Angle`, `vec2Dot`, `vec2Cross`, `vec2Perp`, `vec2Rotate`, `IVec2`, `vec2`, `vec2Equals`)
- [transform](#transform) : matrices affines 2D (translation, rotation, échelle, symétrie) (`applyToPoint`, `applyToVector`, `ILineSegment`, `IMatrix2D`, `IDENTITY_MATRIX`, `ILine`, `translationMatrix`, `rotationMatrix`, `scalingMatrix`, `mirrorMatrix`, `multiplyMatrices`, `invertMatrix`, `isMirroring`)
- [bezier](#bezier) : segment de Bézier cubique isolé : évaluation, découpe, aplatissement (`ICurveSample`, `bezierPoint`, `bezierDerivative`, `bezierSample`, `ICubicBezier`, `IFlattenOptions`, `IFlattenedBezier`, `flattenBezier`, `isBezierLinear`, `splitBezier`, `bezierSlice`)
- [path](#path) : ancres, tracés, contours avec trous, positions, points nommés, plages de bord (`anchorIndex`, `EAnchorKind`, `IArcOrigin`, `IAnchor`, `arcOriginDeviation`, `findPathOfAnchor`, `IFlattenedPath`, `flattenPath`, `IPathLocation`, `INamedPoint`, `IEdgeRange`, `IPath`, `IContour`, `segmentCount`, `pathSegments`, `pathSegment`, `IResolvedLocation`, `resolveLocation`, `samplePath`)
- [create](#create) : création de tracés : ancres, polylignes, arcs, cercles, rectangles, polygones réguliers (`ICreateAnchorOptions`, `createAnchor`, `ICreateArcPathOptions`, `createArcPath`, `createCirclePath`, `createPath`, `createContour`, `ICreatePolylinePathOptions`, `createPolylinePath`, `ICreateRectanglePathOptions`, `createRectanglePath`, `IIdOptions`, `createRegularPolygonPath`, `ICreateRegularPolygonPathOptions`)
- [measure](#measure) : longueurs, boîtes englobantes, aires, centroïde, orientation, distances, angles (`bezierBounds`, `pathBounds`, `bezierLength`, `IBounds`, `IExtent`, `IClosestPoint`, `closestPoint`, `contourCentroid`, `cornerAngle`, `curvatureAt`, `lengthBetween`, `edgeRangeLength`, `measureExtent`, `EOrientation`, `pathLength`, `pathOrientation`, `IPrecisionOptions`, `signedArea`, `contourArea`)
- [validate](#validate) : validation géométrique d'un contour, problèmes localisés (`EIssueSeverity`, `validateContour`, `EValidationIssueCode`, `IValidationIssue`, `IValidateContourOptions`)
- [edit](#edit) : opérations d'édition pures sur les tracés et les contours (`EAxis`, `IEditResult`, `EHandleSide`, `insertAnchor`, `mirrorComplete`, `moveAnchor`, `removeAnchor`, `reversePath`, `normalizeOrientation`, `IScaleToSizeOptions`, `scaleToSize`, `setAnchorKind`, `setHandle`, `smoothAnchors`, `transformPath`, `transformContour`, `chamferCorner`, `filletCorner`)
- [boolean](#boolean) : opérations booléennes exactes sur les contours : réunir, soustraire, partie commune (`EBooleanOperation`, `combineContours`)
- [offset](#offset) : décalage d'un contour vers l'extérieur ou l'intérieur (`offsetContour`, `EOffsetJoin`, `IOffsetOptions`)
- [fit](#fit) : simplification et ajustement d'une polyligne en courbes de Bézier (`IFitOptions`, `fitPolyline`, `simplifyPolyline`)
- [document](#document) : pièces, placements libres ou ancrés, document, assemblage résolu, validation (`IAnchorRef`, `anchorRefKey`, `ICreateDocumentOptions`, `createDocument`, `ICreatePartOptions`, `createPart`, `EDimensionKind`, `EDimensionDrive`, `PointRef`, `IDimensionBase`, `IDistanceDimension`, `IEdgeLengthDimension`, `IExtentDimension`, `IRadiusDimension`, `Dimension`, `dimensionPartIds`, `documentBounds`, `IDocumentIssue`, `IValidateDocumentOptions`, `findPart`, `freePlacement`, `IGridSettings`, `DEFAULT_GRID`, `namedPointPosition`, `partWorldContour`, `partZoneMaterial`, `IPart`, `EPlacementKind`, `IFreePlacement`, `IAnchoredPlacement`, `Placement`, `IReferenceImage`, `resolvePlacements`, `SCHEMA_VERSION`, `IShapeDocument`, `validateDocument`, `validatePartVolume`)
- [serialize](#serialize) : sérialisation JSON déterministe des documents (`serializeDocument`, `ISerializeOptions`, `stableStringify`)
- [command](#command) : commandes sérialisables d'édition du document, application et inverses (`applyCommand`, `applyCommands`, `ICommandResult`, `EShapeCommandType`, `ISetDisplayUnitCommand`, `ISetGridCommand`, `ISetDocumentMetadataCommand`, `IAddPartCommand`, `IRemovePartCommand`, `IMovePartInOrderCommand`, `IRenamePartCommand`, `ISetPartMetadataCommand`, `ISetPlacementCommand`, `ISetContourCommand`, `IMoveAnchorCommand`, `ISetHandleCommand`, `ISetAnchorKindCommand`, `IInsertAnchorCommand`, `IRemoveAnchorCommand`, `ISetNamedPointCommand`, `IRemoveNamedPointCommand`, `ISetEdgeRangeCommand`, `IRemoveEdgeRangeCommand`, `IBatchCommand`, `ISetPartLockedCommand`, `ISetPartVolumeCommand`, `ISetAnchorLockedCommand`, `ISetDimensionCommand`, `IRemoveDimensionCommand`, `ISetReferenceCommand`, `IRemoveReferenceCommand`, `IRestorePartCommand`, `ISetMaterialCommand`, `IRemoveMaterialCommand`, `ISetPartAppearanceCommand`, `ShapeCommand`, `IFilletCornerCommand`, `IChamferCornerCommand`)
- [history](#history) : historique annuler / refaire avec regroupement des gestes (`closeGroup`, `createEditorState`, `DEFAULT_HISTORY_LIMIT`, `IHistoryOptions`, `createHistory`, `IEditorState`, `IExecuteOptions`, `execute`, `IHistoryEntry`, `IHistory`, `canUndo`, `canRedo`, `redo`, `undo`)
- [selection](#selection) : sélection : éléments, atteinte au pointeur, rectangle, déplacer, supprimer, dupliquer, aligner, répartir, transformer, combiner, répéter un trou, copier et coller (`deleteSelectionCommand`, `IDuplicateSelectionOptions`, `duplicateSelectionCommand`, `EMPTY_SELECTION`, `IHit`, `IHitTestOptions`, `hitTest`, `isSelected`, `moveSelectionCommand`, `pruneSelection`, `selectInRect`, `selectionKey`, `ESelectionKind`, `SelectionItem`, `Selection`, `toggleSelection`, `alignSelectionCommand`, `EAlignment`, `combineSelectionCommand`, `distributeSelectionCommand`, `EDistribution`, `repeatHoleCommand`, `EHoleRepeatKind`, `HoleRepeat`, `copySelection`, `pasteCommand`, `IShapeClipboard`, `IPasteOptions`, `transformSelectionCommand`, `ISelectionTransform`)
- [snap](#snap) : aimantation sans rendu : ancres, points nommés, milieux, alignements, angles, grille (`ISnapIndex`, `ICreateSnapIndexOptions`, `createSnapIndex`, `ESnapKind`, `DEFAULT_SNAP_KINDS`, `ISnapOptions`, `snapPoint`, `ISnapGuide`, `ISnapResult`, `ISnapTarget`)
- [dimension](#dimension) : cotes : mesure, géométrie à dessiner, cotes pilotantes (`dimensionCommand`, `IDimensionArrow`, `IDimensionGeometry`, `dimensionGeometry`, `IDimensionTextOptions`, `dimensionText`, `findDimension`, `measureDimension`)
- [reference](#reference) : calques d'images de référence : création, placement, calibration (`calibrateReference`, `ICreateReferenceImageOptions`, `createReferenceImage`, `referenceMatrix`)
- [symmetry](#symmetry) : édition symétrique : ancre partenaire, commandes reportées sur la partenaire (`mirrorPartner`, `symmetricCommand`, `ISymmetryAxis`)
- [configurator](#configurator) : configurateur par étapes : statut des étapes, navigation, brouillon (`IConfiguratorDraft`, `serializeDraft`, `parseDraft`, `goToStep`, `nextStep`, `previousStep`, `isConfiguratorComplete`, `IConfiguratorState`, `createConfiguratorState`, `configuratorStatus`, `IConfiguratorIssue`, `IConfiguratorStep`, `EStepStatus`, `IStepStatus`)
- [io-svg](#io-svg) : import et export SVG à l'échelle 1:1 (`exportSvg`, `importSvg`, `ISvgExportOptions`, `ISvgImportOptions`, `ISvgImportResult`, `ESvgImportWarningCode`, `ISvgImportWarning`)
- [io-dxf](#io-dxf) : import et export DXF (R12 par défaut, R2000 en option), avertissements d'import (`IDxfExportOptions`, `IDxfImportOptions`, `IDxfImportResult`, `EDxfImportWarningCode`, `IDxfImportWarning`, `EDxfVersion`, `exportDxf`, `importDxf`)
- [io-print](#io-print) : gabarit imprimable à l'échelle 1:1 : papier, mise en page multipage, calibration, pages SVG et page HTML (`exportPrintTemplate`, `layoutPrintTemplate`, `IPaperDimensions`, `EPaperOrientation`, `EPaperSize`, `IPrintLayout`, `IPrintPage`, `IPrintTemplateOptions`, `IPrintTemplateTexts`, `IPrintTemplate`)
- [volume](#volume) : volume d'une pièce : plaque d'épaisseur avec profils de bord, loft de sections le long d'un axe (`createExtrusion`, `createLoft`, `EEdgeFace`, `EEdgeProfileKind`, `IMicroBevel`, `IFlatProfile`, `IBevelProfile`, `IConcaveProfile`, `IConvexProfile`, `IRoundedProfile`, `ICustomProfile`, `EdgeProfile`, `IEdgeTreatment`, `IExtrusionVolume`, `ILoftSection`, `ILoftVolume`, `PartVolume`, `ESectionInterpolation`, `EVolumeKind`)
- [material](#material) : matériaux indépendants du moteur de rendu, finitions, zones de surface, motifs, apparence d'une pièce, catalogue, paramètres résolus (`ICreateMaterialOptions`, `createMaterial`, `ICreateSurfacePatternOptions`, `createSurfacePattern`, `IMaterialSummary`, `IMaterialQuery`, `IMaterialPage`, `IMaterialCatalog`, `EMaterialFinish`, `IMaterialMaps`, `IMaterialTint`, `IMaterial`, `ICreateMemoryCatalogOptions`, `createMemoryCatalog`, `IPartAppearance`, `IResolvedMaterial`, `resolveMaterial`, `ISurfacePattern`, `ESurfaceZone`, `PatternZone`)
- [schema](#schema) : schémas zod du document et des commandes, validation et migrations (sous-chemin `/schema`) (`shapeCommandSchema`, `dimensionSchema`, `shapeDocumentSchema`, `vec2Schema`, `anchorSchema`, `pathSchema`, `contourSchema`, `historySchema`, `materialSchema`, `partAppearanceSchema`, `IMigration`, `migrateDocument`, `ParseShapeDocumentResult`, `parseShapeDocument`, `safeParseShapeDocument`, `partSchema`, `referenceImageSchema`, `edgeProfileSchema`, `partVolumeSchema`)
- [mesh-build](#mesh-build) : maillage des pièces et du document, profils de bord, coupe et hauteurs de surface (sous-chemin `/mesh`) (`edgeProfileDepth`, `edgeProfileCurve`, `meshDocument`, `IMeshOptions`, `meshPart`, `IPartSection`, `sectionPart`, `surfaceHeightsAt`)
- [mesh-data](#mesh-data) : données de maillage indexé, groupes de faces, fusion, transformation et analyse (sous-chemin `/mesh`) (`IBox3`, `IMeshReport`, `analyzeMesh`, `mergeDocumentMesh`, `IVec3`, `IMeshGroup`, `IMeshData`, `IPartMesh`, `IDocumentMesh`, `transformMesh`)
- [mesh-export](#mesh-export) : exports de fabrication et d'aperçu : STL binaire ou ASCII, GLB (sous-chemin `/mesh`) (`IExportGlbOptions`, `exportGlb`, `IExportStlOptions`, `exportStl`, `EStlFormat`)
- [mesh-worker](#mesh-worker) : maillage dans un Web Worker : exposition côté worker et client à promesses (sous-chemin `/mesh`) (`exposeMeshWorker`, `IMeshWorkerClient`, `createMeshWorkerClient`, `IMeshWorkerPort`)
- [texture](#texture) : algorithmes purs sur tampons de pixels RGBA : recadrage, redimensionnement, raccord, éclairage, couleur, normales, rugosité, variantes (sous-chemin `/texture`) (`IColorAdjustment`, `adjustColor`, `createPixelBuffer`, `createThumbnail`, `IImageVariant`, `createVariants`, `cropPixels`, `IEqualizeLightingOptions`, `equalizeLighting`, `IMakeSeamlessOptions`, `makeSeamless`, `INormalMapOptions`, `normalMapFromImage`, `IPixelBuffer`, `IPixelRect`, `resizePixels`, `IRoughnessMapOptions`, `roughnessMapFromImage`)
- [texture-node](#texture-node) : lecture et écriture de fichiers image PNG / WebP avec `sharp`, variantes sur disque (sous-chemin `/texture-node`, Node uniquement) (`EImageFormat`, `IReadImageOptions`, `readImage`, `IWriteImageFileOptions`, `writeImageFile`, `IWriteImageVariantsOptions`, `IWrittenImageVariant`, `writeImageVariants`, `IWriteImageOptions`, `writeImage`)
- [three](#three) : conversion vers three.js : géométries, placements, matériaux d'aperçu et du document, cache de textures, libération (sous-chemin `/three`) (`disposeObject`, `IDocumentMaterials`, `ICreateDocumentMaterialsOptions`, `createDocumentMaterials`, `ICreateDocumentObjectOptions`, `createDocumentObject`, `placementMatrix`, `IPreviewColors`, `createPreviewMaterials`, `ITextureCache`, `ITextureLoader`, `createTextureCache`, `toBufferGeometry`, `toThreeMaterial`)
- [react](#react) : éditeur headless (sous-chemin `/react`) : store, fournisseur, hooks, vue, outils, raccourcis, contrôleur pointeur, locales (`IDraftStorage`, `createLocalStorageDraft`, `IEditorLocale`, `EDITOR_LOCALE_FR`, `EDITOR_LOCALE_EN`, `EEditorPreviewKind`, `IEditorPreview`, `ICalibrationRequest`, `EEditorTool`, `fitViewport`, `IPointerControllerOptions`, `IPointerController`, `createPointerController`, `IPointerInput`, `IShapeEditorProviderProps`, `ShapeEditorProvider`, `IShapeEditorState`, `IShapeEditorStore`, `ICreateShapeEditorStoreOptions`, `createShapeEditorStore`, `EShortcutAction`, `IShortcutBindings`, `DEFAULT_SHORTCUTS`, `ISnapSettings`, `DEFAULT_SNAP_SETTINGS`, `IConfiguratorDraftOptions`, `IUseConfiguratorOptions`, `IUseConfiguratorResult`, `useConfigurator`, `IUseDimensionsResult`, `useDimensions`, `IUseHistoryResult`, `useHistory`, `IUseMaterialCatalogOptions`, `IUseMaterialCatalogResult`, `useMaterialCatalog`, `IUsePointerControllerOptions`, `IUsePointerControllerResult`, `usePointerController`, `IUseReferenceImagesResult`, `useReferenceImages`, `IUseSelectionResult`, `useSelection`, `IUseShapeDocumentResult`, `useShapeDocument`, `useShapeEditorStore`, `useShapeEditor`, `useShortcuts`, `IUseSnappingResult`, `useSnapping`, `IUseSymmetryResult`, `useSymmetry`, `IUseToolResult`, `useTool`, `IUseViewportResult`, `useViewport`, `worldToScreen`, `screenToWorld`, `IViewport`, `IZoomLimits`, `zoomViewportAt`, `IDrawSettings`, `DEFAULT_DRAW_SETTINGS`, `IRulerGuide`)
- [react-konva](#react-konva) : canevas d'édition 2D (sous-chemin `/react-konva`) : `ShapeCanvas`, thèmes du canevas, rendus substituables (`IPartFill`, `IPartRenderProps`, `IAnchorRenderProps`, `IHandleRenderProps`, `IDimensionRenderProps`, `IGuideRenderProps`, `IIssueRenderProps`, `ICanvasRenderers`, `ICanvasTheme`, `DEFAULT_CANVAS_THEME`, `DARK_CANVAS_THEME`, `ISectionViewProps`, `SectionView`, `IShapeCanvasProps`, `ShapeCanvas`)
- [react-three](#react-three) : visionneuse 3D (sous-chemin `/react-three`) : `ShapeViewer`, maillage en arrière-plan, vues prédéfinies (`IShapeViewerHandle`, `IShapeViewerProps`, `ShapeViewer`, `IUseDocumentMeshOptions`, `IUseDocumentMeshResult`, `useDocumentMesh`, `EViewPreset`, `IShapeViewerCaptureOptions`, `EViewProjection`, `IViewOrientation`)
- [mui-theme](#mui-theme) : locale de l'interface MUI (FR / EN, surcharge) et thème du canevas dérivé du thème MUI (sous-chemin `/mui`) (`ICanvasPalette`, `canvasThemeFromPalette`, `ShapeUiLocaleOverrides`, `mergeShapeUiLocale`, `SHAPE_UI_LOCALE_EN`, `SHAPE_UI_LOCALE_FR`, `IShapeUiLocaleProviderProps`, `ShapeUiLocaleProvider`, `useShapeUiLocale`, `IShapeUiLocale`, `useMuiCanvasTheme`, `EEditorWorkspace`, `IShapePanelProps`)
- [mui-editor](#mui-editor) : éditeur MUI prêt à l'emploi (sous-chemin `/mui`) : `ShapeEditor`, `ShapeToolbar`, aide des raccourcis, commandes de la visionneuse 3D (`ViewerControls`, cube de vue, barre) (`IShapeEditorProps`, `ShapeEditor`, `IShapeToolbarProps`, `ShapeToolbar`, `ShortcutHelp`, `IShortcutHelpProps`, `ViewerToolbar`, `IViewerToolbarProps`, `IShapeEditorSlots`, `IShapeEditorSlotProps`, `IViewerDisplayProps`, `useViewerControls`, `IUseViewerControlsOptions`, `IUseViewerControlsResult`, `IViewerControlsState`, `IControlledViewerProps`, `IViewerActions`, `IOrientationSource`, `ViewerControls`, `IViewerControlsProps`, `ViewCube`, `IViewCubeProps`)
- [mui-panels](#mui-panels) : panneaux MUI de l'éditeur (sous-chemin `/mui`) : inspecteurs, cotes, pièces, grille, calques, validation, menu d'export et ses formats (`AnchorInspector`, `IDefaultExportFormatsOptions`, `defaultExportFormats`, `DimensionPanel`, `IExportFormat`, `IExportedFile`, `IExportMenuProps`, `ExportMenu`, `GridPanel`, `PartList`, `IImageFile`, `IReferenceImagePanelProps`, `ReferenceImagePanel`, `SelectionInspector`, `IPngExportOptions`, `ValidationPanel`, `ArrangePanel`)
- [mui-volume](#mui-volume) : volume dans l'interface MUI (sous-chemin `/mui`) : `VolumePanel` et `EdgeProfileEditor` (`IEdgeProfileEditorProps`, `EdgeProfileEditor`, `VolumePanel`)
- [mui-material](#mui-material) : matériaux dans l'interface MUI (sous-chemin `/mui`) : `MaterialPicker` et `MaterialPanel` (`IMaterialPanelProps`, `MaterialPanel`, `IMaterialPickerProps`, `MaterialPicker`)
- [mui-configurator](#mui-configurator) : configurateur MUI (sous-chemin `/mui`) : `ConfiguratorStepper` (`IConfiguratorStepperProps`, `ConfiguratorStepper`)

## errors

### `EShapeErrorCode`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `errors`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/errors/shape-error-code/shape-error-code.ts`      |
| Tests          | `src/errors/shape-error-code/shape-error-code.test.ts` |

**Signature**

```ts
const EShapeErrorCode = {
  INVALID_ARGUMENT: "invalid-argument",
  INVALID_PARAMETER: "invalid-parameter",
  ANCHOR_NOT_FOUND: "anchor-not-found",
  INVALID_PATH: "invalid-path",
  SINGULAR_MATRIX: "singular-matrix",
  PART_NOT_FOUND: "part-not-found",
  NAMED_POINT_NOT_FOUND: "named-point-not-found",
  DUPLICATE_ID: "duplicate-id",
  INVALID_PLACEMENT: "invalid-placement",
  INVALID_DOCUMENT: "invalid-document",
  UNSUPPORTED_SCHEMA_VERSION: "unsupported-schema-version",
  INVALID_SVG: "invalid-svg",
  DIMENSION_NOT_FOUND: "dimension-not-found",
  REFERENCE_NOT_FOUND: "reference-not-found",
  NOT_DRIVABLE: "not-drivable",
  STEP_NOT_FOUND: "step-not-found",
  STEP_NOT_REACHABLE: "step-not-reachable",
  STEP_INVALID: "step-invalid",
  INVALID_DRAFT: "invalid-draft",
  INVALID_VOLUME: "invalid-volume",
  MATERIAL_NOT_FOUND: "material-not-found",
  MATERIAL_IN_USE: "material-in-use",
  INVALID_DXF: "invalid-dxf",
} as const;
```

**Description** : codes stables des erreurs levées par adr-shape, portés par `ShapeError`. À utiliser pour traduire ou trier une erreur dans l'application : le code ne change pas d'une version à l'autre, contrairement au message (en français).

**Valeurs**

- `INVALID_ARGUMENT` (`"invalid-argument"`) : argument invalide : tolérance ≤ 0, dimension ≤ 0, valeur non finie…
- `INVALID_PARAMETER` (`"invalid-parameter"`) : paramètre de courbe `t` hors de [0, 1].
- `ANCHOR_NOT_FOUND` (`"anchor-not-found"`) : aucune ancre ne porte l'identifiant demandé.
- `INVALID_PATH` (`"invalid-path"`) : tracé inadapté à l'opération : trop peu d'ancres, tracé ouvert attendu fermé…
- `SINGULAR_MATRIX` (`"singular-matrix"`) : matrice non inversible (déterminant nul).
- `PART_NOT_FOUND` (`"part-not-found"`) : aucune pièce ne porte l'identifiant demandé.
- `NAMED_POINT_NOT_FOUND` (`"named-point-not-found"`) : aucun point nommé ne porte le nom demandé dans la pièce.
- `DUPLICATE_ID` (`"duplicate-id"`) : identifiant ou nom déjà utilisé là où il doit être unique.
- `INVALID_PLACEMENT` (`"invalid-placement"`) : placement impossible : pièce cible absente, ancrage sur elle-même ou cycle d'ancrages.
- `INVALID_DOCUMENT` (`"invalid-document"`) : donnée qui n'est pas un document valide (lecture validée par `/schema`).
- `UNSUPPORTED_SCHEMA_VERSION` (`"unsupported-schema-version"`) : version de schéma absente, future ou sans chemin de migration.
- `INVALID_SVG` (`"invalid-svg"`) : sVG illisible : XML mal formé, racine `<svg>` absente ou limites dépassées.
- `DIMENSION_NOT_FOUND` (`"dimension-not-found"`) : aucune cote ne porte l'identifiant demandé.
- `REFERENCE_NOT_FOUND` (`"reference-not-found"`) : aucun calque de référence ne porte l'identifiant demandé.
- `NOT_DRIVABLE` (`"not-drivable"`) : cote qui ne se pilote pas (cote de lecture, rayon, extrémité qui ne peut pas bouger).
- `STEP_NOT_FOUND` (`"step-not-found"`) : aucune étape du configurateur ne porte l'identifiant demandé, ou aucune n'est affichée.
- `STEP_NOT_REACHABLE` (`"step-not-reachable"`) : étape du configurateur pas encore atteignable : une étape précédente n'est pas validée.
- `STEP_INVALID` (`"step-invalid"`) : étape du configurateur qui ne se valide pas : elle a encore des problèmes.
- `INVALID_DRAFT` (`"invalid-draft"`) : brouillon de configurateur illisible : JSON invalide ou structure inattendue.
- `INVALID_VOLUME` (`"invalid-volume"`) : volume de pièce impossible à mailler (voir `validatePartVolume`).
- `MATERIAL_NOT_FOUND` (`"material-not-found"`) : aucun matériau du document ne porte l'identifiant demandé.
- `MATERIAL_IN_USE` (`"material-in-use"`) : matériau encore utilisé par une pièce ou un motif : il ne peut pas être retiré.
- `INVALID_DXF` (`"invalid-dxf"`) : dXF illisible : fichier binaire, structure mal formée ou limites dépassées.

**Erreurs** : aucune.

**Exemple**

```ts
try {
  pathSegment(path, "inconnue");
} catch (error) {
  if (error instanceof ShapeError && error.code === EShapeErrorCode.ANCHOR_NOT_FOUND) {
    // ancre supprimée entre-temps
  }
}
```

### `ShapeError`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `errors`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/errors/shape-error/shape-error.ts`      |
| Tests          | `src/errors/shape-error/shape-error.test.ts` |

**Signature**

```ts
class ShapeError extends Error {
  readonly code: EShapeErrorCode;
  readonly details: Readonly<Record<string, unknown>>;
  constructor(code: EShapeErrorCode, message: string, details: Record<string, unknown> = {});
}
```

**Description** : erreur levée par les fonctions d'adr-shape : message en français, `code` stable et détails facultatifs (identifiant d'ancre, valeur reçue…). Les fonctions ne lèvent une erreur que pour un paramètre invalide (tolérance négative, ancre inexistante…). Les défauts géométriques d'un contour ne sont pas des erreurs : ils sont renvoyés par `validateContour`.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
throw new ShapeError(EShapeErrorCode.ANCHOR_NOT_FOUND, "Ancre « a3 » introuvable.", {
  anchorId: "a3",
});
```

## units

### `degreesToRadians`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `units`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/units/angle-conversion/angle-conversion.ts`      |
| Tests          | `src/units/angle-conversion/angle-conversion.test.ts` |

**Signature**

```ts
function degreesToRadians(degrees: number): number;
```

**Description** : convertit un angle de degrés en radians (unité interne des angles).

**Paramètres**

- `degrees` : angle en degrés.

**Retour** : l'angle en radians.

**Erreurs** : aucune.

**Exemple**

```ts
degreesToRadians(180); // Math.PI
```

### `radiansToDegrees`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `units`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/units/angle-conversion/angle-conversion.ts`      |
| Tests          | `src/units/angle-conversion/angle-conversion.test.ts` |

**Signature**

```ts
function radiansToDegrees(radians: number): number;
```

**Description** : convertit un angle de radians en degrés (affichage, saisie).

**Paramètres**

- `radians` : angle en radians.

**Retour** : l'angle en degrés.

**Erreurs** : aucune.

**Exemple**

```ts
radiansToDegrees(Math.PI / 2); // 90
```

### `IUnitOptions`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
interface IUnitOptions {
  readonly dpi?: number;
}
```

**Description** : options de conversion d'unités.

**Membres**

- `dpi` : résolution en pixels par pouce, pour l'unité `px` (défaut `DEFAULT_DPI`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IUnitOptions = { dpi: 300 };
```

### `convertLength`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
function convertLength(
  value: number,
  from: ELengthUnit,
  to: ELengthUnit,
  options: IUnitOptions = {},
): number;
```

**Description** : convertit une longueur d'une unité vers une autre. À utiliser aux frontières : saisie d'une cote en pouces, import d'un SVG en pixels, affichage en centimètres. Les calculs internes restent en millimètres.

**Paramètres**

- `value` : longueur à convertir.
- `from` : unité de `value`.
- `to` : unité souhaitée.
- `options` : résolution pour les pixels.

**Retour** : la longueur exprimée dans l'unité `to`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si `value` n'est pas fini ou si `dpi` n'est pas strictement positif.

**Exemple**

```ts
convertLength(2, ELengthUnit.INCH, ELengthUnit.MILLIMETER); // 50.8
convertLength(300, ELengthUnit.PIXEL, ELengthUnit.MILLIMETER, { dpi: 300 }); // 25.4
```

### `toMillimeters`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
function toMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number;
```

**Description** : convertit une longueur vers les millimètres (unité interne).

**Paramètres**

- `value` : longueur à convertir.
- `unit` : unité de `value`.
- `options` : résolution pour les pixels.

**Retour** : la longueur en millimètres.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (voir `convertLength`).

**Exemple**

```ts
toMillimeters(21, ELengthUnit.CENTIMETER); // 210
```

### `fromMillimeters`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
function fromMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number;
```

**Description** : convertit une longueur en millimètres vers une autre unité (affichage, export).

**Paramètres**

- `value` : longueur en millimètres.
- `unit` : unité souhaitée.
- `options` : résolution pour les pixels.

**Retour** : la longueur dans l'unité `unit`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (voir `convertLength`).

**Exemple**

```ts
fromMillimeters(254, ELengthUnit.INCH); // 10
```

### `ELengthUnit`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `units`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/units/length-unit/length-unit.ts`      |
| Tests          | `src/units/length-unit/length-unit.test.ts` |

**Signature**

```ts
const ELengthUnit = {
  MILLIMETER: "mm",
  CENTIMETER: "cm",
  METER: "m",
  INCH: "in",
  POINT: "pt",
  PIXEL: "px",
} as const;
```

**Description** : unités de longueur reconnues aux frontières de la bibliothèque (affichage, import, export). En interne, toute longueur est en millimètres.

**Valeurs**

- `MILLIMETER` (`"mm"`) : millimètre, unité interne.
- `CENTIMETER` (`"cm"`) : centimètre.
- `METER` (`"m"`) : mètre.
- `INCH` (`"in"`) : pouce (25,4 mm).
- `POINT` (`"pt"`) : point typographique (1/72 de pouce).
- `PIXEL` (`"px"`) : pixel : sa taille dépend de la résolution (`dpi`).

**Erreurs** : aucune.

**Exemple**

```ts
convertLength(1, ELengthUnit.INCH, ELengthUnit.MILLIMETER); // 25.4
```

### `DEFAULT_DPI`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `units`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/units/length-unit/length-unit.ts`      |
| Tests          | `src/units/length-unit/length-unit.test.ts` |

**Signature**

```ts
const DEFAULT_DPI = 96;
```

**Description** : résolution de référence pour les pixels : 96 pixels par pouce (pixel CSS).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
convertLength(96, ELengthUnit.PIXEL, ELengthUnit.INCH); // 1 (à DEFAULT_DPI)
```

### `nearlyEqual`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `units`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                       |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/units/nearly-equal/nearly-equal.ts`      |
| Tests          | `src/units/nearly-equal/nearly-equal.test.ts` |

**Signature**

```ts
function nearlyEqual(a: number, b: number, epsilon: number = EPSILON): boolean;
```

**Description** : compare deux nombres à une tolérance absolue près. À utiliser à la place de `===` pour des coordonnées ou des longueurs calculées.

**Paramètres**

- `a` : premier nombre.
- `b` : second nombre.
- `epsilon` : écart toléré (défaut `EPSILON`).

**Retour** : `true` si `|a - b| ≤ epsilon`.

**Erreurs** : aucune.

**Exemple**

```ts
nearlyEqual(0.1 + 0.2, 0.3); // true
nearlyEqual(10, 10.004, 0.01); // true
```

### `EPSILON`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const EPSILON = 1e-9;
```

**Description** : seuil d'égalité des coordonnées, en millimètres (1e-9 mm). Sous ce seuil, deux points sont confondus et un vecteur est considéré comme nul. Choisi très en dessous de la précision exigée (0,01 mm) mais au-dessus du bruit des calculs en double précision sur des pièces de 2 m (ordre de 1e-13 mm).

**Valeurs**

**Erreurs** : aucune.

**Exemple**

```ts
nearlyEqual(0.1 + 0.2, 0.3, EPSILON); // true
```

### `MAX_COORDINATE`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const MAX_COORDINATE = 1_000_000;
```

**Description** : plus grande coordonnée (en valeur absolue) et plus grande longueur acceptées d'une source externe, en millimètres (1 km). `importSvg` et `importDxf` ignorent ce qui en sort (avertissement `OUT_OF_RANGE`), les schémas de `/schema` le refusent. Largement au-dessus des pièces visées (2 m), elle borne le coût des calculs qu'un fichier hostile ou absurde peut déclencher.

**Erreurs** : aucune.

**Exemple**

```ts
const usable = Math.abs(position.x) <= MAX_COORDINATE;
```

### `DEFAULT_PRECISION`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_PRECISION = 1e-4;
```

**Description** : précision visée par défaut des calculs itératifs (longueur d'arc, point le plus proche), en millimètres (1e-4 mm, cent fois mieux que la précision exigée de 0,01 mm).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
pathLength(path, { precision: DEFAULT_PRECISION });
```

### `DEFAULT_FLATTEN_TOLERANCE`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_FLATTEN_TOLERANCE = 0.01;
```

**Description** : écart maximal par défaut entre une courbe et sa polyligne d'aplatissement, en millimètres (0,01 mm : la précision exigée, suffisante pour l'affichage et la validation).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
flattenPath(path, { tolerance: DEFAULT_FLATTEN_TOLERANCE });
```

### `DEFAULT_MIN_SEGMENT_LENGTH`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_MIN_SEGMENT_LENGTH = 0.01;
```

**Description** : longueur de segment sous laquelle la validation émet un avertissement, en millimètres (0,01 mm : un segment plus court n'est pas fabricable et fausse les tangentes).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
validateContour(contour, { minSegmentLength: DEFAULT_MIN_SEGMENT_LENGTH });
```

### `DEFAULT_ARC_TOLERANCE`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_ARC_TOLERANCE = 0.001;
```

**Description** : écart radial maximal par défaut entre un arc ou un cercle et ses cubiques, en millimètres (0,001 mm : dix fois mieux que la précision exigée, avec peu d'ancres ; quatre pour un cercle jusqu'à 3,7 mm de rayon, neuf vers 500 mm). L'export réutilise l'arc exact.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
createCirclePath(vec2(0, 0), 10, { tolerance: DEFAULT_ARC_TOLERANCE });
```

### `DEFAULT_FIT_TOLERANCE`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_FIT_TOLERANCE = 0.1;
```

**Description** : écart maximal par défaut entre une polyligne saisie (main levée, import) et les cubiques qui l'approchent, en millimètres. Plus large que la précision exigée : il lisse le bruit de saisie au lieu de le reproduire.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
fitPolyline(stroke, { tolerance: DEFAULT_FIT_TOLERANCE });
```

### `DEFAULT_SYMMETRY_TOLERANCE`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_SYMMETRY_TOLERANCE = 0.01;
```

**Description** : écart maximal par défaut entre la position miroir d'une ancre et celle de sa partenaire pour l'édition symétrique, en millimètres (0,01 mm : la précision exigée ; au-delà, l'ancre n'a pas de partenaire et se modifie seule).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
mirrorPartner(part.contour, "a3", axis, DEFAULT_SYMMETRY_TOLERANCE);
```

### `DEFAULT_MIN_THICKNESS`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_MIN_THICKNESS = 0.05;
```

**Description** : épaisseur minimale par défaut d'une pièce en volume, en millimètres (0,05 mm : un bord plus fin n'est pas fabricable, et une épaisseur nulle rendrait le maillage non étanche). Un profil de bord qui descendrait plus bas est borné à cette valeur et signalé (`PROFILE_TOO_DEEP`).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
meshPart(blade, { minThickness: DEFAULT_MIN_THICKNESS });
```

## vector

### `vec2Add`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Add(a: IVec2, b: IVec2): IVec2;
```

**Description** : additionne deux vecteurs (ou translate un point d'un vecteur).

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.

**Retour** : `a + b`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Add(vec2(1, 2), vec2(10, 20)); // { x: 11, y: 22 }
```

### `vec2Sub`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Sub(a: IVec2, b: IVec2): IVec2;
```

**Description** : soustrait deux vecteurs (vecteur allant de `b` à `a`).

**Paramètres**

- `a` : vecteur dont on soustrait.
- `b` : vecteur soustrait.

**Retour** : `a - b`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Sub(vec2(5, 5), vec2(2, 1)); // { x: 3, y: 4 }
```

### `vec2Scale`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Scale(v: IVec2, factor: number): IVec2;
```

**Description** : multiplie un vecteur par un nombre.

**Paramètres**

- `v` : vecteur.
- `factor` : facteur.

**Retour** : `v × factor`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Scale(vec2(1, -2), 3); // { x: 3, y: -6 }
```

### `vec2Lerp`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Lerp(a: IVec2, b: IVec2, t: number): IVec2;
```

**Description** : interpolation linéaire entre deux points.

**Paramètres**

- `a` : point pour `t = 0`.
- `b` : point pour `t = 1`.
- `t` : paramètre (non borné : extrapole hors de [0, 1]).

**Retour** : `a + (b - a) × t`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Lerp(vec2(0, 0), vec2(10, 20), 0.5); // { x: 5, y: 10 }
```

### `vec2Length`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Length(v: IVec2): number;
```

**Description** : longueur (norme euclidienne) d'un vecteur.

**Paramètres**

- `v` : vecteur.

**Retour** : `√(x² + y²)`, sans dépassement de capacité (`Math.hypot`).

**Erreurs** : aucune.

**Exemple**

```ts
vec2Length(vec2(3, 4)); // 5
```

### `vec2Distance`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Distance(a: IVec2, b: IVec2): number;
```

**Description** : distance entre deux points.

**Paramètres**

- `a` : premier point.
- `b` : second point.

**Retour** : la distance euclidienne, en millimètres.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Distance(vec2(0, 0), vec2(3, 4)); // 5
```

### `vec2Normalize`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Normalize(v: IVec2): IVec2;
```

**Description** : vecteur unitaire de même direction. Un vecteur plus court que `EPSILON` n'a pas de direction fiable : le résultat est alors le vecteur nul, jamais `NaN`.

**Paramètres**

- `v` : vecteur.

**Retour** : le vecteur de longueur 1, ou `{ x: 0, y: 0 }` pour un vecteur (quasi) nul.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Normalize(vec2(0, 5)); // { x: 0, y: 1 }
vec2Normalize(vec2(0, 0)); // { x: 0, y: 0 }
```

### `vec2Angle`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Angle(v: IVec2): number;
```

**Description** : angle polaire d'un vecteur, mesuré depuis l'axe des x dans le sens trigonométrique.

**Paramètres**

- `v` : vecteur.

**Retour** : l'angle en radians, dans ]-π, π] (0 pour le vecteur nul).

**Erreurs** : aucune.

**Exemple**

```ts
vec2Angle(vec2(0, 1)); // Math.PI / 2
vec2Angle(vec2(-1, 0)); // Math.PI
```

### `vec2Dot`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-products/vec2-products.ts`      |
| Tests          | `src/vector/vec2-products/vec2-products.test.ts` |

**Signature**

```ts
function vec2Dot(a: IVec2, b: IVec2): number;
```

**Description** : produit scalaire.

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.

**Retour** : `a.x × b.x + a.y × b.y` (0 si les vecteurs sont perpendiculaires).

**Erreurs** : aucune.

**Exemple**

```ts
vec2Dot(vec2(1, 0), vec2(0, 1)); // 0
```

### `vec2Cross`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-products/vec2-products.ts`      |
| Tests          | `src/vector/vec2-products/vec2-products.test.ts` |

**Signature**

```ts
function vec2Cross(a: IVec2, b: IVec2): number;
```

**Description** : produit vectoriel 2D (composante z du produit vectoriel 3D). Son signe donne le sens de rotation : positif si `b` est à gauche de `a` (sens trigonométrique), négatif s'il est à droite, nul s'ils sont colinéaires.

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.

**Retour** : `a.x × b.y − a.y × b.x`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Cross(vec2(1, 0), vec2(0, 1)); // 1 (b est à gauche de a)
```

### `vec2Perp`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-rotation/vec2-rotation.ts`      |
| Tests          | `src/vector/vec2-rotation/vec2-rotation.test.ts` |

**Signature**

```ts
function vec2Perp(v: IVec2): IVec2;
```

**Description** : perpendiculaire à gauche : rotation de +90° (sens trigonométrique). Donne la normale à gauche d'une tangente : `vec2Perp(tangent)`.

**Paramètres**

- `v` : vecteur.

**Retour** : `{ x: -v.y, y: v.x }`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Perp(vec2(1, 0)); // { x: 0, y: 1 }
```

### `vec2Rotate`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-rotation/vec2-rotation.ts`      |
| Tests          | `src/vector/vec2-rotation/vec2-rotation.test.ts` |

**Signature**

```ts
function vec2Rotate(v: IVec2, angle: number, origin: IVec2 = { x: 0, y: 0 }): IVec2;
```

**Description** : fait tourner un vecteur, ou un point autour d'un centre.

**Paramètres**

- `v` : vecteur ou point.
- `angle` : angle en radians (positif : sens trigonométrique).
- `origin` : centre de rotation pour un point (défaut : l'origine).

**Retour** : le vecteur ou le point tourné.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Rotate(vec2(1, 0), Math.PI / 2); // ≈ { x: 0, y: 1 }
vec2Rotate(vec2(2, 1), Math.PI, vec2(1, 1)); // ≈ { x: 0, y: 1 }
```

### `IVec2`

| Champ          | Valeur                         |
| -------------- | ------------------------------ |
| Catégorie      | `vector`                       |
| Point d'entrée | `@etiennea20/adr-shape`        |
| Statut         | stable                         |
| Depuis         | 0.1.0                          |
| Source         | `src/vector/vec2/vec2.ts`      |
| Tests          | `src/vector/vec2/vec2.test.ts` |

**Signature**

```ts
interface IVec2 {
  readonly x: number;
  readonly y: number;
}
```

**Description** : vecteur ou point 2D, en millimètres, dans le repère mathématique (y vers le haut). Objet simple en lecture seule : les opérations `vec2…` en renvoient toujours un nouveau.

**Membres**

- `x` : abscisse (mm).
- `y` : ordonnée (mm), vers le haut.

**Erreurs** : aucune.

**Exemple**

```ts
const origin: IVec2 = { x: 0, y: 0 };
```

### `vec2`

| Champ          | Valeur                         |
| -------------- | ------------------------------ |
| Catégorie      | `vector`                       |
| Point d'entrée | `@etiennea20/adr-shape`        |
| Statut         | stable                         |
| Depuis         | 0.1.0                          |
| Source         | `src/vector/vec2/vec2.ts`      |
| Tests          | `src/vector/vec2/vec2.test.ts` |

**Signature**

```ts
function vec2(x: number, y: number): IVec2;
```

**Description** : crée un vecteur.

**Paramètres**

- `x` : abscisse (mm).
- `y` : ordonnée (mm).

**Retour** : le vecteur `{ x, y }`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2(10, 20); // { x: 10, y: 20 }
```

### `vec2Equals`

| Champ          | Valeur                         |
| -------------- | ------------------------------ |
| Catégorie      | `vector`                       |
| Point d'entrée | `@etiennea20/adr-shape`        |
| Statut         | stable                         |
| Depuis         | 0.1.0                          |
| Source         | `src/vector/vec2/vec2.ts`      |
| Tests          | `src/vector/vec2/vec2.test.ts` |

**Signature**

```ts
function vec2Equals(a: IVec2, b: IVec2, epsilon: number = EPSILON): boolean;
```

**Description** : compare deux vecteurs composante par composante à une tolérance près.

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.
- `epsilon` : écart toléré par composante (défaut `EPSILON`).

**Retour** : `true` si les deux composantes diffèrent d'au plus `epsilon`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Equals(vec2(0.1 + 0.2, 0), vec2(0.3, 0)); // true
```

## transform

### `applyToPoint`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `transform`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/transform/apply-matrix/apply-matrix.ts`      |
| Tests          | `src/transform/apply-matrix/apply-matrix.test.ts` |

**Signature**

```ts
function applyToPoint(matrix: IMatrix2D, point: IVec2): IVec2;
```

**Description** : applique une matrice à un point (translation comprise).

**Paramètres**

- `matrix` : transformation.
- `point` : point (mm).

**Retour** : le point transformé.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(translationMatrix(10, 0), vec2(1, 1)); // { x: 11, y: 1 }
```

### `applyToVector`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `transform`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/transform/apply-matrix/apply-matrix.ts`      |
| Tests          | `src/transform/apply-matrix/apply-matrix.test.ts` |

**Signature**

```ts
function applyToVector(matrix: IMatrix2D, vector: IVec2): IVec2;
```

**Description** : applique une matrice à un vecteur, sans la translation. À utiliser pour les poignées d'ancre, relatives à leur ancre : une translation ne les modifie pas.

**Paramètres**

- `matrix` : transformation.
- `vector` : vecteur (mm).

**Retour** : le vecteur transformé.

**Erreurs** : aucune.

**Exemple**

```ts
applyToVector(translationMatrix(10, 0), vec2(1, 1)); // { x: 1, y: 1 }
```

### `ILineSegment`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `transform`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/transform/line-segment/line-segment.ts`      |
| Tests          | `src/transform/line-segment/line-segment.test.ts` |

**Signature**

```ts
interface ILineSegment {
  readonly from: IVec2;
  readonly to: IVec2;
}
```

**Description** : segment de droite orienté, de `from` vers `to` (axe d'un loft, ligne de coupe).

**Membres**

- `from` : origine (mm).
- `to` : extrémité (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const axis: ILineSegment = { from: { x: 0, y: 10 }, to: { x: 120, y: 10 } };
```

### `IMatrix2D`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `transform`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/transform/matrix-2d/matrix-2d.ts`      |
| Tests          | `src/transform/matrix-2d/matrix-2d.test.ts` |

**Signature**

```ts
interface IMatrix2D {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly e: number;
  readonly f: number;
}
```

**Description** : matrice affine 2D, convention SVG / Canvas : `x' = a·x + c·y + e`, `y' = b·x + d·y + f`. Décrit toute combinaison de translation, rotation, mise à l'échelle et symétrie. Se compose avec `multiplyMatrices` et s'applique avec `applyToPoint`.

**Membres**

- `a` : coefficient x → x.
- `b` : coefficient x → y.
- `c` : coefficient y → x.
- `d` : coefficient y → y.
- `e` : translation en x (mm).
- `f` : translation en y (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const shift: IMatrix2D = { a: 1, b: 0, c: 0, d: 1, e: 10, f: 0 }; // translation de 10 mm
```

### `IDENTITY_MATRIX`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `transform`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/transform/matrix-2d/matrix-2d.ts`      |
| Tests          | `src/transform/matrix-2d/matrix-2d.test.ts` |

**Signature**

```ts
const IDENTITY_MATRIX: IMatrix2D = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
```

**Description** : matrice identité : ne transforme rien.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
multiplyMatrices(IDENTITY_MATRIX, m); // égale à m
```

### `ILine`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
interface ILine {
  readonly point: IVec2;
  readonly direction: IVec2;
}
```

**Description** : droite infinie : un point de passage et une direction (non nulle, pas forcément unitaire). Sert d'axe de symétrie.

**Membres**

- `point` : point de passage (mm).
- `direction` : direction de la droite.

**Erreurs** : aucune.

**Exemple**

```ts
const verticalAxis: ILine = { point: vec2(0, 0), direction: vec2(0, 1) };
```

### `translationMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function translationMatrix(dx: number, dy: number): IMatrix2D;
```

**Description** : matrice de translation.

**Paramètres**

- `dx` : déplacement en x (mm).
- `dy` : déplacement en y (mm).

**Retour** : la matrice de translation.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(translationMatrix(5, -2), vec2(0, 0)); // { x: 5, y: -2 }
```

### `rotationMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function rotationMatrix(angle: number, origin: IVec2 = { x: 0, y: 0 }): IMatrix2D;
```

**Description** : matrice de rotation autour d'un centre.

**Paramètres**

- `angle` : angle en radians (positif : sens trigonométrique).
- `origin` : centre de rotation (défaut : l'origine).

**Retour** : la matrice de rotation.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(rotationMatrix(Math.PI / 2), vec2(1, 0)); // ≈ { x: 0, y: 1 }
```

### `scalingMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function scalingMatrix(sx: number, sy: number, origin: IVec2 = { x: 0, y: 0 }): IMatrix2D;
```

**Description** : matrice de mise à l'échelle depuis un point fixe.

**Paramètres**

- `sx` : facteur en x (négatif : symétrie par rapport à l'axe vertical passant par `origin`).
- `sy` : facteur en y.
- `origin` : point fixe (défaut : l'origine).

**Retour** : la matrice de mise à l'échelle.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(scalingMatrix(2, 2, vec2(10, 10)), vec2(11, 10)); // { x: 12, y: 10 }
```

### `mirrorMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function mirrorMatrix(axis: ILine): IMatrix2D;
```

**Description** : matrice de symétrie par rapport à une droite.

**Paramètres**

- `axis` : axe de symétrie.

**Retour** : la matrice de symétrie (elle inverse l'orientation : voir `isMirroring`).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la direction de l'axe est nulle.

**Exemple**

```ts
const axis = { point: vec2(10, 0), direction: vec2(0, 1) };
applyToPoint(mirrorMatrix(axis), vec2(12, 3)); // ≈ { x: 8, y: 3 }
```

### `multiplyMatrices`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `transform`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/transform/matrix-operations/matrix-operations.ts`      |
| Tests          | `src/transform/matrix-operations/matrix-operations.test.ts` |

**Signature**

```ts
function multiplyMatrices(m1: IMatrix2D, m2: IMatrix2D): IMatrix2D;
```

**Description** : compose deux transformations : le résultat applique `m2`, puis `m1`.

**Paramètres**

- `m1` : transformation appliquée en second.
- `m2` : transformation appliquée en premier.

**Retour** : la matrice `m1 × m2`.

**Erreurs** : aucune.

**Exemple**

```ts
// Tourner de 90° autour de l'origine, puis translater de 10 mm en x :
multiplyMatrices(translationMatrix(10, 0), rotationMatrix(Math.PI / 2));
```

### `invertMatrix`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `transform`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/transform/matrix-operations/matrix-operations.ts`      |
| Tests          | `src/transform/matrix-operations/matrix-operations.test.ts` |

**Signature**

```ts
function invertMatrix(matrix: IMatrix2D): IMatrix2D;
```

**Description** : inverse une transformation (pour revenir du repère transformé au repère d'origine).

**Paramètres**

- `matrix` : transformation à inverser.

**Retour** : la matrice inverse.

**Erreurs** : `ShapeError` `SINGULAR_MATRIX` si la matrice n'est pas inversible (échelle nulle sur un axe), ou si un coefficient n'est pas fini.

**Exemple**

```ts
const back = invertMatrix(rotationMatrix(0.3));
applyToPoint(back, applyToPoint(rotationMatrix(0.3), p)); // ≈ p
```

### `isMirroring`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `transform`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/transform/matrix-operations/matrix-operations.ts`      |
| Tests          | `src/transform/matrix-operations/matrix-operations.test.ts` |

**Signature**

```ts
function isMirroring(matrix: IMatrix2D): boolean;
```

**Description** : indique si une transformation inverse l'orientation (symétrie, échelle négative sur un axe) : un contour parcouru dans le sens trigonométrique devient horaire.

**Paramètres**

- `matrix` : transformation.

**Retour** : `true` si le déterminant est négatif.

**Erreurs** : aucune.

**Exemple**

```ts
isMirroring(scalingMatrix(-1, 1)); // true
isMirroring(rotationMatrix(Math.PI)); // false
```

## bezier

### `ICurveSample`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `bezier`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/bezier/bezier-evaluation/bezier-evaluation.ts`      |
| Tests          | `src/bezier/bezier-evaluation/bezier-evaluation.test.ts` |

**Signature**

```ts
interface ICurveSample {
  readonly point: IVec2;
  readonly tangent: IVec2;
  readonly normal: IVec2;
  readonly curvature: number;
}
```

**Description** : point, tangente, normale et courbure d'une courbe en un paramètre.

**Membres**

- `point` : point de la courbe (mm).
- `tangent` : tangente unitaire, dans le sens de parcours.
- `normal` : normale unitaire, à gauche de la tangente.
- `curvature` : courbure signée (1/mm) : positive si la courbe tourne à gauche, 0 sur une droite.

**Erreurs** : aucune.

**Exemple**

```ts
const { point, normal } = bezierSample(curve, 0.5);
```

### `bezierPoint`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `bezier`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/bezier/bezier-evaluation/bezier-evaluation.ts`      |
| Tests          | `src/bezier/bezier-evaluation/bezier-evaluation.test.ts` |

**Signature**

```ts
function bezierPoint(curve: ICubicBezier, t: number): IVec2;
```

**Description** : point d'un segment au paramètre `t` (polynômes de Bernstein).

**Paramètres**

- `curve` : segment.
- `t` : paramètre dans [0, 1].

**Retour** : le point B(t).

**Erreurs** : `ShapeError` `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].

**Exemple**

```ts
bezierPoint(curve, 0); // curve.p0
bezierPoint(curve, 1); // curve.p3
```

### `bezierDerivative`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `bezier`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/bezier/bezier-evaluation/bezier-evaluation.ts`      |
| Tests          | `src/bezier/bezier-evaluation/bezier-evaluation.test.ts` |

**Signature**

```ts
function bezierDerivative(curve: ICubicBezier, t: number): IVec2;
```

**Description** : dérivée première d'un segment au paramètre `t` (vecteur vitesse, en mm par unité de t).

**Paramètres**

- `curve` : segment.
- `t` : paramètre dans [0, 1].

**Retour** : le vecteur B'(t) ; nul au départ d'un segment dont la poignée sortante est nulle.

**Erreurs** : `ShapeError` `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].

**Exemple**

```ts
bezierDerivative(curve, 0); // 3 × (curve.p1 − curve.p0)
```

### `bezierSample`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `bezier`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/bezier/bezier-evaluation/bezier-evaluation.ts`      |
| Tests          | `src/bezier/bezier-evaluation/bezier-evaluation.test.ts` |

**Signature**

```ts
function bezierSample(curve: ICubicBezier, t: number): ICurveSample;
```

**Description** : point, tangente, normale et courbure d'un segment au paramètre `t`. Aux points singuliers (dérivée nulle : poignée nulle, rebroussement), la tangente est la direction limite de la courbe et la courbure vaut 0.

**Paramètres**

- `curve` : segment.
- `t` : paramètre dans [0, 1].

**Retour** : le point, la tangente et la normale unitaires, et la courbure signée.

**Erreurs** : `ShapeError` `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].

**Exemple**

```ts
const { tangent, curvature } = bezierSample(curve, 0.5);
const radius = curvature === 0 ? Infinity : 1 / Math.abs(curvature);
```

### `ICubicBezier`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `bezier`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/bezier/cubic-bezier/cubic-bezier.ts`      |
| Tests          | `src/bezier/cubic-bezier/cubic-bezier.test.ts` |

**Signature**

```ts
interface ICubicBezier {
  readonly p0: IVec2;
  readonly p1: IVec2;
  readonly p2: IVec2;
  readonly p3: IVec2;
}
```

**Description** : segment de Bézier cubique en coordonnées absolues (mm). Forme de travail des algorithmes sur un segment isolé ; un tracé (`IPath`) stocke des ancres à poignées relatives et fournit ses segments sous cette forme (`pathSegments`).

**Membres**

- `p0` : point de départ.
- `p1` : point de contrôle de départ (extrémité de la poignée sortante).
- `p2` : point de contrôle d'arrivée (extrémité de la poignée entrante).
- `p3` : point d'arrivée.

**Erreurs** : aucune.

**Exemple**

```ts
const curve: ICubicBezier = {
  p0: vec2(0, 0),
  p1: vec2(0, 10),
  p2: vec2(20, 10),
  p3: vec2(20, 0),
};
```

### `IFlattenOptions`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `bezier`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/bezier/flatten-bezier/flatten-bezier.ts`      |
| Tests          | `src/bezier/flatten-bezier/flatten-bezier.test.ts` |

**Signature**

```ts
interface IFlattenOptions {
  readonly tolerance?: number;
}
```

**Description** : options d'aplatissement d'une courbe en polyligne.

**Membres**

- `tolerance` : écart maximal entre la courbe et la polyligne, en mm (défaut `DEFAULT_FLATTEN_TOLERANCE`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IFlattenOptions = { tolerance: 0.05 };
```

### `IFlattenedBezier`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `bezier`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/bezier/flatten-bezier/flatten-bezier.ts`      |
| Tests          | `src/bezier/flatten-bezier/flatten-bezier.test.ts` |

**Signature**

```ts
interface IFlattenedBezier {
  readonly points: readonly IVec2[];
  readonly params: readonly number[];
}
```

**Description** : polyligne issue de l'aplatissement d'un segment.

**Membres**

- `points` : points de la polyligne, extrémités du segment comprises.
- `params` : paramètre t de chaque point, croissant de 0 à 1.

**Erreurs** : aucune.

**Exemple**

```ts
const { points, params } = flattenBezier(curve);
```

### `flattenBezier`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `bezier`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/bezier/flatten-bezier/flatten-bezier.ts`      |
| Tests          | `src/bezier/flatten-bezier/flatten-bezier.test.ts` |

**Signature**

```ts
function flattenBezier(curve: ICubicBezier, options: IFlattenOptions = {}): IFlattenedBezier;
```

**Description** : aplatit un segment en polyligne, à une tolérance garantie. Le nombre de points vient de la formule de Wang (borne garantie, sans récursion) ; un segment droit donne ses deux extrémités. À utiliser pour le rendu, la validation ou tout calcul sur polyligne.

**Paramètres**

- `curve` : segment.
- `options` : tolérance d'aplatissement.

**Retour** : les points (extrémités exactes) et leurs paramètres t.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la tolérance n'est pas strictement positive.

**Exemple**

```ts
const { points } = flattenBezier(curve, { tolerance: 0.01 });
```

### `isBezierLinear`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `bezier`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/bezier/is-bezier-linear/is-bezier-linear.ts`      |
| Tests          | `src/bezier/is-bezier-linear/is-bezier-linear.test.ts` |

**Signature**

```ts
function isBezierLinear(curve: ICubicBezier, epsilon: number = EPSILON): boolean;
```

**Description** : indique si un segment est droit : sa forme est exactement la corde [p0, p3]. Vrai quand les deux points de contrôle sont sur la corde, entre ses extrémités (une poignée nulle en est le cas le plus courant). Un segment droit s'aplatit en deux points et s'exporte comme une ligne.

**Paramètres**

- `curve` : segment.
- `epsilon` : écart toléré (défaut `EPSILON`).

**Retour** : `true` si le segment est droit à `epsilon` près.

**Erreurs** : aucune.

**Exemple**

```ts
isBezierLinear({ p0: vec2(0, 0), p1: vec2(0, 0), p2: vec2(10, 0), p3: vec2(10, 0) }); // true
```

### `splitBezier`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `bezier`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/bezier/split-bezier/split-bezier.ts`      |
| Tests          | `src/bezier/split-bezier/split-bezier.test.ts` |

**Signature**

```ts
function splitBezier(curve: ICubicBezier, t: number): readonly [ICubicBezier, ICubicBezier];
```

**Description** : coupe un segment en deux au paramètre `t`, sans changer sa forme. Algorithme de de Casteljau : interpolations successives entre points de contrôle, numériquement stable (seulement des combinaisons convexes pour t dans [0, 1]).

**Paramètres**

- `curve` : segment à couper.
- `t` : paramètre de coupe dans [0, 1].

**Retour** : les deux segments `[avant, après]`, qui se rejoignent en B(t).

**Erreurs** : `ShapeError` `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].

**Exemple**

```ts
const [before, after] = splitBezier(curve, 0.25);
before.p3; // = after.p0 = bezierPoint(curve, 0.25)
```

### `bezierSlice`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `bezier`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/bezier/split-bezier/split-bezier.ts`      |
| Tests          | `src/bezier/split-bezier/split-bezier.test.ts` |

**Signature**

```ts
function bezierSlice(curve: ICubicBezier, t0: number, t1: number): ICubicBezier;
```

**Description** : portion d'un segment entre deux paramètres.

**Paramètres**

- `curve` : segment.
- `t0` : paramètre de début dans [0, 1].
- `t1` : paramètre de fin dans [t0, 1].

**Retour** : le segment qui parcourt la même courbe de B(t0) à B(t1).

**Erreurs** : `ShapeError` `INVALID_PARAMETER` si un paramètre n'est pas dans [0, 1] ou si `t0` est supérieur à `t1`.

**Exemple**

```ts
const middle = bezierSlice(curve, 0.25, 0.75);
```

## path

### `anchorIndex`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `path`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/path/anchor-index/anchor-index.ts`      |
| Tests          | `src/path/anchor-index/anchor-index.test.ts` |

**Signature**

```ts
function anchorIndex(path: IPath, anchorId: string): number;
```

**Description** : position d'une ancre dans un tracé, à partir de son identifiant (en temps constant après le premier appel sur ce tracé).

**Paramètres**

- `path` : tracé.
- `anchorId` : identifiant de l'ancre.

**Retour** : l'index de l'ancre dans `path.anchors`.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si aucune ancre ne porte cet identifiant.

**Exemple**

```ts
const index = anchorIndex(path, "a3");
path.anchors[index]; // l'ancre « a3 »
```

### `EAnchorKind`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `path`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/path/anchor-kind/anchor-kind.ts`      |
| Tests          | `src/path/anchor-kind/anchor-kind.test.ts` |

**Signature**

```ts
const EAnchorKind = {
  CORNER: "corner",
  SMOOTH: "smooth",
  SYMMETRIC: "symmetric",
  SHARP: "sharp",
} as const;
```

**Description** : type d'une ancre : contrainte appliquée à ses poignées pendant l'édition (`setHandle`, `setAnchorKind`).

**Valeurs**

- `CORNER` (`"corner"`) : poignées indépendantes : coin entre deux courbes.
- `SMOOTH` (`"smooth"`) : poignées alignées (tangente continue), longueurs libres.
- `SYMMETRIC` (`"symmetric"`) : poignées alignées et de même longueur.
- `SHARP` (`"sharp"`) : sans poignées : coin vif entre deux droites.

**Erreurs** : aucune.

**Exemple**

```ts
createAnchor(vec2(0, 0), {
  kind: EAnchorKind.SMOOTH,
  handleIn: vec2(-5, 0),
  handleOut: vec2(8, 0),
});
```

### `IArcOrigin`

| Champ          | Valeur                           |
| -------------- | -------------------------------- |
| Catégorie      | `path`                           |
| Point d'entrée | `@etiennea20/adr-shape`          |
| Statut         | stable                           |
| Depuis         | 0.1.0                            |
| Source         | `src/path/anchor/anchor.ts`      |
| Tests          | `src/path/anchor/anchor.test.ts` |

**Signature**

```ts
interface IArcOrigin {
  readonly center: IVec2;
  readonly radius: number;
  readonly startAngle: number;
  readonly sweepAngle: number;
}
```

**Description** : origine circulaire du segment qui part d'une ancre. Posée par `createCirclePath`, `createArcPath` et `createRectanglePath` (coins arrondis) : l'export s'en sert pour écrire de vrais arcs (DXF ARC / CIRCLE, SVG `A`) sans détection heuristique. Toute modification d'une des deux ancres du segment, ou d'une de leurs poignées, la supprime ; une transformation qui conserve les cercles (translation, rotation, échelle uniforme, symétrie) la transforme.

**Membres**

- `center` : centre du cercle (mm).
- `radius` : rayon (mm), strictement positif.
- `startAngle` : angle polaire du départ du segment (radians).
- `sweepAngle` : balayage signé du segment (radians) : positif dans le sens trigonométrique.

**Erreurs** : aucune.

**Exemple**

```ts
const quarter: IArcOrigin = {
  center: vec2(0, 0),
  radius: 10,
  startAngle: 0,
  sweepAngle: Math.PI / 2,
};
```

### `IAnchor`

| Champ          | Valeur                           |
| -------------- | -------------------------------- |
| Catégorie      | `path`                           |
| Point d'entrée | `@etiennea20/adr-shape`          |
| Statut         | stable                           |
| Depuis         | 0.1.0                            |
| Source         | `src/path/anchor/anchor.ts`      |
| Tests          | `src/path/anchor/anchor.test.ts` |

**Signature**

```ts
interface IAnchor {
  readonly id: string;
  readonly position: IVec2;
  readonly handleIn: IVec2;
  readonly handleOut: IVec2;
  readonly kind: EAnchorKind;
  readonly arc?: IArcOrigin;
  readonly locked?: boolean;
}
```

**Description** : ancre d'un tracé : point de passage et ses deux poignées de Bézier. Les poignées sont **relatives** à la position : déplacer l'ancre les emporte. Une poignée nulle donne un départ ou une arrivée en ligne droite.

**Membres**

- `id` : identifiant stable, unique dans son contour : les positions (`IPathLocation`) s'y réfèrent.
- `position` : position (mm).
- `handleIn` : poignée entrante, relative à `position`.
- `handleOut` : poignée sortante, relative à `position`.
- `kind` : contrainte des poignées pendant l'édition.
- `arc` : origine circulaire du segment qui part de cette ancre, s'il en a une.
- `locked` : verrou dans l'éditeur : l'ancre reste sélectionnable, mais n'est plus déplacée, supprimée ni convertie, et ses poignées ne changent plus (absent : déverrouillée).

**Erreurs** : aucune.

**Exemple**

```ts
const anchor: IAnchor = {
  id: "a1",
  position: vec2(10, 0),
  handleIn: vec2(0, -5),
  handleOut: vec2(0, 5),
  kind: EAnchorKind.SYMMETRIC,
};
```

### `arcOriginDeviation`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `path`                                                       |
| Point d'entrée | `@etiennea20/adr-shape`                                      |
| Statut         | stable                                                       |
| Depuis         | 0.1.0                                                        |
| Source         | `src/path/arc-origin-deviation/arc-origin-deviation.ts`      |
| Tests          | `src/path/arc-origin-deviation/arc-origin-deviation.test.ts` |

**Signature**

```ts
function arcOriginDeviation(segment: ICubicBezier, arc: IArcOrigin): number;
```

**Description** : écart entre un segment et l'arc qu'il est censé représenter : distance maximale des points du segment à l'arc, extrémités comprises (la cubique doit commencer et finir aux extrémités de l'arc). À utiliser pour vérifier qu'une origine d'arc (`IAnchor.arc`) décrit encore la géométrie : `validateContour` signale un écart supérieur à la tolérance.

**Paramètres**

- `segment` : segment cubique.
- `arc` : arc d'origine supposé.

**Retour** : l'écart maximal (mm), mesuré sur 33 points du segment.

**Erreurs** : aucune.

**Exemple**

```ts
const anchor = path.anchors[0];
if (anchor.arc) arcOriginDeviation(pathSegment(path, anchor.id), anchor.arc); // ≈ 1e-6
```

### `findPathOfAnchor`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `path`                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/path/find-path-of-anchor/find-path-of-anchor.ts`      |
| Tests          | `src/path/find-path-of-anchor/find-path-of-anchor.test.ts` |

**Signature**

```ts
function findPathOfAnchor(contour: IContour, anchorId: string): IPath | undefined;
```

**Description** : tracé d'un contour (extérieur ou trou) qui contient une ancre. À utiliser pour résoudre une position (`IPathLocation`) exprimée sur un contour entier, comme celles des points nommés et des plages de bord.

**Paramètres**

- `contour` : contour.
- `anchorId` : identifiant de l'ancre.

**Retour** : le tracé qui contient l'ancre, ou `undefined`.

**Erreurs** : aucune.

**Exemple**

```ts
const path = findPathOfAnchor(contour, range.start.anchorId);
```

### `IFlattenedPath`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `path`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/path/flatten-path/flatten-path.ts`      |
| Tests          | `src/path/flatten-path/flatten-path.test.ts` |

**Signature**

```ts
interface IFlattenedPath {
  readonly points: readonly IVec2[];
  readonly locations: readonly IPathLocation[];
  readonly closed: boolean;
}
```

**Description** : polyligne issue de l'aplatissement d'un tracé ; chaque point garde sa position sur le tracé, pour localiser un problème ou retrouver un paramètre.

**Membres**

- `points` : points de la polyligne. Pour un tracé fermé, le premier point n'est pas répété à la fin.
- `locations` : position sur le tracé de chaque point (même longueur que `points`).
- `closed` : fermé : un dernier côté relie le dernier point au premier.

**Erreurs** : aucune.

**Exemple**

```ts
const { points, locations } = flattenPath(path);
```

### `flattenPath`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `path`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/path/flatten-path/flatten-path.ts`      |
| Tests          | `src/path/flatten-path/flatten-path.test.ts` |

**Signature**

```ts
function flattenPath(path: IPath, options: IFlattenOptions = {}): IFlattenedPath;
```

**Description** : aplatit un tracé en polyligne, à une tolérance garantie (voir `flattenBezier`). Résultat mis en cache par segment : rappeler la fonction sur un tracé modifié ne recalcule que les segments dont une ancre a changé.

**Paramètres**

- `path` : tracé.
- `options` : tolérance d'aplatissement.

**Retour** : les points, leurs positions sur le tracé et l'indicateur de fermeture.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la tolérance n'est pas strictement positive.

**Exemple**

```ts
const { points } = flattenPath(path, { tolerance: 0.05 });
context.moveTo(points[0].x, points[0].y);
```

### `IPathLocation`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `path`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/path/path-location/path-location.ts`      |
| Tests          | `src/path/path-location/path-location.test.ts` |

**Signature**

```ts
interface IPathLocation {
  readonly anchorId: string;
  readonly t: number;
}
```

**Description** : position sur un tracé : sur le segment qui part de l'ancre `anchorId`, au paramètre `t`. Reste valable quand on ajoute ou retire des ancres ailleurs ; les opérations qui touchent le segment fournissent `remapLocation` pour la reporter. `t = 0` désigne l'ancre elle-même (seule position valable pour la dernière ancre d'un tracé ouvert).

**Membres**

- `anchorId` : identifiant de l'ancre de départ du segment.
- `t` : paramètre sur le segment, dans [0, 1].

**Erreurs** : aucune.

**Exemple**

```ts
const middle: IPathLocation = { anchorId: "a1", t: 0.5 };
samplePath(path, middle).point;
```

### `INamedPoint`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `path`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/path/path-location/path-location.ts`      |
| Tests          | `src/path/path-location/path-location.test.ts` |

**Signature**

```ts
interface INamedPoint {
  readonly name: string;
  readonly location: IPathLocation;
}
```

**Description** : repère nommé attaché à un tracé (point de jonction, début d'un bord…), utilisé pour assembler des pièces et poser des cotes.

**Membres**

- `name` : nom du repère, unique dans la pièce.
- `location` : position sur le tracé.

**Erreurs** : aucune.

**Exemple**

```ts
const junction: INamedPoint = { name: "junction", location: { anchorId: "a4", t: 0 } };
```

### `IEdgeRange`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `path`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/path/path-location/path-location.ts`      |
| Tests          | `src/path/path-location/path-location.test.ts` |

**Signature**

```ts
interface IEdgeRange {
  readonly name: string;
  readonly start: IPathLocation;
  readonly end: IPathLocation;
}
```

**Description** : portion nommée d'un tracé (un bord travaillé, une zone décorée…) entre deux positions, dans le sens de parcours. Sur un tracé fermé, la portion peut passer par la fermeture (`end` avant `start`). Les deux positions sont sur le même tracé.

**Membres**

- `name` : nom de la portion, unique dans la pièce.
- `start` : début, inclus.
- `end` : fin, incluse.

**Erreurs** : aucune.

**Exemple**

```ts
const edge: IEdgeRange = {
  name: "edge",
  start: { anchorId: "a2", t: 0 },
  end: { anchorId: "a5", t: 0.5 },
};
```

### `IPath`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `path`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/path/path-model/path-model.ts`      |
| Tests          | `src/path/path-model/path-model.test.ts` |

**Signature**

```ts
interface IPath {
  readonly anchors: readonly IAnchor[];
  readonly closed: boolean;
}
```

**Description** : tracé : suite d'ancres reliées par des segments de Bézier cubiques. Le segment `i` va de l'ancre `i` à l'ancre `i + 1` ; un tracé fermé a en plus un segment de la dernière ancre à la première. Une droite est un segment à poignées nulles.

**Membres**

- `anchors` : ancres, dans le sens de parcours.
- `closed` : fermé : un segment relie la dernière ancre à la première.

**Erreurs** : aucune.

**Exemple**

```ts
const triangle = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(0, 10)]);
triangle.closed; // true
```

### `IContour`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `path`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/path/path-model/path-model.ts`      |
| Tests          | `src/path/path-model/path-model.test.ts` |

**Signature**

```ts
interface IContour {
  readonly outer: IPath;
  readonly holes: readonly IPath[];
}
```

**Description** : contour de pièce : un tracé extérieur fermé et des trous (tracés intérieurs fermés : perçages, cavités, logements). Orientation normalisée : extérieur dans le sens trigonométrique, trous dans le sens horaire (voir `normalizeOrientation`). Les identifiants d'ancre sont uniques dans tout le contour.

**Membres**

- `outer` : tracé extérieur, fermé.
- `holes` : trous, tracés fermés strictement intérieurs à `outer`.

**Erreurs** : aucune.

**Exemple**

```ts
const plate = createContour(createRectanglePath(vec2(0, 0), 100, 50), [
  reversePath(createCirclePath(vec2(20, 25), 4)),
]);
```

### `segmentCount`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `path`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/path/path-segments/path-segments.ts`      |
| Tests          | `src/path/path-segments/path-segments.test.ts` |

**Signature**

```ts
function segmentCount(path: IPath): number;
```

**Description** : nombre de segments d'un tracé : `n − 1` pour un tracé ouvert de `n` ancres, `n` pour un tracé fermé (0 sans ancre).

**Paramètres**

- `path` : tracé.

**Retour** : le nombre de segments.

**Erreurs** : aucune.

**Exemple**

```ts
segmentCount(createPolylinePath([vec2(0, 0), vec2(1, 0), vec2(0, 1)])); // 3 (fermé)
```

### `pathSegments`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `path`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/path/path-segments/path-segments.ts`      |
| Tests          | `src/path/path-segments/path-segments.test.ts` |

**Signature**

```ts
function pathSegments(path: IPath): readonly ICubicBezier[];
```

**Description** : tous les segments d'un tracé, dans l'ordre, en coordonnées absolues. Le segment `i` part de l'ancre `i`. Le résultat est mis en cache pour ce tracé.

**Paramètres**

- `path` : tracé.

**Retour** : les segments cubiques.

**Erreurs** : aucune.

**Exemple**

```ts
const total = pathSegments(path).reduce((sum, segment) => sum + bezierLength(segment), 0);
```

### `pathSegment`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `path`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/path/path-segments/path-segments.ts`      |
| Tests          | `src/path/path-segments/path-segments.test.ts` |

**Signature**

```ts
function pathSegment(path: IPath, anchorId: string): ICubicBezier;
```

**Description** : segment qui part d'une ancre, en coordonnées absolues.

**Paramètres**

- `path` : tracé.
- `anchorId` : identifiant de l'ancre de départ.

**Retour** : le segment cubique.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_PATH` si c'est la dernière ancre d'un tracé ouvert (aucun segment n'en part).

**Exemple**

```ts
const segment = pathSegment(path, "a1");
bezierPoint(segment, 0.5);
```

### `IResolvedLocation`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `path`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/path/resolve-location/resolve-location.ts`      |
| Tests          | `src/path/resolve-location/resolve-location.test.ts` |

**Signature**

```ts
interface IResolvedLocation {
  readonly index: number;
  readonly t: number;
  readonly segment: ICubicBezier;
}
```

**Description** : position résolue sur un segment précis du tracé.

**Membres**

- `index` : index du segment dans `pathSegments(path)`.
- `t` : paramètre sur ce segment, dans [0, 1].
- `segment` : le segment, en coordonnées absolues.

**Erreurs** : aucune.

**Exemple**

```ts
const { segment, t } = resolveLocation(path, location);
bezierPoint(segment, t);
```

### `resolveLocation`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `path`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/path/resolve-location/resolve-location.ts`      |
| Tests          | `src/path/resolve-location/resolve-location.test.ts` |

**Signature**

```ts
function resolveLocation(path: IPath, location: IPathLocation): IResolvedLocation;
```

**Description** : résout une position en segment et paramètre. La dernière ancre d'un tracé ouvert (`t = 0`) devient la fin de l'avant-dernier segment.

**Paramètres**

- `path` : tracé.
- `location` : position sur le tracé.

**Retour** : le segment, son index et le paramètre.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_PARAMETER` si `t` n'est pas dans [0, 1], ou n'est pas 0 sur la dernière ancre d'un tracé ouvert ; `INVALID_PATH` si le tracé n'a aucun segment.

**Exemple**

```ts
resolveLocation(path, { anchorId: "a1", t: 0.25 }); // { index: 0, t: 0.25, segment }
```

### `samplePath`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `path`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/path/sample-path/sample-path.ts`      |
| Tests          | `src/path/sample-path/sample-path.test.ts` |

**Signature**

```ts
function samplePath(path: IPath, location: IPathLocation): ICurveSample;
```

**Description** : point, tangente, normale et courbure d'un tracé à une position.

**Paramètres**

- `path` : tracé.
- `location` : position sur le tracé.

**Retour** : l'échantillon (voir `bezierSample` pour les points singuliers).

**Erreurs** : `ShapeError` Voir `resolveLocation`.

**Exemple**

```ts
const { point, normal } = samplePath(path, { anchorId: "a2", t: 0.5 });
```

## create

### `ICreateAnchorOptions`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `create`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/create/create-anchor/create-anchor.ts`      |
| Tests          | `src/create/create-anchor/create-anchor.test.ts` |

**Signature**

```ts
interface ICreateAnchorOptions extends IIdOptions {
  readonly id?: string;
  readonly handleIn?: IVec2;
  readonly handleOut?: IVec2;
  readonly kind?: EAnchorKind;
  readonly arc?: IArcOrigin;
}
```

**Description** : options de `createAnchor`.

**Membres**

- `id` : identifiant imposé (sinon produit par `createId`).
- `handleIn` : poignée entrante, relative (défaut : nulle).
- `handleOut` : poignée sortante, relative (défaut : nulle).
- `kind` : type (défaut : `SHARP` sans poignée, `CORNER` sinon).
- `arc` : origine circulaire du segment sortant.

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateAnchorOptions = { handleOut: vec2(5, 0), kind: EAnchorKind.CORNER };
```

### `createAnchor`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `create`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/create/create-anchor/create-anchor.ts`      |
| Tests          | `src/create/create-anchor/create-anchor.test.ts` |

**Signature**

```ts
function createAnchor(position: IVec2, options: ICreateAnchorOptions = {}): IAnchor;
```

**Description** : crée une ancre. Le type n'est pas vérifié contre les poignées : il ne contraint que l'édition (`setHandle`, `setAnchorKind`).

**Paramètres**

- `position` : position (mm).
- `options` : identifiant, poignées, type, origine d'arc.

**Retour** : l'ancre.

**Erreurs** : aucune.

**Exemple**

```ts
createAnchor(vec2(0, 0)); // ancre SHARP à poignées nulles, identifiant UUID
createAnchor(vec2(10, 0), { id: "tip", handleIn: vec2(-4, 2) }); // ancre CORNER
```

### `ICreateArcPathOptions`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `create`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/create/create-arc-path/create-arc-path.ts`      |
| Tests          | `src/create/create-arc-path/create-arc-path.test.ts` |

**Signature**

```ts
interface ICreateArcPathOptions extends IIdOptions {
  readonly tolerance?: number;
}
```

**Description** : options des fonctions qui créent des arcs et des cercles.

**Membres**

- `tolerance` : écart radial maximal entre les cubiques et l'arc exact, en mm (défaut `DEFAULT_ARC_TOLERANCE`). Fixe le nombre de segments : au moins un par quart de tour.

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateArcPathOptions = { tolerance: 0.001 };
```

### `createArcPath`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `create`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/create/create-arc-path/create-arc-path.ts`      |
| Tests          | `src/create/create-arc-path/create-arc-path.test.ts` |

**Signature**

```ts
function createArcPath(arc: IArcOrigin, options: ICreateArcPathOptions = {}): IPath;
```

**Description** : crée un arc de cercle ouvert, dont chaque segment porte son origine d'arc (exportable en vrai arc).

**Paramètres**

- `arc` : centre, rayon, angle de départ et balayage signé (positif : sens trigonométrique).
- `options` : tolérance et générateur d'identifiants.

**Retour** : le tracé ouvert, du départ à la fin du balayage.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le rayon ou la tolérance n'est pas strictement positif, si le balayage est nul ou si une valeur n'est pas finie.

**Exemple**

```ts
// Demi-cercle de rayon 20 mm, de 0 à π :
createArcPath({ center: vec2(0, 0), radius: 20, startAngle: 0, sweepAngle: Math.PI });
```

### `createCirclePath`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `create`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/create/create-arc-path/create-arc-path.ts`      |
| Tests          | `src/create/create-arc-path/create-arc-path.test.ts` |

**Signature**

```ts
function createCirclePath(
  center: IVec2,
  radius: number,
  options: ICreateArcPathOptions = {},
): IPath;
```

**Description** : crée un cercle fermé, parcouru dans le sens trigonométrique depuis l'angle 0, dont chaque segment porte son origine d'arc (exportable en vrai cercle).

**Paramètres**

- `center` : centre (mm).
- `radius` : rayon (mm).
- `options` : tolérance et générateur d'identifiants.

**Retour** : le tracé fermé (au moins 4 ancres `SYMMETRIC`).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le rayon ou la tolérance n'est pas strictement positif, ou si une valeur n'est pas finie.

**Exemple**

```ts
const hole = createCirclePath(vec2(20, 25), 4); // perçage de 8 mm
```

### `createPath`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `create`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/create/create-path/create-path.ts`      |
| Tests          | `src/create/create-path/create-path.test.ts` |

**Signature**

```ts
function createPath(anchors: readonly IAnchor[], closed: boolean): IPath;
```

**Description** : crée un tracé à partir d'ancres.

**Paramètres**

- `anchors` : ancres, dans le sens de parcours.
- `closed` : fermé : un segment relie la dernière ancre à la première.

**Retour** : le tracé.

**Erreurs** : `ShapeError` `DUPLICATE_ID` si deux ancres ont le même identifiant.

**Exemple**

```ts
const path = createPath([createAnchor(vec2(0, 0)), createAnchor(vec2(10, 0))], false);
```

### `createContour`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `create`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/create/create-path/create-path.ts`      |
| Tests          | `src/create/create-path/create-path.test.ts` |

**Signature**

```ts
function createContour(outer: IPath, holes: readonly IPath[] = []): IContour;
```

**Description** : crée un contour : un tracé extérieur et ses trous. L'orientation n'est pas corrigée ici (voir `normalizeOrientation`) et la géométrie n'est pas validée (voir `validateContour`).

**Paramètres**

- `outer` : tracé extérieur, fermé.
- `holes` : trous, fermés (défaut : aucun).

**Retour** : le contour.

**Erreurs** : `ShapeError` `INVALID_PATH` si un tracé est ouvert ; `DUPLICATE_ID` si un identifiant d'ancre apparaît deux fois dans le contour.

**Exemple**

```ts
const ring = createContour(createCirclePath(vec2(0, 0), 20), [
  reversePath(createCirclePath(vec2(0, 0), 10)),
]);
```

### `ICreatePolylinePathOptions`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `create`                                                       |
| Point d'entrée | `@etiennea20/adr-shape`                                        |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/create/create-polyline-path/create-polyline-path.ts`      |
| Tests          | `src/create/create-polyline-path/create-polyline-path.test.ts` |

**Signature**

```ts
interface ICreatePolylinePathOptions extends IIdOptions {
  readonly closed?: boolean;
}
```

**Description** : options de `createPolylinePath`.

**Membres**

- `closed` : fermé (défaut : `true`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreatePolylinePathOptions = { closed: false };
```

### `createPolylinePath`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `create`                                                       |
| Point d'entrée | `@etiennea20/adr-shape`                                        |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/create/create-polyline-path/create-polyline-path.ts`      |
| Tests          | `src/create/create-polyline-path/create-polyline-path.test.ts` |

**Signature**

```ts
function createPolylinePath(
  points: readonly IVec2[],
  options: ICreatePolylinePathOptions = {},
): IPath;
```

**Description** : crée un tracé fait de droites (polygone ou ligne brisée) : une ancre `SHARP` par point.

**Paramètres**

- `points` : sommets, dans le sens de parcours.
- `options` : fermeture et générateur d'identifiants.

**Retour** : le tracé.

**Erreurs** : `ShapeError` `DUPLICATE_ID` si le générateur produit deux fois le même identifiant.

**Exemple**

```ts
const triangle = createPolylinePath([vec2(0, 0), vec2(30, 0), vec2(0, 20)]);
const polyline = createPolylinePath([vec2(0, 0), vec2(5, 5)], { closed: false });
```

### `ICreateRectanglePathOptions`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `create`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/create/create-rectangle-path/create-rectangle-path.ts`      |
| Tests          | `src/create/create-rectangle-path/create-rectangle-path.test.ts` |

**Signature**

```ts
interface ICreateRectanglePathOptions extends ICreateArcPathOptions {
  readonly cornerRadius?: number;
}
```

**Description** : options de `createRectanglePath`.

**Membres**

- `cornerRadius` : rayon des coins arrondis, en mm (défaut 0 : coins vifs), au plus la moitié du petit côté.

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateRectanglePathOptions = { cornerRadius: 3 };
```

### `createRectanglePath`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `create`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/create/create-rectangle-path/create-rectangle-path.ts`      |
| Tests          | `src/create/create-rectangle-path/create-rectangle-path.test.ts` |

**Signature**

```ts
function createRectanglePath(
  origin: IVec2,
  width: number,
  height: number,
  options: ICreateRectanglePathOptions = {},
): IPath;
```

**Description** : crée un rectangle aligné sur les axes, parcouru dans le sens trigonométrique depuis le coin inférieur gauche. Les coins arrondis sont de vrais arcs (origine d'arc sur leurs segments).

**Paramètres**

- `origin` : coin inférieur gauche (mm, repère y vers le haut).
- `width` : largeur (mm).
- `height` : hauteur (mm).
- `options` : rayon des coins, tolérance des arcs et générateur d'identifiants.

**Retour** : le tracé fermé.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si une dimension n'est pas strictement positive, si l'origine n'est pas finie, ou si le rayon dépasse la moitié du petit côté.

**Exemple**

```ts
const plate = createRectanglePath(vec2(0, 0), 100, 50, { cornerRadius: 5 });
```

### `IIdOptions`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `create`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/create/id-options/id-options.ts`      |
| Tests          | `src/create/id-options/id-options.test.ts` |

**Signature**

```ts
interface IIdOptions {
  readonly createId?: () => string;
}
```

**Description** : option commune aux fonctions qui créent des ancres : la façon de produire leurs identifiants.

**Membres**

- `createId` : générateur d'identifiants uniques (défaut : `crypto.randomUUID()`). À fournir pour des identifiants courts ou déterministes (tests, documents reproductibles).

**Erreurs** : aucune.

**Exemple**

```ts
let next = 0;
createCirclePath(vec2(0, 0), 5, { createId: () => `a${String(next++)}` });
```

### `createRegularPolygonPath`

| Champ          | Valeur                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| Catégorie      | `create`                                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                                      |
| Statut         | stable                                                                       |
| Depuis         | 0.2.0                                                                        |
| Source         | `src/create/create-regular-polygon-path/create-regular-polygon-path.ts`      |
| Tests          | `src/create/create-regular-polygon-path/create-regular-polygon-path.test.ts` |

**Signature**

```ts
function createRegularPolygonPath(
  center: IVec2,
  radius: number,
  sides: number,
  options: ICreateRegularPolygonPathOptions = {},
): IPath;
```

**Description** : crée un polygone régulier fermé (triangle, hexagone d'un écrou…), parcouru dans le sens trigonométrique.

**Paramètres**

- `center` : centre (mm).
- `radius` : rayon du cercle qui passe par les sommets (mm).
- `sides` : nombre de côtés, au moins 3.
- `options` : orientation et générateur d'identifiants.

**Retour** : le tracé fermé, une ancre par sommet.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le rayon n'est pas strictement positif, si le nombre de côtés n'est pas un entier d'au moins 3 ou si une valeur n'est pas finie.

**Exemple**

```ts
const nut = createRegularPolygonPath(vec2(0, 0), 7.5, 6); // hexagone
```

### `ICreateRegularPolygonPathOptions`

| Champ          | Valeur                                                                       |
| -------------- | ---------------------------------------------------------------------------- |
| Catégorie      | `create`                                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                                      |
| Statut         | stable                                                                       |
| Depuis         | 0.2.0                                                                        |
| Source         | `src/create/create-regular-polygon-path/create-regular-polygon-path.ts`      |
| Tests          | `src/create/create-regular-polygon-path/create-regular-polygon-path.test.ts` |

**Signature**

```ts
interface ICreateRegularPolygonPathOptions extends IIdOptions {
  readonly rotation?: number;
}
```

**Description** : options de `createRegularPolygonPath`.

**Membres**

- `rotation` : direction du premier sommet vu du centre (radians, défaut π/2 : vers le haut).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateRegularPolygonPathOptions = { rotation: 0 }; // un sommet à droite
```

## measure

### `bezierBounds`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `measure`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/measure/bezier-bounds/bezier-bounds.ts`      |
| Tests          | `src/measure/bezier-bounds/bezier-bounds.test.ts` |

**Signature**

```ts
function bezierBounds(curve: ICubicBezier): IBounds;
```

**Description** : boîte englobante exacte d'un segment de Bézier cubique (extremums par les racines de la dérivée, sans échantillonnage). Plus serrée que la boîte des points de contrôle.

**Paramètres**

- `curve` : segment.

**Retour** : la boîte englobante (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const curve = { p0: vec2(0, 0), p1: vec2(0, 10), p2: vec2(10, 10), p3: vec2(10, 0) };
bezierBounds(curve); // { minX: 0, minY: 0, maxX: 10, maxY: 7.5 }
```

### `pathBounds`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `measure`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/measure/bezier-bounds/bezier-bounds.ts`      |
| Tests          | `src/measure/bezier-bounds/bezier-bounds.test.ts` |

**Signature**

```ts
function pathBounds(path: IPath): IBounds;
```

**Description** : boîte englobante exacte d'un tracé (segment de fermeture compris).

**Paramètres**

- `path` : tracé, avec au moins une ancre.

**Retour** : la boîte englobante (mm) ; réduite à un point pour une seule ancre.

**Erreurs** : `ShapeError` `INVALID_PATH` si le tracé n'a aucune ancre.

**Exemple**

```ts
const { minX, minY, maxX, maxY } = pathBounds(path);
```

### `bezierLength`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `measure`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/measure/bezier-length/bezier-length.ts`      |
| Tests          | `src/measure/bezier-length/bezier-length.test.ts` |

**Signature**

```ts
function bezierLength(curve: ICubicBezier, options: IPrecisionOptions = {}): number;
```

**Description** : longueur d'arc d'un segment de Bézier cubique, à `precision` près. Méthode : la longueur est encadrée par la corde et la longueur du polygone de contrôle (Gravesen, « Adaptive subdivision and the length and energy of Bézier curves », 1997). Quand l'encadrement est plus étroit que deux fois la précision (segment presque droit), son milieu suffit ; sinon, la vitesse est intégrée par Gauss-Legendre à 8 points avec subdivision adaptative, qui converge aussi près des rebroussements (vitesse nulle).

**Paramètres**

- `curve` : segment.
- `options` : précision visée.

**Retour** : la longueur (mm).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la précision n'est pas strictement positive.

**Exemple**

```ts
bezierLength({ p0: vec2(0, 0), p1: vec2(1, 0), p2: vec2(2, 0), p3: vec2(3, 0) }); // 3
```

### `IBounds`

| Champ          | Valeur                              |
| -------------- | ----------------------------------- |
| Catégorie      | `measure`                           |
| Point d'entrée | `@etiennea20/adr-shape`             |
| Statut         | stable                              |
| Depuis         | 0.1.0                               |
| Source         | `src/measure/bounds/bounds.ts`      |
| Tests          | `src/measure/bounds/bounds.test.ts` |

**Signature**

```ts
interface IBounds {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}
```

**Description** : boîte englobante alignée sur les axes (mm).

**Membres**

- `minX` : abscisse minimale.
- `minY` : ordonnée minimale.
- `maxX` : abscisse maximale.
- `maxY` : ordonnée maximale.

**Erreurs** : aucune.

**Exemple**

```ts
const { minX, maxX } = pathBounds(path);
const width = maxX - minX;
```

### `IExtent`

| Champ          | Valeur                              |
| -------------- | ----------------------------------- |
| Catégorie      | `measure`                           |
| Point d'entrée | `@etiennea20/adr-shape`             |
| Statut         | stable                              |
| Depuis         | 0.1.0                               |
| Source         | `src/measure/bounds/bounds.ts`      |
| Tests          | `src/measure/bounds/bounds.test.ts` |

**Signature**

```ts
interface IExtent {
  readonly min: number;
  readonly max: number;
  readonly size: number;
}
```

**Description** : étendue d'un tracé le long d'une direction : projections minimale et maximale de ses points sur cette direction, et leur écart.

**Membres**

- `min` : projection minimale (mm, depuis l'origine du repère).
- `max` : projection maximale (mm).
- `size` : largeur dans cette direction : `max - min` (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const { size } = measureExtent(path, vec2(1, 1));
```

### `IClosestPoint`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `measure`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/measure/closest-point/closest-point.ts`      |
| Tests          | `src/measure/closest-point/closest-point.test.ts` |

**Signature**

```ts
interface IClosestPoint {
  readonly location: IPathLocation;
  readonly point: IVec2;
  readonly distance: number;
}
```

**Description** : point d'un tracé le plus proche d'un point donné.

**Membres**

- `location` : position sur le tracé (`t = 1` est rapporté à l'ancre suivante, `t = 0`).
- `point` : point du tracé (mm).
- `distance` : distance au point donné (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const { location, distance } = closestPoint(path, pointer);
```

### `closestPoint`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `measure`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/measure/closest-point/closest-point.ts`      |
| Tests          | `src/measure/closest-point/closest-point.test.ts` |

**Signature**

```ts
function closestPoint(path: IPath, point: IVec2, options: IPrecisionOptions = {}): IClosestPoint;
```

**Description** : point d'un tracé le plus proche d'un point donné, à `precision` près (accrochage d'un pointeur, insertion d'ancre au clic, distance d'un point à un bord). Méthode : estimation sur l'aplatissement mis en cache (`flattenPath`, tolérance `DEFAULT_FLATTEN_TOLERANCE`), puis minimisation par section dorée sur l'intervalle de paramètre de chaque côté de la polyligne qui peut contenir le minimum (distance au plus deux tolérances de la meilleure) : un minimum proche d'un autre, ailleurs sur le tracé, n'est pas manqué.

**Paramètres**

- `path` : tracé, avec au moins une ancre.
- `point` : point cherché.
- `options` : précision visée.

**Retour** : la position, le point du tracé et la distance.

**Erreurs** : `ShapeError` `INVALID_PATH` si le tracé n'a aucune ancre ; `INVALID_ARGUMENT` si la précision n'est pas strictement positive.

**Exemple**

```ts
const hit = closestPoint(path, pointer);
if (hit.distance < 2) insertAnchor(path, hit.location);
```

### `contourCentroid`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `measure`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/measure/contour-centroid/contour-centroid.ts`      |
| Tests          | `src/measure/contour-centroid/contour-centroid.test.ts` |

**Signature**

```ts
function contourCentroid(contour: IContour): IVec2;
```

**Description** : centroïde exact de la surface de matière d'un contour (trous déduits, quel que soit leur sens de parcours) : centre de gravité d'une pièce d'épaisseur et de densité uniformes. Calcul exact par les moments de Green de chaque tracé, relatifs à la première ancre de l'extérieur pour la stabilité numérique.

**Paramètres**

- `contour` : contour.

**Retour** : le centroïde (mm).

**Erreurs** : `ShapeError` `INVALID_PATH` si un tracé est ouvert ou si l'aire de matière est nulle (à `EPSILON` près).

**Exemple**

```ts
contourCentroid(createContour(createRectanglePath(vec2(0, 0), 4, 2))); // { x: 2, y: 1 }
```

### `cornerAngle`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `measure`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                         |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/measure/corner-angle/corner-angle.ts`      |
| Tests          | `src/measure/corner-angle/corner-angle.test.ts` |

**Signature**

```ts
function cornerAngle(path: IPath, anchorId: string): number;
```

**Description** : angle de déviation à une ancre, entre la tangente qui arrive et celle qui repart : 0 pour une ancre lisse (continuité de tangente), π pour un demi-tour. Sert à repérer les angles vifs (rayon d'outil, contrôle de fabrication). Calculé par `atan2(|t1 × t2|, t1 · t2)`, précis aussi près de 0 et de π (contrairement à `acos`). Une poignée nulle prend la direction limite de la courbe (voir `bezierSample`).

**Paramètres**

- `path` : tracé.
- `anchorId` : identifiant d'une ancre intérieure (ou de toute ancre d'un tracé fermé).

**Retour** : l'angle (radians), dans [0, π].

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_ARGUMENT` si c'est une extrémité d'un tracé ouvert.

**Exemple**

```ts
cornerAngle(createRectanglePath(vec2(0, 0), 10, 10), id); // π / 2
```

### `curvatureAt`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `measure`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                         |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/measure/curvature-at/curvature-at.ts`      |
| Tests          | `src/measure/curvature-at/curvature-at.test.ts` |

**Signature**

```ts
function curvatureAt(path: IPath, location: IPathLocation): number;
```

**Description** : courbure signée d'un tracé en une position : positive quand le tracé tourne à gauche (sens trigonométrique), négative à droite, nulle sur un segment droit. Le rayon de courbure vaut `1 / |courbure|` (rayon d'outil minimal, cote de rayon). Sur une ancre (`t = 0`), c'est la courbure du segment qui en part. Aux points singuliers (poignée nulle), la courbure vaut 0 (voir `bezierSample`).

**Paramètres**

- `path` : tracé.
- `location` : position sur le tracé.

**Retour** : la courbure (1/mm).

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND`, `INVALID_PARAMETER` ou `INVALID_PATH` : voir `resolveLocation`.

**Exemple**

```ts
const circle = createCirclePath(vec2(0, 0), 10);
1 / curvatureAt(circle, { anchorId: circle.anchors[0].id, t: 0.5 }); // ≈ 10
```

### `lengthBetween`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `measure`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/measure/length-between/length-between.ts`      |
| Tests          | `src/measure/length-between/length-between.test.ts` |

**Signature**

```ts
function lengthBetween(
  path: IPath,
  from: IPathLocation,
  to: IPathLocation,
  options: IPrecisionOptions = {},
): number;
```

**Description** : longueur parcourue sur un tracé de `from` à `to`, dans le sens du tracé, à `precision` près. Sur un tracé fermé, si `to` précède `from`, le parcours passe par la fermeture.

**Paramètres**

- `path` : tracé.
- `from` : position de départ.
- `to` : position d'arrivée.
- `options` : précision visée.

**Retour** : la longueur (mm) ; 0 si les deux positions sont confondues.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si `to` précède `from` sur un tracé ouvert, ou si la précision n'est pas strictement positive ; voir aussi `resolveLocation`.

**Exemple**

```ts
lengthBetween(path, { anchorId: "a0", t: 0 }, { anchorId: "a2", t: 0.5 });
```

### `edgeRangeLength`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `measure`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/measure/length-between/length-between.ts`      |
| Tests          | `src/measure/length-between/length-between.test.ts` |

**Signature**

```ts
function edgeRangeLength(
  contour: IContour,
  range: IEdgeRange,
  options: IPrecisionOptions = {},
): number;
```

**Description** : longueur d'une plage de bord nommée d'un contour (voir `IEdgeRange`), à `precision` près.

**Paramètres**

- `contour` : contour qui porte la plage.
- `range` : plage : ses deux extrémités sont sur le même tracé du contour.
- `options` : précision visée.

**Retour** : la longueur (mm).

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si une extrémité désigne une ancre absente du contour ; `INVALID_ARGUMENT` si les extrémités sont sur deux tracés différents ; voir aussi `lengthBetween`.

**Exemple**

```ts
const range = { name: "tranchant", start: { anchorId: "a1", t: 0 }, end: { anchorId: "a4", t: 0 } };
edgeRangeLength(contour, range);
```

### `measureExtent`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `measure`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/measure/measure-extent/measure-extent.ts`      |
| Tests          | `src/measure/measure-extent/measure-extent.test.ts` |

**Signature**

```ts
function measureExtent(path: IPath, direction: IVec2): IExtent;
```

**Description** : étendue exacte d'un tracé le long d'une direction : largeur ou hauteur dans un repère tourné (largeur d'une pièce posée en biais, encombrement dans une direction de découpe). La projection d'une cubique sur une direction est une cubique à une dimension dont les valeurs de contrôle sont les projections des points de contrôle : ses extremums sont calculés exactement.

**Paramètres**

- `path` : tracé, avec au moins une ancre.
- `direction` : direction de mesure, non nulle (normalisée par la fonction).

**Retour** : les projections minimale et maximale et leur écart (mm).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la direction est nulle ; `INVALID_PATH` si le tracé n'a aucune ancre.

**Exemple**

```ts
const { size } = measureExtent(path, vec2(Math.cos(angle), Math.sin(angle)));
```

### `EOrientation`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `measure`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                       |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/measure/orientation/orientation.ts`      |
| Tests          | `src/measure/orientation/orientation.test.ts` |

**Signature**

```ts
const EOrientation = {
  COUNTERCLOCKWISE: "counterclockwise",
  CLOCKWISE: "clockwise",
  DEGENERATE: "degenerate",
} as const;
```

**Description** : sens de parcours d'un tracé fermé, déduit du signe de son aire.

**Valeurs**

- `COUNTERCLOCKWISE` (`"counterclockwise"`) : sens trigonométrique (aire signée positive, repère y vers le haut).
- `CLOCKWISE` (`"clockwise"`) : sens horaire (aire signée négative).
- `DEGENERATE` (`"degenerate"`) : aire nulle à `EPSILON` près : sens indéterminé.

**Erreurs** : aucune.

**Exemple**

```ts
if (pathOrientation(hole) === EOrientation.COUNTERCLOCKWISE) hole = reversePath(hole);
```

### `pathLength`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `measure`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                       |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/measure/path-length/path-length.ts`      |
| Tests          | `src/measure/path-length/path-length.test.ts` |

**Signature**

```ts
function pathLength(path: IPath, options: IPrecisionOptions = {}): number;
```

**Description** : longueur d'un tracé (segment de fermeture compris pour un tracé fermé), à `precision` près. La précision est répartie entre les segments : l'erreur totale reste sous `precision`.

**Paramètres**

- `path` : tracé.
- `options` : précision visée.

**Retour** : la longueur (mm) ; 0 pour un tracé sans segment.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la précision n'est pas strictement positive.

**Exemple**

```ts
pathLength(createRectanglePath(vec2(0, 0), 30, 20)); // 100
```

### `pathOrientation`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `measure`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/measure/path-orientation/path-orientation.ts`      |
| Tests          | `src/measure/path-orientation/path-orientation.test.ts` |

**Signature**

```ts
function pathOrientation(path: IPath): EOrientation;
```

**Description** : sens de parcours d'un tracé fermé, d'après le signe de son aire signée exacte.

**Paramètres**

- `path` : tracé fermé.

**Retour** : `COUNTERCLOCKWISE`, `CLOCKWISE`, ou `DEGENERATE` si l'aire est nulle à `EPSILON` près (tracé plat ou en huit symétrique).

**Erreurs** : `ShapeError` `INVALID_PATH` si le tracé est ouvert.

**Exemple**

```ts
pathOrientation(createRectanglePath(vec2(0, 0), 10, 10)); // EOrientation.COUNTERCLOCKWISE
```

### `IPrecisionOptions`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `measure`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/measure/precision-options/precision-options.ts`      |
| Tests          | `src/measure/precision-options/precision-options.test.ts` |

**Signature**

```ts
interface IPrecisionOptions {
  readonly precision?: number;
}
```

**Description** : options des mesures approchées (longueur, point le plus proche).

**Membres**

- `precision` : erreur absolue maximale visée (mm, défaut `DEFAULT_PRECISION`), strictement positive.

**Erreurs** : aucune.

**Exemple**

```ts
pathLength(path, { precision: 1e-6 });
```

### `signedArea`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `measure`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                       |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/measure/signed-area/signed-area.ts`      |
| Tests          | `src/measure/signed-area/signed-area.test.ts` |

**Signature**

```ts
function signedArea(path: IPath): number;
```

**Description** : aire signée **exacte** de la surface bordée par un tracé fermé : positive dans le sens trigonométrique, négative dans le sens horaire (formule de Green intégrée exactement sur chaque cubique, sans aplatissement).

**Paramètres**

- `path` : tracé fermé.

**Retour** : l'aire signée (mm²) ; 0 pour un tracé sans segment.

**Erreurs** : `ShapeError` `INVALID_PATH` si le tracé est ouvert.

**Exemple**

```ts
signedArea(createRectanglePath(vec2(0, 0), 30, 20)); // 600
```

### `contourArea`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `measure`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                       |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/measure/signed-area/signed-area.ts`      |
| Tests          | `src/measure/signed-area/signed-area.test.ts` |

**Signature**

```ts
function contourArea(contour: IContour): number;
```

**Description** : aire de matière d'un contour : aire de l'extérieur moins celle des trous, quel que soit leur sens de parcours.

**Paramètres**

- `contour` : contour.

**Retour** : l'aire (mm²).

**Erreurs** : `ShapeError` `INVALID_PATH` si un tracé du contour est ouvert.

**Exemple**

```ts
contourArea(createContour(plate, [hole])); // aire de la plaque percée
```

## validate

### `EIssueSeverity`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `validate`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/validate/issue-severity/issue-severity.ts`      |
| Tests          | `src/validate/issue-severity/issue-severity.test.ts` |

**Signature**

```ts
const EIssueSeverity = {
  ERROR: "error",
  WARNING: "warning",
} as const;
```

**Description** : gravité d'un problème de validation : une erreur rend le contour inutilisable (export, volume) ; un avertissement est toléré et souvent corrigible automatiquement.

**Valeurs**

- `ERROR` (`"error"`) : problème bloquant.
- `WARNING` (`"warning"`) : problème toléré (orientation, segment court, origine d'arc incohérente).

**Erreurs** : aucune.

**Exemple**

```ts
const blocking = issues.some((issue) => issue.severity === EIssueSeverity.ERROR);
```

### `validateContour`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `validate`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/validate/validate-contour/validate-contour.ts`      |
| Tests          | `src/validate/validate-contour/validate-contour.test.ts` |

**Signature**

```ts
function validateContour(
  contour: IContour,
  options: IValidateContourOptions = {},
): readonly IValidationIssue[];
```

**Description** : valide un contour et renvoie la liste de ses problèmes localisés, affichables dans l'éditeur. Un contour invalide ne lève pas d'erreur : liste vide = contour valide. Contrôles, dans l'ordre : structure (tracé ouvert, trop peu d'ancres, coordonnée non finie, identifiant en double), points nommés et plages de bord, segments (trop courts, origine d'arc incohérente), puis géométrie (aire nulle, sens de parcours, intersections, trous hors de l'extérieur ou imbriqués). Deux tracés (ou un tracé avec lui-même) donnent au plus 100 intersections. Les contrôles géométriques sont sautés si la structure les rend impossibles (coordonnée non finie, tracé ouvert, trop peu d'ancres).

**Paramètres**

- `contour` : contour à valider.
- `options` : tolérance d'aplatissement, longueur minimale de segment, points nommés et plages de bord à vérifier.

**Retour** : les problèmes, erreurs et avertissements mêlés (voir `EIssueSeverity`).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la tolérance n'est pas strictement positive (erreur de programmation, pas de géométrie).

**Exemple**

```ts
const issues = validateContour(contour, { edgeRanges: part.edgeRanges });
const valid = issues.every((issue) => issue.severity !== EIssueSeverity.ERROR);
```

### `EValidationIssueCode`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `validate`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/validate/validation-issue-code/validation-issue-code.ts`      |
| Tests          | `src/validate/validation-issue-code/validation-issue-code.test.ts` |

**Signature**

```ts
const EValidationIssueCode = {
  NON_FINITE_COORDINATE: "non-finite-coordinate",
  DUPLICATE_ANCHOR_ID: "duplicate-anchor-id",
  OPEN_PATH: "open-path",
  TOO_FEW_ANCHORS: "too-few-anchors",
  ZERO_AREA: "zero-area",
  SELF_INTERSECTION: "self-intersection",
  PATHS_INTERSECT: "paths-intersect",
  HOLE_OUTSIDE: "hole-outside",
  NESTED_HOLE: "nested-hole",
  WRONG_ORIENTATION: "wrong-orientation",
  SHORT_SEGMENT: "short-segment",
  ARC_ORIGIN_MISMATCH: "arc-origin-mismatch",
  UNKNOWN_LOCATION: "unknown-location",
  UNKNOWN_NAMED_POINT: "unknown-named-point",
  INVALID_PLACEMENT: "invalid-placement",
  UNKNOWN_DIMENSION_TARGET: "unknown-dimension-target",
  UNKNOWN_EDGE_RANGE: "unknown-edge-range",
  INVALID_VOLUME: "invalid-volume",
  PROFILE_TOO_DEEP: "profile-too-deep",
  LOFT_OUTSIDE_CONTOUR: "loft-outside-contour",
  UNKNOWN_MATERIAL: "unknown-material",
  INVALID_PATTERN: "invalid-pattern",
} as const;
```

**Description** : codes stables des problèmes détectés par `validateContour`, pour traduire, trier ou corriger un problème dans l'application.

**Valeurs**

- `NON_FINITE_COORDINATE` (`"non-finite-coordinate"`) : coordonnée d'ancre ou de poignée `NaN` ou infinie.
- `DUPLICATE_ANCHOR_ID` (`"duplicate-anchor-id"`) : identifiant d'ancre porté par plusieurs ancres du contour.
- `OPEN_PATH` (`"open-path"`) : tracé du contour non fermé.
- `TOO_FEW_ANCHORS` (`"too-few-anchors"`) : moins de 2 ancres, ou moins de 3 pour un polygone sans poignée.
- `ZERO_AREA` (`"zero-area"`) : surface d'aire nulle.
- `SELF_INTERSECTION` (`"self-intersection"`) : tracé qui se coupe ou se touche lui-même.
- `PATHS_INTERSECT` (`"paths-intersect"`) : deux tracés du contour qui se coupent (extérieur / trou ou trou / trou).
- `HOLE_OUTSIDE` (`"hole-outside"`) : trou hors de l'extérieur.
- `NESTED_HOLE` (`"nested-hole"`) : trou à l'intérieur d'un autre trou.
- `WRONG_ORIENTATION` (`"wrong-orientation"`) : extérieur parcouru dans le sens horaire, ou trou dans le sens trigonométrique.
- `SHORT_SEGMENT` (`"short-segment"`) : segment plus court que la longueur minimale.
- `ARC_ORIGIN_MISMATCH` (`"arc-origin-mismatch"`) : origine d'arc (`IArcOrigin`) incohérente avec la géométrie du segment.
- `UNKNOWN_LOCATION` (`"unknown-location"`) : point nommé ou plage de bord sur une ancre absente du contour.
- `UNKNOWN_NAMED_POINT` (`"unknown-named-point"`) : placement ancré vers un point nommé absent (de la pièce ou de sa cible).
- `INVALID_PLACEMENT` (`"invalid-placement"`) : placement ancré impossible : pièce cible absente, ancrage sur soi-même ou cycle.
- `UNKNOWN_DIMENSION_TARGET` (`"unknown-dimension-target"`) : cote vers une pièce, une ancre, un point nommé ou une plage de bord absents.
- `UNKNOWN_EDGE_RANGE` (`"unknown-edge-range"`) : traitement de bord qui vise une plage de bord absente de la pièce.
- `INVALID_VOLUME` (`"invalid-volume"`) : volume impossible : largeur ou rayon invalide, courbe non monotone, section ouverte…
- `PROFILE_TOO_DEEP` (`"profile-too-deep"`) : profil qui retirerait plus que l'épaisseur disponible : le maillage le borne.
- `LOFT_OUTSIDE_CONTOUR` (`"loft-outside-contour"`) : loft dont l'axe sort du contour, ou dont une perpendiculaire coupe le contour plus de deux fois.
- `UNKNOWN_MATERIAL` (`"unknown-material"`) : apparence qui désigne un matériau absent de `IShapeDocument.materials`.
- `INVALID_PATTERN` (`"invalid-pattern"`) : motif de surface impossible : sur une pièce sans plaque (plane ou loft).

**Erreurs** : aucune.

**Exemple**

```ts
const crossings = issues.filter((issue) => issue.code === EValidationIssueCode.SELF_INTERSECTION);
```

### `IValidationIssue`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `validate`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/validate/validation-issue/validation-issue.ts`      |
| Tests          | `src/validate/validation-issue/validation-issue.test.ts` |

**Signature**

```ts
interface IValidationIssue {
  readonly code: EValidationIssueCode;
  readonly severity: EIssueSeverity;
  readonly message: string;
  readonly location?: IPathLocation;
  readonly point?: IVec2;
}
```

**Description** : problème localisé détecté par `validateContour`, affichable dans l'éditeur.

**Membres**

- `code` : code stable du problème.
- `severity` : gravité.
- `message` : message en français, prêt à afficher.
- `location` : position du problème sur un tracé, quand elle existe.
- `point` : point du problème (intersection…), en mm.

**Erreurs** : aucune.

**Exemple**

```ts
for (const issue of validateContour(contour)) console.warn(issue.message, issue.point);
```

### `IValidateContourOptions`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `validate`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/validate/validation-issue/validation-issue.ts`      |
| Tests          | `src/validate/validation-issue/validation-issue.test.ts` |

**Signature**

```ts
interface IValidateContourOptions extends IFlattenOptions {
  readonly minSegmentLength?: number;
  readonly namedPoints?: readonly INamedPoint[];
  readonly edgeRanges?: readonly IEdgeRange[];
}
```

**Description** : options de `validateContour`. `tolerance` (aplatissement, défaut `DEFAULT_FLATTEN_TOLERANCE`) borne l'erreur de détection des intersections : deux courbes plus proches que cette tolérance peuvent être signalées comme sécantes. C'est aussi l'écart admis entre une origine d'arc et son segment.

**Membres**

- `minSegmentLength` : longueur sous laquelle un segment est signalé (mm, défaut `DEFAULT_MIN_SEGMENT_LENGTH`).
- `namedPoints` : points nommés dont on vérifie que l'ancre existe.
- `edgeRanges` : plages de bord dont on vérifie les ancres (sur un même tracé).

**Erreurs** : aucune.

**Exemple**

```ts
validateContour(contour, { tolerance: 0.001, minSegmentLength: 0.1 });
```

## edit

### `EAxis`

| Champ          | Valeur                       |
| -------------- | ---------------------------- |
| Catégorie      | `edit`                       |
| Point d'entrée | `@etiennea20/adr-shape`      |
| Statut         | stable                       |
| Depuis         | 0.1.0                        |
| Source         | `src/edit/axis/axis.ts`      |
| Tests          | `src/edit/axis/axis.test.ts` |

**Signature**

```ts
const EAxis = {
  X: "x",
  Y: "y",
} as const;
```

**Description** : axe du repère, pour une dimension (largeur selon x, hauteur selon y).

**Valeurs**

- `X` (`"x"`) : axe des abscisses (largeur).
- `Y` (`"y"`) : axe des ordonnées (hauteur).

**Erreurs** : aucune.

**Exemple**

```ts
scaleToSize(contour, { axis: EAxis.X, size: 210 });
```

### `IEditResult`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `edit`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/edit/edit-result/edit-result.ts`      |
| Tests          | `src/edit/edit-result/edit-result.test.ts` |

**Signature**

```ts
interface IEditResult {
  readonly path: IPath;
  readonly remapLocation: (location: IPathLocation) => IPathLocation | undefined;
}
```

**Description** : résultat d'une opération qui change les ancres d'un tracé (insertion, retrait) : le nouveau tracé et de quoi y reporter les positions de l'ancien (points nommés, plages de bord, sélection).

**Membres**

- `path` : nouveau tracé.
- `remapLocation` : reporte une position de l'ancien tracé sur le nouveau : renvoie la position équivalente, ou `undefined` si elle a disparu (segment supprimé).

**Erreurs** : aucune.

**Exemple**

```ts
const { path: next, remapLocation } = insertAnchor(path, hit.location);
const ranges = part.edgeRanges.map((range) => ({
  ...range,
  start: remapLocation(range.start) ?? range.start,
}));
```

### `EHandleSide`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `edit`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/edit/handle-side/handle-side.ts`      |
| Tests          | `src/edit/handle-side/handle-side.test.ts` |

**Signature**

```ts
const EHandleSide = {
  IN: "in",
  OUT: "out",
} as const;
```

**Description** : poignée d'une ancre : entrante (vers l'ancre précédente) ou sortante (vers la suivante).

**Valeurs**

- `IN` (`"in"`) : poignée entrante (`handleIn`).
- `OUT` (`"out"`) : poignée sortante (`handleOut`).

**Erreurs** : aucune.

**Exemple**

```ts
setHandle(path, "a2", EHandleSide.OUT, vec2(5, 0));
```

### `insertAnchor`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `edit`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/edit/insert-anchor/insert-anchor.ts`      |
| Tests          | `src/edit/insert-anchor/insert-anchor.test.ts` |

**Signature**

```ts
function insertAnchor(
  path: IPath,
  location: IPathLocation,
  options: IIdOptions = {},
): IEditResult & {
  readonly anchorId: string;
};
```

**Description** : insère une ancre sur un segment sans changer la forme du tracé (découpe de de Casteljau) : la courbe et son paramétrage sont conservés exactement. La nouvelle ancre est `SMOOTH` (`CORNER` sur un segment droit). Les poignées des deux voisines sur ce segment sont raccourcies ; une voisine `SYMMETRIC` devient `SMOOTH`. Une origine d'arc du segment est découpée en deux arcs, un par moitié.

**Paramètres**

- `path` : tracé.
- `location` : position d'insertion, strictement à l'intérieur d'un segment.
- `options` : générateur de l'identifiant de la nouvelle ancre.

**Retour** : le nouveau tracé, l'identifiant de l'ancre insérée et le report des positions.

**Erreurs** : `ShapeError` `INVALID_PARAMETER` si la position est sur une ancre existante (`t` vaut 0 ou 1) ; voir aussi `resolveLocation`.

**Exemple**

```ts
const { path: next, anchorId } = insertAnchor(path, closestPoint(path, pointer).location);
```

### `mirrorComplete`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `edit`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/edit/mirror-complete/mirror-complete.ts`      |
| Tests          | `src/edit/mirror-complete/mirror-complete.test.ts` |

**Signature**

```ts
function mirrorComplete(halfPath: IPath, axis: ILine, options: IIdOptions = {}): IPath;
```

**Description** : complète un demi-tracé ouvert par son symétrique par rapport à un axe, pour dessiner une pièce symétrique en n'éditant qu'une moitié. Les extrémités du demi-tracé doivent être sur l'axe (à `DEFAULT_PRECISION` près) : elles deviennent les deux ancres de jonction, dont la poignée manquante est le symétrique de l'autre. Les ancres intérieures symétriques reçoivent de nouveaux identifiants ; les origines d'arc sont reportées sur la moitié symétrique.

**Paramètres**

- `halfPath` : demi-tracé ouvert, d'au moins 2 ancres.
- `axis` : axe de symétrie.
- `options` : générateur des identifiants des ancres symétriques.

**Retour** : le tracé fermé complet.

**Erreurs** : `ShapeError` `INVALID_PATH` si le demi-tracé est fermé, a moins de 2 ancres, ou si une extrémité n'est pas sur l'axe ; `INVALID_ARGUMENT` si la direction de l'axe est nulle.

**Exemple**

```ts
const full = mirrorComplete(half, { point: vec2(0, 0), direction: vec2(1, 0) });
```

### `moveAnchor`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `edit`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/edit/move-anchor/move-anchor.ts`      |
| Tests          | `src/edit/move-anchor/move-anchor.test.ts` |

**Signature**

```ts
function moveAnchor(path: IPath, anchorId: string, position: IVec2): IPath;
```

**Description** : déplace une ancre ; ses poignées, relatives, la suivent. Les deux segments qui la touchent perdent leur origine d'arc.

**Paramètres**

- `path` : tracé.
- `anchorId` : identifiant de l'ancre.
- `position` : nouvelle position (mm).

**Retour** : le nouveau tracé (les autres ancres sont partagées).

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.

**Exemple**

```ts
const next = moveAnchor(path, "a2", snapped);
```

### `removeAnchor`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `edit`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/edit/remove-anchor/remove-anchor.ts`      |
| Tests          | `src/edit/remove-anchor/remove-anchor.test.ts` |

**Signature**

```ts
function removeAnchor(path: IPath, anchorId: string, options: IPrecisionOptions = {}): IEditResult;
```

**Description** : retire une ancre d'un tracé. Une extrémité d'un tracé ouvert part avec son segment. Une autre ancre fusionne ses deux segments en une seule cubique : une droite si les deux étaient droits, sinon la cubique la plus proche au sens des moindres carrés, aux tangentes extrêmes conservées (Schneider, Graphics Gems, 1990). Les positions sur les segments fusionnés sont reportées par projection sur la nouvelle cubique.

**Paramètres**

- `path` : tracé d'au moins 3 ancres.
- `anchorId` : identifiant de l'ancre à retirer.
- `options` : précision du report des positions (voir `closestPoint`).

**Retour** : le nouveau tracé et le report des positions (`undefined` pour une position d'un segment disparu).

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_PATH` si le tracé n'a que 2 ancres ou moins.

**Exemple**

```ts
const { path: next, remapLocation } = removeAnchor(path, selectedId);
```

### `reversePath`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `edit`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/edit/reverse-path/reverse-path.ts`      |
| Tests          | `src/edit/reverse-path/reverse-path.test.ts` |

**Signature**

```ts
function reversePath(path: IPath): IPath;
```

**Description** : inverse le sens de parcours d'un tracé : ancres en ordre inverse, poignées entrante et sortante échangées. La forme est inchangée ; chaque origine d'arc est inversée et passe à l'ancre qui commence désormais son segment.

**Paramètres**

- `path` : tracé.

**Retour** : le tracé inversé.

**Erreurs** : aucune.

**Exemple**

```ts
const clockwise = reversePath(createCirclePath(vec2(0, 0), 10));
```

### `normalizeOrientation`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `edit`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/edit/reverse-path/reverse-path.ts`      |
| Tests          | `src/edit/reverse-path/reverse-path.test.ts` |

**Signature**

```ts
function normalizeOrientation(contour: IContour): IContour;
```

**Description** : oriente les tracés d'un contour selon la convention de la bibliothèque : extérieur dans le sens trigonométrique, trous dans le sens horaire. Les tracés d'aire nulle et ceux déjà bien orientés sont gardés tels quels.

**Paramètres**

- `contour` : contour.

**Retour** : le contour orienté.

**Erreurs** : `ShapeError` `INVALID_PATH` si un tracé est ouvert.

**Exemple**

```ts
const ready = normalizeOrientation(imported);
```

### `IScaleToSizeOptions`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `edit`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/edit/scale-to-size/scale-to-size.ts`      |
| Tests          | `src/edit/scale-to-size/scale-to-size.test.ts` |

**Signature**

```ts
interface IScaleToSizeOptions {
  readonly axis: EAxis;
  readonly size: number;
  readonly origin?: IVec2;
  readonly proportional?: boolean;
}
```

**Description** : options de `scaleToSize`.

**Membres**

- `axis` : dimension imposée : largeur (`X`) ou hauteur (`Y`) de l'extérieur.
- `size` : taille visée (mm), strictement positive.
- `origin` : point fixe (défaut : coin inférieur gauche de la boîte englobante de l'extérieur).
- `proportional` : garder les proportions (défaut `true`) ; sinon seule la dimension visée change.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IScaleToSizeOptions = { axis: EAxis.X, size: 210, proportional: true };
```

### `scaleToSize`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `edit`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/edit/scale-to-size/scale-to-size.ts`      |
| Tests          | `src/edit/scale-to-size/scale-to-size.test.ts` |

**Signature**

```ts
function scaleToSize(contour: IContour, options: IScaleToSizeOptions): IContour;
```

**Description** : met un contour à l'échelle pour qu'une de ses dimensions atteigne une taille donnée (« longueur totale = 210 mm »). La dimension est mesurée sur la boîte englobante exacte de l'extérieur. Une échelle non proportionnelle supprime les origines d'arc (voir `transformPath`).

**Paramètres**

- `contour` : contour.
- `options` : axe, taille, point fixe et proportionnalité.

**Retour** : le contour mis à l'échelle.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la taille n'est pas strictement positive ; `INVALID_PATH` si la dimension actuelle est nulle ou si l'extérieur n'a aucune ancre.

**Exemple**

```ts
const resized = scaleToSize(contour, { axis: EAxis.X, size: 210 });
```

### `setAnchorKind`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `edit`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/edit/set-anchor-kind/set-anchor-kind.ts`      |
| Tests          | `src/edit/set-anchor-kind/set-anchor-kind.test.ts` |

**Signature**

```ts
function setAnchorKind(path: IPath, anchorId: string, kind: EAnchorKind): IPath;
```

**Description** : change le type d'une ancre et ajuste ses poignées : `SMOOTH` les aligne sur la bissectrice (longueurs gardées), `SYMMETRIC` les aligne et leur donne leur longueur moyenne, `SHARP` les annule, `CORNER` les laisse telles quelles. Les segments dont une poignée change perdent leur origine d'arc.

**Paramètres**

- `path` : tracé.
- `anchorId` : identifiant de l'ancre.
- `kind` : nouveau type.

**Retour** : le nouveau tracé.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.

**Exemple**

```ts
const next = setAnchorKind(path, "a3", EAnchorKind.SMOOTH);
```

### `setHandle`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `edit`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/edit/set-handle/set-handle.ts`      |
| Tests          | `src/edit/set-handle/set-handle.test.ts` |

**Signature**

```ts
function setHandle(path: IPath, anchorId: string, side: EHandleSide, handle: IVec2): IPath;
```

**Description** : modifie une poignée en respectant le type de l'ancre : `SMOOTH` reporte la direction opposée sur l'autre poignée (longueur gardée), `SYMMETRIC` reporte direction et longueur, `CORNER` ne touche que cette poignée, et `SHARP` passe en `CORNER` dès qu'une poignée n'est plus nulle. Les segments dont une poignée change perdent leur origine d'arc.

**Paramètres**

- `path` : tracé.
- `anchorId` : identifiant de l'ancre.
- `side` : poignée modifiée.
- `handle` : nouvelle poignée, relative à l'ancre (mm).

**Retour** : le nouveau tracé.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.

**Exemple**

```ts
const next = setHandle(path, "a1", EHandleSide.OUT, vec2Sub(pointer, anchor.position));
```

### `smoothAnchors`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `edit`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/edit/smooth-anchors/smooth-anchors.ts`      |
| Tests          | `src/edit/smooth-anchors/smooth-anchors.test.ts` |

**Signature**

```ts
function smoothAnchors(path: IPath, anchorIds: readonly string[]): IPath;
```

**Description** : lisse des ancres : poignées de type Catmull-Rom, parallèles à la corde entre les ancres voisines et longues du sixième de cette corde (conversion classique d'une spline de Catmull-Rom uniforme en Bézier) ; les ancres passent en `SMOOTH`. Une extrémité de tracé ouvert prend sa propre position à la place de la voisine absente.

**Paramètres**

- `path` : tracé.
- `anchorIds` : identifiants des ancres à lisser.

**Retour** : le nouveau tracé.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si une ancre n'existe pas.

**Exemple**

```ts
const next = smoothAnchors(path, selection);
```

### `transformPath`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `edit`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/edit/transform-path/transform-path.ts`      |
| Tests          | `src/edit/transform-path/transform-path.test.ts` |

**Signature**

```ts
function transformPath(path: IPath, matrix: IMatrix2D): IPath;
```

**Description** : applique une transformation affine à un tracé (positions et poignées). Une similitude transforme les origines d'arc ; toute autre matrice (échelle non uniforme, cisaillement) les supprime, puisque l'image d'un cercle n'est plus un cercle. Le sens de parcours n'est pas corrigé (voir `transformContour`).

**Paramètres**

- `path` : tracé.
- `matrix` : transformation.

**Retour** : le tracé transformé.

**Erreurs** : aucune.

**Exemple**

```ts
const turned = transformPath(path, rotationMatrix(Math.PI / 2, pivot));
```

### `transformContour`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `edit`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/edit/transform-path/transform-path.ts`      |
| Tests          | `src/edit/transform-path/transform-path.test.ts` |

**Signature**

```ts
function transformContour(contour: IContour, matrix: IMatrix2D): IContour;
```

**Description** : applique une transformation affine à un contour, puis rétablit l'orientation des tracés si la matrice inverse les sens (miroir) : un contour bien orienté le reste.

**Paramètres**

- `contour` : contour.
- `matrix` : transformation.

**Retour** : le contour transformé.

**Erreurs** : aucune.

**Exemple**

```ts
const flipped = transformContour(
  contour,
  mirrorMatrix({ point: vec2(0, 0), direction: vec2(0, 1) }),
);
```

### `chamferCorner`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `edit`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.2.0                                            |
| Source         | `src/edit/chamfer-corner/chamfer-corner.ts`      |
| Tests          | `src/edit/chamfer-corner/chamfer-corner.test.ts` |

**Signature**

```ts
function chamferCorner(
  path: IPath,
  anchorId: string,
  distance: number,
  options: IIdOptions = {},
): IEditResult;
```

**Description** : coupe un coin par une droite (chanfrein), entre les deux points du tracé situés à une même distance du coin.

**Paramètres**

- `path` : tracé.
- `anchorId` : ancre du coin.
- `distance` : distance du coin à chaque extrémité du chanfrein (mm).
- `options` : générateur des identifiants des ancres créées.

**Retour** : le nouveau tracé et le report des positions (celles de la partie coupée vont au point le plus proche du chanfrein).

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_ARGUMENT` si la distance n'est pas strictement positive, si elle dépasse un des côtés, ou si l'ancre n'est pas un coin.

**Exemple**

```ts
const { path: next } = chamferCorner(path, cornerId, 2);
```

### `filletCorner`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `edit`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.2.0                                          |
| Source         | `src/edit/fillet-corner/fillet-corner.ts`      |
| Tests          | `src/edit/fillet-corner/fillet-corner.test.ts` |

**Signature**

```ts
function filletCorner(
  path: IPath,
  anchorId: string,
  radius: number,
  options: IIdOptions = {},
): IEditResult;
```

**Description** : arrondit un coin par un arc de cercle tangent à ses deux côtés, droits ou courbes (congé). L'arc garde son origine exacte : il s'exporte en vrai arc.

**Paramètres**

- `path` : tracé.
- `anchorId` : ancre du coin.
- `radius` : rayon de l'arc (mm).
- `options` : générateur des identifiants des ancres créées.

**Retour** : le nouveau tracé et le report des positions (celles de la partie coupée vont au point le plus proche de l'arc).

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_ARGUMENT` si le rayon n'est pas strictement positif, s'il est trop grand pour les côtés du coin, ou si l'ancre n'est pas un coin.

**Exemple**

```ts
const { path: next } = filletCorner(path, cornerId, 3); // congé de 3 mm
```

## boolean

### `EBooleanOperation`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `boolean`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/boolean/boolean-operation/boolean-operation.ts`    |
| Tests          | `src/boolean/combine-contours/combine-contours.test.ts` |

**Signature**

```ts
const EBooleanOperation = {
  UNION: "union",
  SUBTRACT: "subtract",
  INTERSECT: "intersect",
} as const;
```

**Description** : opérations de `combineContours` et de `combineSelectionCommand`.

**Valeurs**

- `UNION` (`"union"`) : réunit les deux formes.
- `SUBTRACT` (`"subtract"`) : retire la seconde forme de la première.
- `INTERSECT` (`"intersect"`) : garde la partie commune.

**Erreurs** : aucune.

**Exemple**

```ts
combineContours(plate, slot, EBooleanOperation.SUBTRACT);
```

### `combineContours`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `boolean`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/boolean/combine-contours/combine-contours.ts`      |
| Tests          | `src/boolean/combine-contours/combine-contours.test.ts` |

**Signature**

```ts
function combineContours(
  a: IContour | readonly IContour[],
  b: IContour | readonly IContour[],
  operation: EBooleanOperation,
  options: IIdOptions = {},
): readonly IContour[];
```

**Description** : réunit, soustrait ou croise deux formes, trous compris : encoche dans une plaque, pièces soudées en une seule, partie commune de deux profils. Les courbes ne sont pas converties en polygones : les tracés sont coupés exactement à leurs points communs (de Casteljau), puis les segments gardés sont rechaînés. Les ancres, les poignées et les origines d'arc sont conservées, sauf aux nouveaux coins. Les bords superposés et les sommets qui touchent un côté sont reconnus à deux micromètres près. Chaque forme doit être valide (voir `validateContour`).

**Paramètres**

- `a` : première forme : un contour, ou plusieurs contours disjoints.
- `b` : seconde forme, dans le même repère.
- `operation` : opération.
- `options` : générateur des identifiants d'ancres créées. Celles de `a`, puis de `b`, gardent le leur tant qu'il est unique.

**Retour** : les contours, du plus grand au plus petit ; aucun s'il ne reste pas de matière.

**Erreurs** : `ShapeError` `INVALID_PATH` si un tracé est ouvert, ou si les deux formes sont presque confondues sans l'être (bords qui se frôlent à quelques micromètres).

**Exemple**

```ts
const slot = createContour(createRectanglePath(vec2(40, -1), 20, 11));
const [notched] = combineContours(plate, slot, EBooleanOperation.SUBTRACT);
```

## offset

### `offsetContour`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `offset`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/offset/offset-contour/offset-contour.ts`      |
| Tests          | `src/offset/offset-contour/offset-contour.test.ts` |

**Signature**

```ts
function offsetContour(
  contour: IContour,
  distance: number,
  options: IOffsetOptions = {},
): readonly IContour[];
```

**Description** : décale un contour : vers l'extérieur de la matière pour une distance positive (la pièce grossit, les trous rétrécissent), vers l'intérieur pour une distance négative. Usages : marge de découpe, épaisseur de paroi, gabarit agrandi. Méthode (Chen et McMains, « Polygon offsetting by computing winding numbers », 2005) : les tracés, orientés selon la convention (`normalizeOrientation`), sont aplatis, chaque côté est décalé avec une jointure aux coins saillants, puis la frontière de la région d'enroulement positif est extraite. Le résultat peut compter plusieurs contours (un étranglement se sépare) ou aucun (le contour disparaît). L'écart au décalage exact est borné par `tolerance` (moitié pour l'aplatissement et les arcs de coin, moitié pour le réajustement éventuel en cubiques). Pas d'opération booléenne générale.

**Paramètres**

- `contour` : contour à décaler.
- `distance` : distance (mm) : positive vers l'extérieur, négative vers l'intérieur.
- `options` : jointure, limite d'onglet, tolérance, réajustement et identifiants.

**Retour** : les contours décalés (polygones, ou cubiques avec `fit`), du plus grand au plus petit ; le contour d'origine pour une distance nulle.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la distance n'est pas finie, la tolérance pas strictement positive ou la limite d'onglet inférieure à 1 ; `INVALID_PATH` si un tracé est ouvert.

**Exemple**

```ts
const [withMargin] = offsetContour(part, 3, { join: EOffsetJoin.ROUND, fit: true });
```

### `EOffsetJoin`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `offset`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/offset/offset-join/offset-join.ts`      |
| Tests          | `src/offset/offset-join/offset-join.test.ts` |

**Signature**

```ts
const EOffsetJoin = {
  ROUND: "round",
  MITER: "miter",
  BEVEL: "bevel",
} as const;
```

**Description** : forme des coins saillants d'un contour décalé.

**Valeurs**

- `ROUND` (`"round"`) : arc de cercle de rayon `|distance|` : distance constante au contour d'origine.
- `MITER` (`"miter"`) : prolongement des deux côtés jusqu'à leur intersection (biseau au-delà de la limite).
- `BEVEL` (`"bevel"`) : segment droit entre les deux côtés décalés.

**Erreurs** : aucune.

**Exemple**

```ts
offsetContour(contour, 2, { join: EOffsetJoin.MITER, miterLimit: 3 });
```

### `IOffsetOptions`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `offset`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/offset/offset-options/offset-options.ts`      |
| Tests          | `src/offset/offset-options/offset-options.test.ts` |

**Signature**

```ts
interface IOffsetOptions extends IFlattenOptions, IIdOptions {
  readonly join?: EOffsetJoin;
  readonly miterLimit?: number;
  readonly fit?: boolean;
}
```

**Description** : options de `offsetContour`. `tolerance` (défaut `DEFAULT_FLATTEN_TOLERANCE`) borne l'écart entre le résultat et le décalage exact.

**Membres**

- `join` : forme des coins saillants (défaut `ROUND`).
- `miterLimit` : longueur maximale d'un coin `MITER`, en multiples de `|distance|` (défaut 4, au moins 1).
- `fit` : réajuste le résultat en cubiques (`fitPolyline`) au lieu de rendre des polygones.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IOffsetOptions = { join: EOffsetJoin.ROUND, tolerance: 0.005, fit: true };
```

## fit

### `IFitOptions`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `fit`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/fit/fit-options/fit-options.ts`      |
| Tests          | `src/fit/fit-options/fit-options.test.ts` |

**Signature**

```ts
interface IFitOptions extends IIdOptions {
  readonly tolerance?: number;
  readonly cornerAngle?: number;
  readonly closed?: boolean;
}
```

**Description** : options de `fitPolyline`.

**Membres**

- `tolerance` : écart maximal entre les points et la courbe (mm, défaut 0,1), strictement positif.
- `cornerAngle` : déviation (radians) au-delà de laquelle un point devient un coin (défaut π / 4) : entre 0 (chaque point est un coin) et π (aucun coin).
- `closed` : polyligne fermée : le dernier point est relié au premier (défaut `false`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IFitOptions = { tolerance: 0.05, cornerAngle: Math.PI / 3, closed: true };
```

### `fitPolyline`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `fit`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/fit/fit-polyline/fit-polyline.ts`      |
| Tests          | `src/fit/fit-polyline/fit-polyline.test.ts` |

**Signature**

```ts
function fitPolyline(points: readonly IVec2[], options: IFitOptions = {}): IPath;
```

**Description** : ajuste une polyligne (tracé à main levée, import de points) en tracé de cubiques (P. J. Schneider, « An Algorithm for Automatically Fitting Digitized Curves », Graphics Gems, 1990) : la polyligne est coupée aux coins (déviation supérieure à `cornerAngle`), puis chaque portion est approchée par des cubiques raccordées en tangence, découpées tant que l'écart dépasse `tolerance`. Chaque point d'entrée est à moins de `tolerance` du résultat.

**Paramètres**

- `points` : polyligne (les doublons consécutifs sont ignorés).
- `options` : tolérance, angle de coin, fermeture et générateur d'identifiants.

**Retour** : le tracé ajusté.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la polyligne a moins de deux points distincts (trois si elle est fermée), si la tolérance n'est pas strictement positive ou si l'angle de coin n'est pas fini.

**Exemple**

```ts
const path = fitPolyline(pointerSamples, { tolerance: 0.2 });
```

### `simplifyPolyline`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `fit`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/fit/simplify-polyline/simplify-polyline.ts`      |
| Tests          | `src/fit/simplify-polyline/simplify-polyline.test.ts` |

**Signature**

```ts
function simplifyPolyline(points: readonly IVec2[], tolerance: number): readonly IVec2[];
```

**Description** : retire d'une polyligne les points inutiles à `tolerance` près (algorithme de Ramer-Douglas-Peucker) : chaque point retiré est à moins de `tolerance` de la polyligne simplifiée. Les extrémités sont toujours gardées. Version itérative (pile explicite), sans risque de débordement de pile sur une longue saisie.

**Paramètres**

- `points` : polyligne.
- `tolerance` : écart maximal (mm), positif ou nul (0 : ne retire que les points exactement alignés).

**Retour** : les points gardés, dans l'ordre.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la tolérance est négative ou non finie.

**Exemple**

```ts
simplifyPolyline([vec2(0, 0), vec2(5, 0.01), vec2(10, 0)], 0.1); // [vec2(0, 0), vec2(10, 0)]
```

## document

### `IAnchorRef`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `document`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/document/anchor-ref/anchor-ref.ts`      |
| Tests          | `src/document/anchor-ref/anchor-ref.test.ts` |

**Signature**

```ts
interface IAnchorRef {
  readonly partId: string;
  readonly anchorId: string;
}
```

**Description** : référence à une ancre d'une pièce du document : l'identifiant d'ancre n'est unique que dans sa pièce. Sert à la sélection, à l'aimantation et aux commandes de l'éditeur.

**Membres**

- `partId` : identifiant de la pièce.
- `anchorId` : identifiant de l'ancre dans le contour de la pièce.

**Erreurs** : aucune.

**Exemple**

```ts
const corner: IAnchorRef = { partId: plate.id, anchorId: plate.contour.outer.anchors[0].id };
```

### `anchorRefKey`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `document`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/document/anchor-ref/anchor-ref.ts`      |
| Tests          | `src/document/anchor-ref/anchor-ref.test.ts` |

**Signature**

```ts
function anchorRefKey(ref: IAnchorRef): string;
```

**Description** : clé texte d'une référence d'ancre, pour un `Set` ou une `Map` (deux références égales donnent la même clé).

**Paramètres**

- `ref` : référence d'ancre.

**Retour** : la clé.

**Erreurs** : aucune.

**Exemple**

```ts
const moved = new Set(refs.map(anchorRefKey));
moved.has(anchorRefKey({ partId: "p1", anchorId: "a3" }));
```

### `ICreateDocumentOptions`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/create-document/create-document.ts`      |
| Tests          | `src/document/create-document/create-document.test.ts` |

**Signature**

```ts
interface ICreateDocumentOptions {
  readonly parts?: readonly IPart[];
  readonly displayUnit?: ELengthUnit;
  readonly grid?: IGridSettings;
  readonly dimensions?: readonly Dimension[];
  readonly references?: readonly IReferenceImage[];
  readonly materials?: readonly IMaterial[];
  readonly metadata?: Readonly<Record<string, unknown>>;
}
```

**Description** : options de `createDocument`.

**Membres**

- `parts` : pièces, dans l'ordre de dessin (défaut : aucune).
- `displayUnit` : unité d'affichage préférée (défaut : millimètre).
- `grid` : grille (défaut `DEFAULT_GRID`).
- `dimensions` : cotes (défaut : aucune).
- `references` : calques de référence (défaut : aucun).
- `materials` : matériaux (défaut : aucun).
- `metadata` : métadonnées (défaut : aucune).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateDocumentOptions = { parts: [blade, handle], displayUnit: ELengthUnit.INCH };
```

### `createDocument`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/create-document/create-document.ts`      |
| Tests          | `src/document/create-document/create-document.test.ts` |

**Signature**

```ts
function createDocument(options: ICreateDocumentOptions = {}): IShapeDocument;
```

**Description** : crée un document et vérifie sa cohérence : identifiants uniques (pièces, cotes, calques), placements ancrés sur des pièces et des points nommés existants, sans cycle (décision D-018), cotes sur des pièces existantes. La géométrie n'est pas validée ici, ni les ancres et repères visés par les cotes (voir `validateDocument`).

**Paramètres**

- `options` : pièces, unité d'affichage, grille, cotes, calques, matériaux et métadonnées.

**Retour** : le document.

**Erreurs** : `ShapeError` `DUPLICATE_ID` si deux pièces, deux cotes, deux calques ou deux matériaux ont le même identifiant ; `INVALID_PLACEMENT` si une pièce est ancrée sur une pièce absente ou dans un cycle ; `NAMED_POINT_NOT_FOUND` si un ancrage utilise un point nommé absent ; `PART_NOT_FOUND` si une cote vise une pièce absente.

**Exemple**

```ts
const document = createDocument({ parts: [blade, handle] });
```

### `ICreatePartOptions`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `document`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/document/create-part/create-part.ts`      |
| Tests          | `src/document/create-part/create-part.test.ts` |

**Signature**

```ts
interface ICreatePartOptions extends IIdOptions {
  readonly id?: string;
  readonly name?: string;
  readonly namedPoints?: readonly INamedPoint[];
  readonly edgeRanges?: readonly IEdgeRange[];
  readonly placement?: Placement;
  readonly locked?: boolean;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly volume?: PartVolume;
  readonly appearance?: IPartAppearance;
}
```

**Description** : options de `createPart`.

**Membres**

- `id` : identifiant (défaut : produit par `createId`).
- `name` : nom affiché (défaut « Pièce »).
- `namedPoints` : points nommés (défaut : aucun).
- `edgeRanges` : plages de bord (défaut : aucune).
- `placement` : placement (défaut : libre, à l'origine).
- `locked` : pièce verrouillée dans l'éditeur (défaut `false`).
- `metadata` : métadonnées (défaut : aucune).
- `volume` : volume (défaut : aucun, pièce plane).
- `appearance` : apparence (défaut : aucune, matériaux d'aperçu).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreatePartOptions = { name: "Lame", namedPoints: [junction] };
```

### `createPart`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `document`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/document/create-part/create-part.ts`      |
| Tests          | `src/document/create-part/create-part.test.ts` |

**Signature**

```ts
function createPart(contour: IContour, options: ICreatePartOptions = {}): IPart;
```

**Description** : crée une pièce à partir d'un contour (coordonnées locales). Les repères ne sont pas confrontés au contour ici : `validateDocument` signale ceux dont l'ancre n'existe pas.

**Paramètres**

- `contour` : contour de la pièce.
- `options` : identifiant, nom, repères, placement, verrou, métadonnées et volume.

**Retour** : la pièce.

**Erreurs** : `ShapeError` `DUPLICATE_ID` si deux points nommés, ou deux plages de bord, portent le même nom.

**Exemple**

```ts
const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 120, 80)), {
  name: "Plaque",
});
```

### `EDimensionKind`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
const EDimensionKind = {
  DISTANCE: "distance",
  EDGE_LENGTH: "edge-length",
  EXTENT: "extent",
  RADIUS: "radius",
} as const;
```

**Description** : types de cotes.

**Valeurs**

- `DISTANCE` (`"distance"`) : distance entre deux points, éventuellement de deux pièces (repère du document).
- `EDGE_LENGTH` (`"edge-length"`) : longueur d'une plage de bord nommée, mesurée le long du contour.
- `EXTENT` (`"extent"`) : largeur ou hauteur d'une pièce, dans son repère local (boîte englobante exacte).
- `RADIUS` (`"radius"`) : rayon d'un arc (origine d'arc), ou rayon de courbure en un point.

**Erreurs** : aucune.

**Exemple**

```ts
const kind: EDimensionKind = EDimensionKind.DISTANCE;
```

### `EDimensionDrive`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
const EDimensionDrive = {
  NONE: "none",
  SCALE: "scale",
  MOVE: "move",
} as const;
```

**Description** : comportement d'une cote quand l'utilisateur saisit une nouvelle valeur (décision D-027 : règle simple, sans solveur de contraintes).

**Valeurs**

- `NONE` (`"none"`) : cote de lecture : sa valeur ne se saisit pas.
- `SCALE` (`"scale"`) : met la pièce à l'échelle (proportionnellement) autour d'un point fixe.
- `MOVE` (`"move"`) : déplace l'extrémité `to` d'une cote de distance le long de la cote.

**Erreurs** : aucune.

**Exemple**

```ts
const drive: EDimensionDrive = EDimensionDrive.SCALE;
```

### `PointRef`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
type PointRef =
  | {
      readonly partId: string;
      readonly location: IPathLocation;
    }
  | {
      readonly partId: string;
      readonly namedPoint: string;
    };
```

**Description** : point d'une pièce désigné par une position sur son contour (`location`) ou par le nom d'un de ses points nommés (`namedPoint`).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const tip: PointRef = { partId: blade.id, namedPoint: "pointe" };
const corner: PointRef = { partId: plate.id, location: { anchorId: "a0", t: 0 } };
```

### `IDimensionBase`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
interface IDimensionBase {
  readonly id: string;
  readonly label?: string;
  readonly offset: number;
  readonly drive: EDimensionDrive;
}
```

**Description** : champs communs à toutes les cotes.

**Membres**

- `id` : identifiant, unique dans le document.
- `label` : texte affiché avant la valeur (« Longueur »), facultatif.
- `offset` : décalage de la ligne de cote par rapport aux points mesurés (mm) ; le signe choisit le côté (positif : à gauche du sens `from` → `to`).
- `drive` : comportement à la saisie d'une valeur.

**Erreurs** : aucune.

**Exemple**

```ts
const base: IDimensionBase = { id: "d1", offset: 8, drive: EDimensionDrive.NONE };
```

### `IDistanceDimension`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
interface IDistanceDimension extends IDimensionBase {
  readonly kind: typeof EDimensionKind.DISTANCE;
  readonly from: PointRef;
  readonly to: PointRef;
  readonly axis?: EAxis;
}
```

**Description** : cote de distance entre deux points, directe ou projetée sur un axe du document.

**Membres**

- `kind` : type de cote.
- `from` : premier point (point fixe d'une cote pilotante).
- `to` : second point (déplacé par une cote pilotante `MOVE`).
- `axis` : projection horizontale (`X`) ou verticale (`Y`) ; absente : distance directe.

**Erreurs** : aucune.

**Exemple**

```ts
const length: IDistanceDimension = {
  id: "longueur",
  kind: EDimensionKind.DISTANCE,
  from: { partId: "lame", namedPoint: "talon" },
  to: { partId: "lame", namedPoint: "pointe" },
  offset: -10,
  drive: EDimensionDrive.SCALE,
};
```

### `IEdgeLengthDimension`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
interface IEdgeLengthDimension extends IDimensionBase {
  readonly kind: typeof EDimensionKind.EDGE_LENGTH;
  readonly partId: string;
  readonly edgeRange: string;
}
```

**Description** : cote de longueur d'une plage de bord nommée.

**Membres**

- `kind` : type de cote.
- `partId` : pièce de la plage.
- `edgeRange` : nom de la plage de bord.

**Erreurs** : aucune.

**Exemple**

```ts
const edge: IEdgeLengthDimension = {
  id: "tranchant",
  kind: EDimensionKind.EDGE_LENGTH,
  partId: "lame",
  edgeRange: "tranchant",
  offset: 6,
  drive: EDimensionDrive.NONE,
};
```

### `IExtentDimension`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
interface IExtentDimension extends IDimensionBase {
  readonly kind: typeof EDimensionKind.EXTENT;
  readonly partId: string;
  readonly axis: EAxis;
}
```

**Description** : cote d'encombrement : largeur (`X`) ou hauteur (`Y`) d'une pièce dans son repère local.

**Membres**

- `kind` : type de cote.
- `partId` : pièce mesurée.
- `axis` : largeur (`X`) ou hauteur (`Y`).

**Erreurs** : aucune.

**Exemple**

```ts
const width: IExtentDimension = {
  id: "largeur",
  kind: EDimensionKind.EXTENT,
  partId: "plaque",
  axis: EAxis.X,
  offset: -8,
  drive: EDimensionDrive.SCALE,
};
```

### `IRadiusDimension`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
interface IRadiusDimension extends IDimensionBase {
  readonly kind: typeof EDimensionKind.RADIUS;
  readonly at: PointRef;
}
```

**Description** : cote de rayon en un point : rayon de l'arc s'il a une origine d'arc, rayon de courbure sinon. Toujours de lecture.

**Membres**

- `kind` : type de cote.
- `at` : point mesuré.

**Erreurs** : aucune.

**Exemple**

```ts
const fillet: IRadiusDimension = {
  id: "congé",
  kind: EDimensionKind.RADIUS,
  at: { partId: "plaque", location: { anchorId: "a4", t: 0.5 } },
  offset: 4,
  drive: EDimensionDrive.NONE,
};
```

### `Dimension`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
type Dimension = IDistanceDimension | IEdgeLengthDimension | IExtentDimension | IRadiusDimension;
```

**Description** : cote du document (union discriminée par `kind`) : annotation de mesure attachée aux pièces, recalculée à chaque modification, éventuellement pilotante.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const values = document.dimensions.map((dimension) => measureDimension(document, dimension));
```

### `dimensionPartIds`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/dimension-model/dimension-model.ts`      |
| Tests          | `src/document/dimension-model/dimension-model.test.ts` |

**Signature**

```ts
function dimensionPartIds(dimension: Dimension): readonly string[];
```

**Description** : pièces visées par une cote.

**Paramètres**

- `dimension` : cote.

**Retour** : les identifiants de pièces, sans doublon.

**Erreurs** : aucune.

**Exemple**

```ts
dimensionPartIds(length); // ["lame"]
```

### `documentBounds`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/document-bounds/document-bounds.ts`      |
| Tests          | `src/document/document-bounds/document-bounds.test.ts` |

**Signature**

```ts
function documentBounds(document: IShapeDocument): IBounds | undefined;
```

**Description** : boîte englobante exacte de toutes les pièces placées (les trous sont dans leur extérieur).

**Paramètres**

- `document` : document.

**Retour** : la boîte, ou `undefined` pour un document sans pièce.

**Erreurs** : `ShapeError` Voir `resolvePlacements`.

**Exemple**

```ts
const bounds = documentBounds(document);
if (bounds) zoomToFit(bounds);
```

### `IDocumentIssue`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `document`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/document/document-issue/document-issue.ts`      |
| Tests          | `src/document/document-issue/document-issue.test.ts` |

**Signature**

```ts
interface IDocumentIssue extends IValidationIssue {
  readonly partId: string;
  readonly dimensionId?: string;
}
```

**Description** : problème localisé d'un document : un problème de validation rattaché à sa pièce (et à sa cote, pour `UNKNOWN_DIMENSION_TARGET`).

**Membres**

- `partId` : identifiant de la pièce concernée.
- `dimensionId` : identifiant de la cote concernée, pour un problème de cote.

**Erreurs** : aucune.

**Exemple**

```ts
for (const issue of validateDocument(document)) markPart(issue.partId, issue.message);
```

### `IValidateDocumentOptions`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `document`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/document/document-issue/document-issue.ts`      |
| Tests          | `src/document/document-issue/document-issue.test.ts` |

**Signature**

```ts
interface IValidateDocumentOptions extends IFlattenOptions {
  readonly minSegmentLength?: number;
}
```

**Description** : options de `validateDocument` : celles de `validateContour`, les repères venant de chaque pièce.

**Membres**

- `minSegmentLength` : longueur sous laquelle un segment est signalé (mm, défaut `DEFAULT_MIN_SEGMENT_LENGTH`).

**Erreurs** : aucune.

**Exemple**

```ts
validateDocument(document, { tolerance: 0.001, minSegmentLength: 0.1 });
```

### `findPart`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `document`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/document/find-part/find-part.ts`      |
| Tests          | `src/document/find-part/find-part.test.ts` |

**Signature**

```ts
function findPart(document: IShapeDocument, partId: string): IPart;
```

**Description** : pièce d'un document, par identifiant.

**Paramètres**

- `document` : document.
- `partId` : identifiant de la pièce.

**Retour** : la pièce.

**Erreurs** : `ShapeError` `PART_NOT_FOUND` si aucune pièce ne porte cet identifiant.

**Exemple**

```ts
const blade = findPart(document, selection.partId);
```

### `freePlacement`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `document`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/document/free-placement/free-placement.ts`      |
| Tests          | `src/document/free-placement/free-placement.test.ts` |

**Signature**

```ts
function freePlacement(
  position: IVec2 = vec2(0, 0),
  rotation = 0,
  mirrored = false,
): IFreePlacement;
```

**Description** : crée un placement libre.

**Paramètres**

- `position` : position de l'origine locale (mm, défaut : origine du document).
- `rotation` : rotation (radians, défaut 0).
- `mirrored` : pièce retournée (défaut `false`).

**Retour** : le placement.

**Erreurs** : aucune.

**Exemple**

```ts
createPart(contour, { placement: freePlacement(vec2(150, 0), Math.PI / 2) });
```

### `IGridSettings`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `document`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/document/grid-settings/grid-settings.ts`      |
| Tests          | `src/document/grid-settings/grid-settings.test.ts` |

**Signature**

```ts
interface IGridSettings {
  readonly spacing: number;
  readonly subdivisions: number;
}
```

**Description** : grille du document : pas principal et nombre de subdivisions par pas. L'affichage et l'aimantation (activés ou non) sont des réglages de l'éditeur, pas du document.

**Membres**

- `spacing` : pas principal (mm).
- `subdivisions` : nombre de subdivisions d'un pas (entier ≥ 1).

**Erreurs** : aucune.

**Exemple**

```ts
const fine: IGridSettings = { spacing: 5, subdivisions: 5 }; // lignes tous les 1 mm
```

### `DEFAULT_GRID`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `document`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/document/grid-settings/grid-settings.ts`      |
| Tests          | `src/document/grid-settings/grid-settings.test.ts` |

**Signature**

```ts
const DEFAULT_GRID: IGridSettings = { spacing: 10, subdivisions: 10 };
```

**Description** : grille par défaut : pas de 10 mm divisé en 10 (lignes fines au millimètre).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
createDocument({ grid: DEFAULT_GRID });
```

### `namedPointPosition`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `document`                                                       |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/document/named-point-position/named-point-position.ts`      |
| Tests          | `src/document/named-point-position/named-point-position.test.ts` |

**Signature**

```ts
function namedPointPosition(part: IPart, name: string): IVec2;
```

**Description** : position d'un point nommé d'une pièce, dans le repère local de la pièce.

**Paramètres**

- `part` : pièce.
- `name` : nom du point.

**Retour** : la position (mm).

**Erreurs** : `ShapeError` `NAMED_POINT_NOT_FOUND` si la pièce n'a pas ce point ; `ANCHOR_NOT_FOUND` si son ancre n'est plus dans le contour.

**Exemple**

```ts
const junction = namedPointPosition(blade, "junction");
```

### `partWorldContour`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `document`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                      |
| Statut         | stable                                                       |
| Depuis         | 0.1.0                                                        |
| Source         | `src/document/part-world-contour/part-world-contour.ts`      |
| Tests          | `src/document/part-world-contour/part-world-contour.test.ts` |

**Signature**

```ts
function partWorldContour(document: IShapeDocument, partId: string): IContour;
```

**Description** : contour d'une pièce dans le repère du document (placement appliqué, orientation rétablie si la pièce est retournée).

**Paramètres**

- `document` : document.
- `partId` : identifiant de la pièce.

**Retour** : le contour placé.

**Erreurs** : `ShapeError` `PART_NOT_FOUND` si la pièce n'existe pas ; voir aussi `resolvePlacements`.

**Exemple**

```ts
const placed = partWorldContour(document, handle.id);
```

### `partZoneMaterial`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `document`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                      |
| Statut         | stable                                                       |
| Depuis         | 0.1.0                                                        |
| Source         | `src/document/part-zone-material/part-zone-material.ts`      |
| Tests          | `src/document/part-zone-material/part-zone-material.test.ts` |

**Signature**

```ts
function partZoneMaterial(
  document: IShapeDocument,
  part: IPart,
  zone: ESurfaceZone,
): IMaterial | undefined;
```

**Description** : matériau d'une zone de la surface d'une pièce : celui de la zone (`zoneMaterials`) s'il existe, sinon celui de la pièce (`materialId`). Pour la zone `PATTERN`, passer plutôt par le motif (`pattern.materialId`, puis la zone recouverte). À utiliser par un moteur de rendu pour choisir le matériau de chaque groupe du maillage.

**Paramètres**

- `document` : document, qui contient les matériaux.
- `part` : pièce.
- `zone` : zone.

**Retour** : le matériau, ou `undefined` si la pièce n'en désigne aucun pour cette zone ou si le matériau désigné est absent du document (`validateDocument` le signale).

**Erreurs** : aucune.

**Exemple**

```ts
const sideMaterial = partZoneMaterial(document, part, ESurfaceZone.SIDE);
```

### `IPart`

| Champ          | Valeur                           |
| -------------- | -------------------------------- |
| Catégorie      | `document`                       |
| Point d'entrée | `@etiennea20/adr-shape`          |
| Statut         | stable                           |
| Depuis         | 0.1.0                            |
| Source         | `src/document/part/part.ts`      |
| Tests          | `src/document/part/part.test.ts` |

**Signature**

```ts
interface IPart {
  readonly id: string;
  readonly name: string;
  readonly contour: IContour;
  readonly namedPoints: readonly INamedPoint[];
  readonly edgeRanges: readonly IEdgeRange[];
  readonly placement: Placement;
  readonly locked: boolean;
  readonly metadata: Readonly<Record<string, unknown>>;
  readonly volume?: PartVolume;
  readonly appearance?: IPartAppearance;
}
```

**Description** : pièce du document : un contour en coordonnées locales, ses repères (points nommés et plages de bord, aux noms uniques dans la pièce), son placement et des métadonnées libres. Les repères vivent dans la pièce et non dans le contour, qui reste purement géométrique : ils désignent des ancres du contour par leur identifiant.

**Membres**

- `id` : identifiant unique dans le document.
- `name` : nom affiché.
- `contour` : contour, dans le repère local de la pièce (mm).
- `namedPoints` : points nommés (assemblage, cotes), aux noms uniques dans la pièce.
- `edgeRanges` : plages de bord nommées, aux noms uniques dans la pièce.
- `placement` : placement dans le document.
- `locked` : pièce verrouillée : l'éditeur ne la sélectionne ni ne la modifie au pointeur ou au clavier (les commandes restent applicables, pour annuler ou rejouer un journal).
- `metadata` : métadonnées de l'application (valeurs JSON uniquement).
- `volume` : volume (épaisseur, profils de bord, loft) ; absent : la pièce reste plane.
- `appearance` : apparence (matériaux, motifs de surface) ; absente : matériaux d'aperçu.

**Erreurs** : aucune.

**Exemple**

```ts
const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 120, 80)), {
  name: "Plaque",
});
```

### `EPlacementKind`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `document`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/document/placement-kind/placement-kind.ts`      |
| Tests          | `src/document/placement-kind/placement-kind.test.ts` |

**Signature**

```ts
const EPlacementKind = {
  FREE: "free",
  ANCHORED: "anchored",
} as const;
```

**Description** : nature du placement d'une pièce dans le document. - `FREE` : position, rotation et miroir propres à la pièce ; - `ANCHORED` : un point nommé de la pièce est accroché à un point nommé d'une autre pièce, qu'elle suit quand cette dernière bouge.

**Valeurs**

- `FREE` (`"free"`) : placement libre.
- `ANCHORED` (`"anchored"`) : placement ancré sur une autre pièce.

**Erreurs** : aucune.

**Exemple**

```ts
if (part.placement.kind === EPlacementKind.ANCHORED) highlight(part.placement.targetPartId);
```

### `IFreePlacement`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `document`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/document/placement/placement.ts`      |
| Tests          | `src/document/placement/placement.test.ts` |

**Signature**

```ts
interface IFreePlacement {
  readonly kind: typeof EPlacementKind.FREE;
  readonly position: IVec2;
  readonly rotation: number;
  readonly mirrored: boolean;
}
```

**Description** : placement libre d'une pièce : miroir éventuel (symétrie par rapport à l'axe y local), puis rotation autour de l'origine locale, puis translation.

**Membres**

- `kind` : nature du placement.
- `position` : position de l'origine locale dans le document (mm).
- `rotation` : rotation (radians, sens trigonométrique).
- `mirrored` : pièce retournée (symétrie d'axe y local, appliquée avant la rotation).

**Erreurs** : aucune.

**Exemple**

```ts
const placement: IFreePlacement = {
  kind: EPlacementKind.FREE,
  position: vec2(100, 0),
  rotation: Math.PI / 2,
  mirrored: false,
};
```

### `IAnchoredPlacement`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `document`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/document/placement/placement.ts`      |
| Tests          | `src/document/placement/placement.test.ts` |

**Signature**

```ts
interface IAnchoredPlacement {
  readonly kind: typeof EPlacementKind.ANCHORED;
  readonly targetPartId: string;
  readonly targetPoint: string;
  readonly point: string;
  readonly rotation: number;
  readonly mirrored: boolean;
}
```

**Description** : placement ancré : le point nommé `point` de la pièce coïncide avec le point nommé `targetPoint` de la pièce `targetPartId`. Le repère de la pièce est celui de la cible, tourné de `rotation` (et retourné si `mirrored`) : déplacer ou tourner la cible entraîne la pièce.

**Membres**

- `kind` : nature du placement.
- `targetPartId` : identifiant de la pièce cible.
- `targetPoint` : nom du point nommé de la cible.
- `point` : nom du point nommé de cette pièce, posé sur le point cible.
- `rotation` : rotation relative au repère de la cible (radians).
- `mirrored` : pièce retournée par rapport à la cible (symétrie d'axe y local).

**Erreurs** : aucune.

**Exemple**

```ts
const handle: IAnchoredPlacement = {
  kind: EPlacementKind.ANCHORED,
  targetPartId: blade.id,
  targetPoint: "junction",
  point: "junction",
  rotation: 0,
  mirrored: false,
};
```

### `Placement`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `document`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/document/placement/placement.ts`      |
| Tests          | `src/document/placement/placement.test.ts` |

**Signature**

```ts
type Placement = IFreePlacement | IAnchoredPlacement;
```

**Description** : placement d'une pièce : libre ou ancré (union discriminée par `kind`).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
function describe(placement: Placement): string {
  return placement.kind === EPlacementKind.FREE ? "libre" : `sur ${placement.targetPartId}`;
}
```

### `IReferenceImage`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `document`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/document/reference-image/reference-image.ts`      |
| Tests          | `src/document/reference-image/reference-image.test.ts` |

**Signature**

```ts
interface IReferenceImage {
  readonly id: string;
  readonly name: string;
  readonly source: string;
  readonly width: number;
  readonly height: number;
  readonly position: IVec2;
  readonly rotation: number;
  readonly scale: number;
  readonly opacity: number;
  readonly visible: boolean;
  readonly locked: boolean;
}
```

**Description** : calque de référence : image affichée sous les pièces (photo, croquis scanné) pour reproduire un objet existant. Le cœur ne charge jamais l'image : `source` est une URL ou une data URL fournie par l'application, que seul le rendu lit. L'image est posée par son coin inférieur gauche, tournée autour de ce coin, à l'échelle `scale` (mm par pixel), réglée par `calibrateReference`.

**Membres**

- `id` : identifiant, unique dans le document.
- `name` : nom affiché.
- `source` : uRL ou data URL de l'image.
- `width` : largeur de l'image (pixels).
- `height` : hauteur de l'image (pixels).
- `position` : position du coin inférieur gauche dans le document (mm).
- `rotation` : rotation autour du coin inférieur gauche (radians).
- `scale` : échelle (mm par pixel).
- `opacity` : opacité, de 0 à 1.
- `visible` : calque affiché.
- `locked` : calque verrouillé : ni sélectionnable ni déplaçable dans l'éditeur.

**Erreurs** : aucune.

**Exemple**

```ts
const photo = createReferenceImage(url, { width: 4000, height: 3000 });
```

### `resolvePlacements`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `document`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                      |
| Statut         | stable                                                       |
| Depuis         | 0.1.0                                                        |
| Source         | `src/document/resolve-placements/resolve-placements.ts`      |
| Tests          | `src/document/resolve-placements/resolve-placements.test.ts` |

**Signature**

```ts
function resolvePlacements(document: IShapeDocument): ReadonlyMap<string, IMatrix2D>;
```

**Description** : matrice locale → document de chaque pièce. Une pièce ancrée est placée après sa cible (tri topologique) : déplacer la cible déplace toutes les pièces qui en dépendent.

**Paramètres**

- `document` : document.

**Retour** : les matrices, par identifiant de pièce.

**Erreurs** : `ShapeError` `INVALID_PLACEMENT` (cible absente, cycle) ou `NAMED_POINT_NOT_FOUND` : impossible pour un document issu de `createDocument` ou de `parseShapeDocument` ; `ANCHOR_NOT_FOUND` si un point nommé d'ancrage désigne une ancre absente du contour.

**Exemple**

```ts
const matrices = resolvePlacements(document);
const world = transformContour(part.contour, matrices.get(part.id) ?? IDENTITY_MATRIX);
```

### `SCHEMA_VERSION`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `document`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/document/shape-document/shape-document.ts`      |
| Tests          | `src/document/shape-document/shape-document.test.ts` |

**Signature**

```ts
const SCHEMA_VERSION = 1;
```

**Description** : version du schéma des documents produits par cette version de la bibliothèque. `/schema` migre les versions antérieures : un document enregistré reste lisible.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
if (document.schemaVersion !== SCHEMA_VERSION) document = parseShapeDocument(raw);
```

### `IShapeDocument`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `document`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/document/shape-document/shape-document.ts`      |
| Tests          | `src/document/shape-document/shape-document.test.ts` |

**Signature**

```ts
interface IShapeDocument {
  readonly schemaVersion: typeof SCHEMA_VERSION;
  readonly displayUnit: ELengthUnit;
  readonly parts: readonly IPart[];
  readonly grid: IGridSettings;
  readonly dimensions: readonly Dimension[];
  readonly references: readonly IReferenceImage[];
  readonly materials: readonly IMaterial[];
  readonly metadata: Readonly<Record<string, unknown>>;
}
```

**Description** : document : ensemble de pièces placées (l'assemblage), unité d'affichage préférée, grille, cotes, calques de référence et métadonnées libres. Sérialisable en JSON (`serializeDocument`), relu et validé par `parseShapeDocument` (`/schema`). Immuable : chaque modification produit un nouveau document (voir `applyCommand`).

**Membres**

- `schemaVersion` : version du schéma (`SCHEMA_VERSION`).
- `displayUnit` : unité d'affichage préférée ; les valeurs restent stockées en mm.
- `parts` : pièces, dans l'ordre de dessin (la dernière au-dessus).
- `grid` : grille.
- `dimensions` : cotes, dans l'ordre d'affichage.
- `references` : calques de référence, du dessous vers le dessus (tous sous les pièces).
- `materials` : matériaux utilisés par les pièces, d'identifiants uniques (copies : le document reste autonome).
- `metadata` : métadonnées de l'application (valeurs JSON uniquement).

**Erreurs** : aucune.

**Exemple**

```ts
const document = createDocument({ parts: [plate], displayUnit: ELengthUnit.MILLIMETER });
```

### `validateDocument`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `document`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/document/validate-document/validate-document.ts`      |
| Tests          | `src/document/validate-document/validate-document.test.ts` |

**Signature**

```ts
function validateDocument(
  document: IShapeDocument,
  options: IValidateDocumentOptions = {},
): readonly IDocumentIssue[];
```

**Description** : valide un document sans lever d'erreur : problèmes de chaque contour (`validateContour`, avec les points nommés et plages de bord de la pièce) et de son volume (`validatePartVolume`), avertissements de son apparence (`UNKNOWN_MATERIAL`, `UNKNOWN_EDGE_RANGE` d'un motif, `INVALID_PATTERN`), puis problèmes de placement (`INVALID_PLACEMENT`, `UNKNOWN_NAMED_POINT`), enfin problèmes des cotes (`UNKNOWN_DIMENSION_TARGET`, avec `dimensionId`). Chaque problème porte l'identifiant de sa pièce.

**Paramètres**

- `document` : document.
- `options` : tolérance de détection et longueur minimale de segment.

**Retour** : les problèmes, pièce par pièce ; une liste vide pour un document valide.

**Erreurs** : aucune.

**Exemple**

```ts
const blocking = validateDocument(document).some((issue) => issue.severity === "error");
```

### `validatePartVolume`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `document`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/document/volume-issues/volume-issues.ts`      |
| Tests          | `src/document/volume-issues/volume-issues.test.ts` |

**Signature**

```ts
function validatePartVolume(part: IPart): readonly IValidationIssue[];
```

**Description** : valide le volume d'une pièce sans lever d'erreur : épaisseur et décalage, traitements de bord (plages absentes : `UNKNOWN_EDGE_RANGE` ; profil impossible : `INVALID_VOLUME` ; profil plus profond que l'épaisseur : avertissement `PROFILE_TOO_DEEP`, borné au maillage), axe et sections d'un loft. L'ajustement d'un loft au contour est contrôlé au maillage (`LOFT_OUTSIDE_CONTOUR`).

**Paramètres**

- `part` : pièce.

**Retour** : les problèmes ; une liste vide pour une pièce sans volume ou au volume valide.

**Erreurs** : aucune.

**Exemple**

```ts
const blocking = validatePartVolume(blade).some((issue) => issue.severity === "error");
```

## serialize

### `serializeDocument`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `serialize`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                       |
| Statut         | stable                                                        |
| Depuis         | 0.1.0                                                         |
| Source         | `src/serialize/serialize-document/serialize-document.ts`      |
| Tests          | `src/serialize/serialize-document/serialize-document.test.ts` |

**Signature**

```ts
function serializeDocument(document: IShapeDocument, options: ISerializeOptions = {}): string;
```

**Description** : sérialise un document en JSON déterministe (voir `stableStringify`) : le format natif d'enregistrement, relu et validé par `parseShapeDocument` (`/schema`). Deux documents égaux donnent la même chaîne.

**Paramètres**

- `document` : document.
- `options` : décimales (défaut 6, le nanomètre) et indentation (défaut 2).

**Retour** : le texte JSON.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si une métadonnée n'est pas une valeur JSON ou si une option est hors limites.

**Exemple**

```ts
await writeFile("plaque.adr-shape.json", serializeDocument(document));
```

### `ISerializeOptions`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `serialize`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/serialize/serialize-options/serialize-options.ts`      |
| Tests          | `src/serialize/serialize-options/serialize-options.test.ts` |

**Signature**

```ts
interface ISerializeOptions {
  readonly decimals?: number;
  readonly indent?: number;
}
```

**Description** : options de la sérialisation JSON déterministe (`serializeDocument`, `stableStringify`).

**Membres**

- `decimals` : décimales gardées pour chaque nombre (défaut 6 : le nanomètre, pour des valeurs en mm). Entier de 0 à 15.
- `indent` : espaces d'indentation par niveau (défaut 2 ; 0 écrit tout sur une ligne). Entier de 0 à 10.

**Erreurs** : aucune.

**Exemple**

```ts
serializeDocument(document, { decimals: 4, indent: 0 }); // une ligne, au dixième de µm
```

### `stableStringify`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `serialize`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/serialize/stable-stringify/stable-stringify.ts`      |
| Tests          | `src/serialize/stable-stringify/stable-stringify.test.ts` |

**Signature**

```ts
function stableStringify(value: unknown, options: ISerializeOptions = {}): string;
```

**Description** : sérialise une valeur JSON de façon déterministe : clés des objets triées (ordre des unités de code), nombres arrondis à `decimals` décimales (−0 écrit 0), propriétés `undefined` omises. Deux valeurs égales donnent la même chaîne, quel que soit l'ordre de création de leurs clés : diffs lisibles et comparaison par égalité de chaînes.

**Paramètres**

- `value` : valeur : objets simples, tableaux, chaînes, nombres finis, booléens, `null`.
- `options` : décimales et indentation.

**Retour** : le texte JSON.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la valeur contient une fonction, un symbole, un `bigint`, `undefined` dans un tableau, un nombre non fini, un objet non simple (`Date`, `Map`, instance de classe) ou une référence circulaire, s'il dépasse 200 niveaux d'imbrication, ou si une option est hors limites.

**Exemple**

```ts
stableStringify({ b: 1, a: 0.1 + 0.2 }, { indent: 0 }); // '{"a":0.3,"b":1}'
```

## command

### `applyCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/apply-command/apply-command.ts`      |
| Tests          | `src/command/apply-command/apply-command.test.ts` |

**Signature**

```ts
function applyCommand(document: IShapeDocument, command: ShapeCommand): ICommandResult;
```

**Description** : applique une commande à un document, sans le modifier, et calcule la commande inverse. L'inverse est exact : la valeur précédente quand l'opération est réversible, sinon un instantané du contour (`SET_CONTOUR`) ou de la pièce (`RESTORE_PART`). Les insertions et suppressions d'ancres reportent les points nommés et plages de bord de la pièce (`remapLocation`). Chaque document produit reste cohérent : une commande qui créerait un identifiant en double, un ancrage impossible ou un cycle est refusée.

**Paramètres**

- `document` : document.
- `command` : commande.

**Retour** : le nouveau document et la commande inverse.

**Erreurs** : `ShapeError` `PART_NOT_FOUND`, `ANCHOR_NOT_FOUND`, `NAMED_POINT_NOT_FOUND` (pièce, ancre ou repère absent, ou point d'ancrage retiré) ; `DUPLICATE_ID` (identifiant de pièce ou d'ancre déjà utilisé) ; `INVALID_PLACEMENT` (cible absente, cycle, pièce ciblée supprimée) ; `INVALID_PATH` (tracé ouvert, ancre de trop à retirer) ; `INVALID_PARAMETER` (position d'insertion hors du segment) ; `INVALID_ARGUMENT` (index hors limites, grille ou valeur invalide, plage de bord absente).

**Exemple**

```ts
const { document: next, inverse } = applyCommand(document, {
  type: EShapeCommandType.MOVE_ANCHOR,
  partId: plate.id,
  anchorId: corner.id,
  position: vec2(0, 5),
});
```

### `applyCommands`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/apply-command/apply-command.ts`      |
| Tests          | `src/command/apply-command/apply-command.test.ts` |

**Signature**

```ts
function applyCommands(document: IShapeDocument, commands: readonly ShapeCommand[]): IShapeDocument;
```

**Description** : applique une suite de commandes dans l'ordre (rejeu d'un journal). Rejouer le même journal sur le même document donne toujours le même document.

**Paramètres**

- `document` : document de départ.
- `commands` : commandes.

**Retour** : le document final.

**Erreurs** : `ShapeError` Voir `applyCommand`.

**Exemple**

```ts
const restored = applyCommands(createDocument(), journal);
```

### `ICommandResult`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `command`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/command/command-result/command-result.ts`      |
| Tests          | `src/command/command-result/command-result.test.ts` |

**Signature**

```ts
interface ICommandResult {
  readonly document: IShapeDocument;
  readonly inverse: ShapeCommand;
}
```

**Description** : résultat de `applyCommand` : le nouveau document et la commande qui l'annule exactement.

**Membres**

- `document` : document modifié.
- `inverse` : commande qui, appliquée à `document`, rend le document d'origine.

**Erreurs** : aucune.

**Exemple**

```ts
const { document: next, inverse } = applyCommand(document, command);
applyCommand(next, inverse).document; // structurellement égal à document
```

### `EShapeCommandType`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `command`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                         |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/command/command-type/command-type.ts`      |
| Tests          | `src/command/command-type/command-type.test.ts` |

**Signature**

```ts
const EShapeCommandType = {
  SET_DISPLAY_UNIT: "set-display-unit",
  SET_GRID: "set-grid",
  SET_DOCUMENT_METADATA: "set-document-metadata",
  ADD_PART: "add-part",
  REMOVE_PART: "remove-part",
  MOVE_PART_IN_ORDER: "move-part-in-order",
  RENAME_PART: "rename-part",
  SET_PART_METADATA: "set-part-metadata",
  SET_PLACEMENT: "set-placement",
  SET_PART_LOCKED: "set-part-locked",
  SET_PART_VOLUME: "set-part-volume",
  SET_CONTOUR: "set-contour",
  MOVE_ANCHOR: "move-anchor",
  SET_HANDLE: "set-handle",
  SET_ANCHOR_KIND: "set-anchor-kind",
  SET_ANCHOR_LOCKED: "set-anchor-locked",
  INSERT_ANCHOR: "insert-anchor",
  REMOVE_ANCHOR: "remove-anchor",
  FILLET_CORNER: "fillet-corner",
  CHAMFER_CORNER: "chamfer-corner",
  SET_NAMED_POINT: "set-named-point",
  REMOVE_NAMED_POINT: "remove-named-point",
  SET_EDGE_RANGE: "set-edge-range",
  REMOVE_EDGE_RANGE: "remove-edge-range",
  SET_DIMENSION: "set-dimension",
  REMOVE_DIMENSION: "remove-dimension",
  SET_REFERENCE: "set-reference",
  REMOVE_REFERENCE: "remove-reference",
  SET_MATERIAL: "set-material",
  REMOVE_MATERIAL: "remove-material",
  SET_PART_APPEARANCE: "set-part-appearance",
  BATCH: "batch",
  RESTORE_PART: "restore-part",
} as const;
```

**Description** : types de commandes de modification d'un document (champ `type` de `ShapeCommand`). Toute modification d'un document passe par une commande sérialisable : elle peut être annulée (`undo`), rejouée, enregistrée dans un journal ou envoyée sur le réseau.

**Valeurs**

- `SET_DISPLAY_UNIT` (`"set-display-unit"`) : unité d'affichage du document.
- `SET_GRID` (`"set-grid"`) : grille du document.
- `SET_DOCUMENT_METADATA` (`"set-document-metadata"`) : métadonnées du document.
- `ADD_PART` (`"add-part"`) : ajout d'une pièce.
- `REMOVE_PART` (`"remove-part"`) : suppression d'une pièce (refusée si une autre pièce y est ancrée).
- `MOVE_PART_IN_ORDER` (`"move-part-in-order"`) : déplacement d'une pièce dans l'ordre de dessin.
- `RENAME_PART` (`"rename-part"`) : nom d'une pièce.
- `SET_PART_METADATA` (`"set-part-metadata"`) : métadonnées d'une pièce.
- `SET_PLACEMENT` (`"set-placement"`) : placement d'une pièce (refusé s'il crée un cycle).
- `SET_PART_LOCKED` (`"set-part-locked"`) : verrou d'une pièce dans l'éditeur.
- `SET_PART_VOLUME` (`"set-part-volume"`) : volume d'une pièce (épaisseur, profils de bord, loft), ou son retrait.
- `SET_CONTOUR` (`"set-contour"`) : contour d'une pièce : résultat de n'importe quelle opération d'édition.
- `MOVE_ANCHOR` (`"move-anchor"`) : déplacement d'une ancre.
- `SET_HANDLE` (`"set-handle"`) : poignée d'une ancre.
- `SET_ANCHOR_KIND` (`"set-anchor-kind"`) : type d'une ancre.
- `SET_ANCHOR_LOCKED` (`"set-anchor-locked"`) : verrou d'une ancre dans l'éditeur.
- `INSERT_ANCHOR` (`"insert-anchor"`) : insertion d'une ancre sans changer la forme.
- `REMOVE_ANCHOR` (`"remove-anchor"`) : suppression d'une ancre.
- `FILLET_CORNER` (`"fillet-corner"`) : congé : coin arrondi par un arc tangent.
- `CHAMFER_CORNER` (`"chamfer-corner"`) : chanfrein : coin coupé par une droite.
- `SET_NAMED_POINT` (`"set-named-point"`) : ajout ou remplacement (par nom) d'un point nommé.
- `REMOVE_NAMED_POINT` (`"remove-named-point"`) : suppression d'un point nommé (refusée s'il sert d'ancrage).
- `SET_EDGE_RANGE` (`"set-edge-range"`) : ajout ou remplacement (par nom) d'une plage de bord.
- `REMOVE_EDGE_RANGE` (`"remove-edge-range"`) : suppression d'une plage de bord.
- `SET_DIMENSION` (`"set-dimension"`) : ajout ou remplacement (par identifiant) d'une cote.
- `REMOVE_DIMENSION` (`"remove-dimension"`) : suppression d'une cote.
- `SET_REFERENCE` (`"set-reference"`) : ajout ou remplacement (par identifiant) d'un calque de référence.
- `REMOVE_REFERENCE` (`"remove-reference"`) : suppression d'un calque de référence.
- `SET_MATERIAL` (`"set-material"`) : ajout ou remplacement (par identifiant) d'un matériau du document.
- `REMOVE_MATERIAL` (`"remove-material"`) : suppression d'un matériau inutilisé.
- `SET_PART_APPEARANCE` (`"set-part-appearance"`) : apparence d'une pièce (matériaux, motifs) : ajout, remplacement ou retrait.
- `BATCH` (`"batch"`) : suite de commandes appliquées et annulées ensemble.
- `RESTORE_PART` (`"restore-part"`) : remplacement d'une pièce par un instantané (inverse exact des opérations non réversibles).

**Erreurs** : aucune.

**Exemple**

```ts
const move: ShapeCommand = {
  type: EShapeCommandType.MOVE_ANCHOR,
  partId: blade.id,
  anchorId: tip.id,
  position: vec2(210, 12),
};
```

### `ISetDisplayUnitCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetDisplayUnitCommand {
  readonly type: typeof EShapeCommandType.SET_DISPLAY_UNIT;
  readonly unit: ELengthUnit;
}
```

**Description** : change l'unité d'affichage du document.

**Membres**

- `type` : type de la commande.
- `unit` : nouvelle unité.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetDisplayUnitCommand = {
  type: EShapeCommandType.SET_DISPLAY_UNIT,
  unit: ELengthUnit.INCH,
};
```

### `ISetGridCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetGridCommand {
  readonly type: typeof EShapeCommandType.SET_GRID;
  readonly grid: IGridSettings;
}
```

**Description** : change la grille du document.

**Membres**

- `type` : type de la commande.
- `grid` : nouvelle grille.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetGridCommand = {
  type: EShapeCommandType.SET_GRID,
  grid: { spacing: 5, subdivisions: 5 },
};
```

### `ISetDocumentMetadataCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetDocumentMetadataCommand {
  readonly type: typeof EShapeCommandType.SET_DOCUMENT_METADATA;
  readonly metadata: Readonly<Record<string, unknown>>;
}
```

**Description** : remplace les métadonnées du document.

**Membres**

- `type` : type de la commande.
- `metadata` : nouvelles métadonnées (valeurs JSON).

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetDocumentMetadataCommand = {
  type: EShapeCommandType.SET_DOCUMENT_METADATA,
  metadata: { client: "atelier" },
};
```

### `IAddPartCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IAddPartCommand {
  readonly type: typeof EShapeCommandType.ADD_PART;
  readonly part: IPart;
  readonly index?: number;
}
```

**Description** : ajoute une pièce, à la fin de l'ordre de dessin ou à `index`.

**Membres**

- `type` : type de la commande.
- `part` : pièce à ajouter (identifiant unique dans le document).
- `index` : position dans l'ordre de dessin (défaut : au-dessus des autres).

**Erreurs** : aucune.

**Exemple**

```ts
const command: IAddPartCommand = {
  type: EShapeCommandType.ADD_PART,
  part: createPart(contour, { name: "Plaque" }),
};
```

### `IRemovePartCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRemovePartCommand {
  readonly type: typeof EShapeCommandType.REMOVE_PART;
  readonly partId: string;
}
```

**Description** : supprime une pièce. Refusée si une autre pièce y est ancrée.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRemovePartCommand = { type: EShapeCommandType.REMOVE_PART, partId: plate.id };
```

### `IMovePartInOrderCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IMovePartInOrderCommand {
  readonly type: typeof EShapeCommandType.MOVE_PART_IN_ORDER;
  readonly partId: string;
  readonly index: number;
}
```

**Description** : déplace une pièce dans l'ordre de dessin.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `index` : nouvelle position (0 : tout en dessous).

**Erreurs** : aucune.

**Exemple**

```ts
const command: IMovePartInOrderCommand = {
  type: EShapeCommandType.MOVE_PART_IN_ORDER,
  partId: plate.id,
  index: 0,
};
```

### `IRenamePartCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRenamePartCommand {
  readonly type: typeof EShapeCommandType.RENAME_PART;
  readonly partId: string;
  readonly name: string;
}
```

**Description** : renomme une pièce.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `name` : nouveau nom.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRenamePartCommand = {
  type: EShapeCommandType.RENAME_PART,
  partId: plate.id,
  name: "Plaque avant",
};
```

### `ISetPartMetadataCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetPartMetadataCommand {
  readonly type: typeof EShapeCommandType.SET_PART_METADATA;
  readonly partId: string;
  readonly metadata: Readonly<Record<string, unknown>>;
}
```

**Description** : remplace les métadonnées d'une pièce.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `metadata` : nouvelles métadonnées (valeurs JSON).

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetPartMetadataCommand = {
  type: EShapeCommandType.SET_PART_METADATA,
  partId: plate.id,
  metadata: { essence: "noyer" },
};
```

### `ISetPlacementCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetPlacementCommand {
  readonly type: typeof EShapeCommandType.SET_PLACEMENT;
  readonly partId: string;
  readonly placement: Placement;
}
```

**Description** : change le placement d'une pièce. Refusée si l'ancrage vise une pièce ou un point absent, ou crée un cycle.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `placement` : nouveau placement.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetPlacementCommand = {
  type: EShapeCommandType.SET_PLACEMENT,
  partId: plate.id,
  placement: freePlacement(vec2(50, 0)),
};
```

### `ISetContourCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetContourCommand {
  readonly type: typeof EShapeCommandType.SET_CONTOUR;
  readonly partId: string;
  readonly contour: IContour;
}
```

**Description** : remplace le contour d'une pièce : enregistre le résultat de n'importe quelle opération d'édition (`offsetContour`, `scaleToSize`, `mirrorComplete`…). Les repères de la pièce sont gardés tels quels.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `contour` : nouveau contour.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetContourCommand = {
  type: EShapeCommandType.SET_CONTOUR,
  partId: plate.id,
  contour: scaleToSize(plate.contour, { axis: EAxis.X, size: 210 }),
};
```

### `IMoveAnchorCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IMoveAnchorCommand {
  readonly type: typeof EShapeCommandType.MOVE_ANCHOR;
  readonly partId: string;
  readonly anchorId: string;
  readonly position: IVec2;
}
```

**Description** : déplace une ancre (voir `moveAnchor`).

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `anchorId` : identifiant de l'ancre.
- `position` : nouvelle position (repère local de la pièce, mm).

**Erreurs** : aucune.

**Exemple**

```ts
const command: IMoveAnchorCommand = {
  type: EShapeCommandType.MOVE_ANCHOR,
  partId: plate.id,
  anchorId: corner.id,
  position: vec2(0, 5),
};
```

### `ISetHandleCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetHandleCommand {
  readonly type: typeof EShapeCommandType.SET_HANDLE;
  readonly partId: string;
  readonly anchorId: string;
  readonly side: EHandleSide;
  readonly handle: IVec2;
}
```

**Description** : change une poignée d'une ancre (voir `setHandle`).

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `anchorId` : identifiant de l'ancre.
- `side` : poignée modifiée.
- `handle` : nouvelle poignée, relative à l'ancre (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetHandleCommand = {
  type: EShapeCommandType.SET_HANDLE,
  partId: plate.id,
  anchorId: corner.id,
  side: EHandleSide.OUT,
  handle: vec2(5, 0),
};
```

### `ISetAnchorKindCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetAnchorKindCommand {
  readonly type: typeof EShapeCommandType.SET_ANCHOR_KIND;
  readonly partId: string;
  readonly anchorId: string;
  readonly kind: EAnchorKind;
}
```

**Description** : change le type d'une ancre (voir `setAnchorKind`).

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `anchorId` : identifiant de l'ancre.
- `kind` : nouveau type.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetAnchorKindCommand = {
  type: EShapeCommandType.SET_ANCHOR_KIND,
  partId: plate.id,
  anchorId: corner.id,
  kind: EAnchorKind.SMOOTH,
};
```

### `IInsertAnchorCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IInsertAnchorCommand {
  readonly type: typeof EShapeCommandType.INSERT_ANCHOR;
  readonly partId: string;
  readonly location: IPathLocation;
  readonly anchorId: string;
}
```

**Description** : insère une ancre sans changer la forme (voir `insertAnchor`). L'identifiant de la nouvelle ancre est dans la commande, pour qu'un rejeu donne le même document.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `location` : position d'insertion.
- `anchorId` : identifiant de la nouvelle ancre (unique dans le contour).

**Erreurs** : aucune.

**Exemple**

```ts
const command: IInsertAnchorCommand = {
  type: EShapeCommandType.INSERT_ANCHOR,
  partId: plate.id,
  location: { anchorId: corner.id, t: 0.5 },
  anchorId: crypto.randomUUID(),
};
```

### `IRemoveAnchorCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRemoveAnchorCommand {
  readonly type: typeof EShapeCommandType.REMOVE_ANCHOR;
  readonly partId: string;
  readonly anchorId: string;
}
```

**Description** : supprime une ancre (voir `removeAnchor`). Les repères dont la position disparaît sont retirés.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `anchorId` : identifiant de l'ancre.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRemoveAnchorCommand = {
  type: EShapeCommandType.REMOVE_ANCHOR,
  partId: plate.id,
  anchorId: corner.id,
};
```

### `ISetNamedPointCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetNamedPointCommand {
  readonly type: typeof EShapeCommandType.SET_NAMED_POINT;
  readonly partId: string;
  readonly point: INamedPoint;
}
```

**Description** : ajoute un point nommé, ou remplace celui qui porte le même nom.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `point` : point nommé.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetNamedPointCommand = {
  type: EShapeCommandType.SET_NAMED_POINT,
  partId: blade.id,
  point: { name: "junction", location: { anchorId: heel.id, t: 0 } },
};
```

### `IRemoveNamedPointCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRemoveNamedPointCommand {
  readonly type: typeof EShapeCommandType.REMOVE_NAMED_POINT;
  readonly partId: string;
  readonly name: string;
}
```

**Description** : supprime un point nommé. Refusée si un ancrage l'utilise.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `name` : nom du point.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRemoveNamedPointCommand = {
  type: EShapeCommandType.REMOVE_NAMED_POINT,
  partId: blade.id,
  name: "junction",
};
```

### `ISetEdgeRangeCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetEdgeRangeCommand {
  readonly type: typeof EShapeCommandType.SET_EDGE_RANGE;
  readonly partId: string;
  readonly range: IEdgeRange;
}
```

**Description** : ajoute une plage de bord, ou remplace celle qui porte le même nom.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `range` : plage de bord.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetEdgeRangeCommand = {
  type: EShapeCommandType.SET_EDGE_RANGE,
  partId: blade.id,
  range: { name: "tranchant", start, end },
};
```

### `IRemoveEdgeRangeCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRemoveEdgeRangeCommand {
  readonly type: typeof EShapeCommandType.REMOVE_EDGE_RANGE;
  readonly partId: string;
  readonly name: string;
}
```

**Description** : supprime une plage de bord.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `name` : nom de la plage.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRemoveEdgeRangeCommand = {
  type: EShapeCommandType.REMOVE_EDGE_RANGE,
  partId: blade.id,
  name: "tranchant",
};
```

### `IBatchCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IBatchCommand {
  readonly type: typeof EShapeCommandType.BATCH;
  readonly commands: readonly ShapeCommand[];
}
```

**Description** : applique une suite de commandes dans l'ordre ; elles sont annulées ensemble. Si l'une échoue, aucune n'est appliquée.

**Membres**

- `type` : type de la commande.
- `commands` : commandes, dans l'ordre d'application.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IBatchCommand = { type: EShapeCommandType.BATCH, commands: [rename, move] };
```

### `ISetPartLockedCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetPartLockedCommand {
  readonly type: typeof EShapeCommandType.SET_PART_LOCKED;
  readonly partId: string;
  readonly locked: boolean;
}
```

**Description** : verrouille ou déverrouille une pièce dans l'éditeur.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `locked` : nouvel état du verrou.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetPartLockedCommand = {
  type: EShapeCommandType.SET_PART_LOCKED,
  partId: plate.id,
  locked: true,
};
```

### `ISetPartVolumeCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetPartVolumeCommand {
  readonly type: typeof EShapeCommandType.SET_PART_VOLUME;
  readonly partId: string;
  readonly volume?: PartVolume;
}
```

**Description** : donne un volume à une pièce, le remplace, ou le retire (`volume` absent : la pièce redevient plane).

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `volume` : nouveau volume ; absent : retire le volume.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetPartVolumeCommand = {
  type: EShapeCommandType.SET_PART_VOLUME,
  partId: plate.id,
  volume: createExtrusion(6),
};
```

### `ISetAnchorLockedCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetAnchorLockedCommand {
  readonly type: typeof EShapeCommandType.SET_ANCHOR_LOCKED;
  readonly partId: string;
  readonly anchorId: string;
  readonly locked: boolean;
}
```

**Description** : verrouille ou déverrouille une ancre dans l'éditeur : une ancre verrouillée reste sélectionnable, mais l'éditeur ne la déplace plus, ne la supprime plus et ne change plus ses poignées (le déplacement de la pièce entière reste possible). Comme le verrou d'une pièce, il guide l'édition et ne bloque pas les commandes appliquées directement.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `anchorId` : identifiant de l'ancre.
- `locked` : nouvel état du verrou.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetAnchorLockedCommand = {
  type: EShapeCommandType.SET_ANCHOR_LOCKED,
  partId: plate.id,
  anchorId: corner.id,
  locked: true,
};
```

### `ISetDimensionCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetDimensionCommand {
  readonly type: typeof EShapeCommandType.SET_DIMENSION;
  readonly dimension: Dimension;
  readonly index?: number;
}
```

**Description** : ajoute une cote, ou remplace celle de même identifiant (à sa place). Refusée si la cote vise une pièce absente.

**Membres**

- `type` : type de la commande.
- `dimension` : cote.
- `index` : position d'une nouvelle cote dans la liste (défaut : à la fin) ; ignorée pour un remplacement.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetDimensionCommand = { type: EShapeCommandType.SET_DIMENSION, dimension: width };
```

### `IRemoveDimensionCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRemoveDimensionCommand {
  readonly type: typeof EShapeCommandType.REMOVE_DIMENSION;
  readonly dimensionId: string;
}
```

**Description** : supprime une cote.

**Membres**

- `type` : type de la commande.
- `dimensionId` : identifiant de la cote.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRemoveDimensionCommand = {
  type: EShapeCommandType.REMOVE_DIMENSION,
  dimensionId: "largeur",
};
```

### `ISetReferenceCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetReferenceCommand {
  readonly type: typeof EShapeCommandType.SET_REFERENCE;
  readonly reference: IReferenceImage;
  readonly index?: number;
}
```

**Description** : ajoute un calque de référence, ou remplace celui de même identifiant (à sa place).

**Membres**

- `type` : type de la commande.
- `reference` : calque.
- `index` : position d'un nouveau calque dans la liste (défaut : au-dessus des autres) ; ignorée pour un remplacement.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetReferenceCommand = {
  type: EShapeCommandType.SET_REFERENCE,
  reference: calibrated,
};
```

### `IRemoveReferenceCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRemoveReferenceCommand {
  readonly type: typeof EShapeCommandType.REMOVE_REFERENCE;
  readonly referenceId: string;
}
```

**Description** : supprime un calque de référence.

**Membres**

- `type` : type de la commande.
- `referenceId` : identifiant du calque.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRemoveReferenceCommand = {
  type: EShapeCommandType.REMOVE_REFERENCE,
  referenceId: photo.id,
};
```

### `IRestorePartCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRestorePartCommand {
  readonly type: typeof EShapeCommandType.RESTORE_PART;
  readonly part: IPart;
}
```

**Description** : remplace une pièce existante par un instantané de même identifiant : l'inverse exact des opérations qu'on ne sait pas défaire autrement (suppression d'ancre, changement de repères).

**Membres**

- `type` : type de la commande.
- `part` : instantané de la pièce.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRestorePartCommand = { type: EShapeCommandType.RESTORE_PART, part: savedPart };
```

### `ISetMaterialCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetMaterialCommand {
  readonly type: typeof EShapeCommandType.SET_MATERIAL;
  readonly material: IMaterial;
  readonly index?: number;
}
```

**Description** : ajoute un matériau au document, ou remplace celui de même identifiant (à sa place). Les pièces le désignent ensuite par son identifiant (`SET_PART_APPEARANCE`).

**Membres**

- `type` : type de la commande.
- `material` : matériau, revérifié par `createMaterial`.
- `index` : position d'un nouveau matériau dans la liste (défaut : à la fin) ; ignorée pour un remplacement.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetMaterialCommand = { type: EShapeCommandType.SET_MATERIAL, material: walnut };
```

### `IRemoveMaterialCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IRemoveMaterialCommand {
  readonly type: typeof EShapeCommandType.REMOVE_MATERIAL;
  readonly materialId: string;
}
```

**Description** : retire un matériau du document ; refusé tant qu'une pièce ou un motif l'utilise.

**Membres**

- `type` : type de la commande.
- `materialId` : identifiant du matériau.

**Erreurs** : aucune.

**Exemple**

```ts
const command: IRemoveMaterialCommand = {
  type: EShapeCommandType.REMOVE_MATERIAL,
  materialId: "noyer",
};
```

### `ISetPartAppearanceCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface ISetPartAppearanceCommand {
  readonly type: typeof EShapeCommandType.SET_PART_APPEARANCE;
  readonly partId: string;
  readonly appearance?: IPartAppearance;
}
```

**Description** : donne une apparence à une pièce (matériaux, motifs de surface), la remplace, ou la retire (`appearance` absente : matériaux d'aperçu).

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `appearance` : nouvelle apparence ; absente : retire l'apparence.

**Erreurs** : aucune.

**Exemple**

```ts
const command: ISetPartAppearanceCommand = {
  type: EShapeCommandType.SET_PART_APPEARANCE,
  partId: plate.id,
  appearance: { materialId: "noyer", zoneMaterials: {}, patterns: [] },
};
```

### `ShapeCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
type ShapeCommand =
  | ISetDisplayUnitCommand
  | ISetGridCommand
  | ISetDocumentMetadataCommand
  | IAddPartCommand
  | IRemovePartCommand
  | IMovePartInOrderCommand
  | IRenamePartCommand
  | ISetPartMetadataCommand
  | ISetPlacementCommand
  | ISetPartLockedCommand
  | ISetPartVolumeCommand
  | ISetAnchorLockedCommand
  | ISetContourCommand
  | IMoveAnchorCommand
  | ISetHandleCommand
  | ISetAnchorKindCommand
  | IInsertAnchorCommand
  | IRemoveAnchorCommand
  | IFilletCornerCommand
  | IChamferCornerCommand
  | ISetNamedPointCommand
  | IRemoveNamedPointCommand
  | ISetEdgeRangeCommand
  | IRemoveEdgeRangeCommand
  | ISetDimensionCommand
  | IRemoveDimensionCommand
  | ISetReferenceCommand
  | IRemoveReferenceCommand
  | ISetMaterialCommand
  | IRemoveMaterialCommand
  | ISetPartAppearanceCommand
  | IBatchCommand
  | IRestorePartCommand;
```

**Description** : commande de modification d'un document : union discriminée par `type` (`EShapeCommandType`). Une commande est un objet JSON (sérialisable par `stableStringify`, validable par `shapeCommandSchema`) qui contient tout ce qu'il faut pour être rejouée à l'identique ; `applyCommand` l'applique et calcule son inverse.

**Erreurs** : aucune.

**Exemple**

```ts
const commands: ShapeCommand[] = [
  { type: EShapeCommandType.RENAME_PART, partId: plate.id, name: "Plaque" },
  {
    type: EShapeCommandType.MOVE_ANCHOR,
    partId: plate.id,
    anchorId: corner.id,
    position: vec2(0, 5),
  },
];
```

### `IFilletCornerCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.2.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IFilletCornerCommand {
  readonly type: typeof EShapeCommandType.FILLET_CORNER;
  readonly partId: string;
  readonly anchorId: string;
  readonly radius: number;
}
```

**Description** : arrondit un coin par un arc tangent à ses côtés (`filletCorner`) : les repères et les cotes suivent. Les ancres créées tirent leur identifiant de celui du coin, pour qu'un journal rejoué donne le même document.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `anchorId` : ancre du coin.
- `radius` : rayon de l'arc (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const command: IFilletCornerCommand = {
  type: EShapeCommandType.FILLET_CORNER,
  partId,
  anchorId,
  radius: 3,
};
```

### `IChamferCornerCommand`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `command`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.2.0                                             |
| Source         | `src/command/shape-command/shape-command.ts`      |
| Tests          | `src/command/shape-command/shape-command.test.ts` |

**Signature**

```ts
interface IChamferCornerCommand {
  readonly type: typeof EShapeCommandType.CHAMFER_CORNER;
  readonly partId: string;
  readonly anchorId: string;
  readonly distance: number;
}
```

**Description** : coupe un coin par une droite (`chamferCorner`) : les repères et les cotes suivent.

**Membres**

- `type` : type de la commande.
- `partId` : identifiant de la pièce.
- `anchorId` : ancre du coin.
- `distance` : distance du coin à chaque extrémité du chanfrein (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const command: IChamferCornerCommand = {
  type: EShapeCommandType.CHAMFER_CORNER,
  partId,
  anchorId,
  distance: 2,
};
```

## history

### `closeGroup`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `history`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                       |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/history/close-group/close-group.ts`      |
| Tests          | `src/history/close-group/close-group.test.ts` |

**Signature**

```ts
function closeGroup(history: IHistory): IHistory;
```

**Description** : termine le groupe ouvert : la prochaine commande ouvre une nouvelle entrée, même si elle porte le même groupe. À appeler à la fin d'un geste (relâchement d'un glisser).

**Paramètres**

- `history` : historique.

**Retour** : l'historique au groupe fermé (le même objet s'il n'y en avait pas).

**Erreurs** : aucune.

**Exemple**

```ts
state = { ...state, history: closeGroup(state.history) };
```

### `createEditorState`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `history`                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                       |
| Statut         | stable                                                        |
| Depuis         | 0.1.0                                                         |
| Source         | `src/history/create-editor-state/create-editor-state.ts`      |
| Tests          | `src/history/create-editor-state/create-editor-state.test.ts` |

**Signature**

```ts
function createEditorState(document: IShapeDocument, options: IHistoryOptions = {}): IEditorState;
```

**Description** : crée l'état d'un éditeur : le document, avec un historique vide.

**Paramètres**

- `document` : document de départ.
- `options` : nombre maximal d'entrées annulables (voir `createHistory`).

**Retour** : l'état.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la limite n'est pas un entier ≥ 1.

**Exemple**

```ts
let state = createEditorState(createDocument({ parts: [plate] }));
```

### `DEFAULT_HISTORY_LIMIT`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `history`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/history/create-history/create-history.ts`      |
| Tests          | `src/history/create-history/create-history.test.ts` |

**Signature**

```ts
const DEFAULT_HISTORY_LIMIT = 100;
```

**Description** : nombre d'entrées gardées par défaut dans un historique.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
createHistory().limit === DEFAULT_HISTORY_LIMIT; // true
```

### `IHistoryOptions`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `history`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/history/create-history/create-history.ts`      |
| Tests          | `src/history/create-history/create-history.test.ts` |

**Signature**

```ts
interface IHistoryOptions {
  readonly limit?: number;
}
```

**Description** : options de `createHistory` et de `createEditorState`.

**Membres**

- `limit` : nombre maximal d'entrées annulables, entier ≥ 1 (défaut : `DEFAULT_HISTORY_LIMIT`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IHistoryOptions = { limit: 50 };
```

### `createHistory`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `history`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/history/create-history/create-history.ts`      |
| Tests          | `src/history/create-history/create-history.test.ts` |

**Signature**

```ts
function createHistory(options: IHistoryOptions = {}): IHistory;
```

**Description** : crée un historique vide.

**Paramètres**

- `options` : nombre maximal d'entrées annulables.

**Retour** : l'historique.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la limite n'est pas un entier ≥ 1.

**Exemple**

```ts
const history = createHistory({ limit: 50 });
```

### `IEditorState`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `history`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                         |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/history/editor-state/editor-state.ts`      |
| Tests          | `src/history/editor-state/editor-state.test.ts` |

**Signature**

```ts
interface IEditorState {
  readonly document: IShapeDocument;
  readonly history: IHistory;
}
```

**Description** : état d'un éditeur : le document courant et son historique, que `execute`, `undo` et `redo` font évoluer ensemble.

**Membres**

- `document` : document courant.
- `history` : historique des gestes appliqués au document.

**Erreurs** : aucune.

**Exemple**

```ts
let state: IEditorState = createEditorState(createDocument());
state = execute(state, command);
```

### `IExecuteOptions`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `history`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/history/execute-options/execute-options.ts`      |
| Tests          | `src/history/execute-options/execute-options.test.ts` |

**Signature**

```ts
interface IExecuteOptions {
  readonly group?: string;
  readonly label?: string;
}
```

**Description** : options de `execute`.

**Membres**

- `group` : regroupe la commande avec l'entrée la plus récente si elle porte le même groupe encore ouvert (un glisser = une entrée). Dans un groupe, les commandes successives de même type et même cible fusionnent (seule la dernière est gardée, avec le premier inverse) pour qu'un long glisser reste léger ; de même pour des lots qui visent les mêmes cibles.
- `label` : libellé affichable de l'entrée (celui de la première commande du groupe est gardé).

**Erreurs** : aucune.

**Exemple**

```ts
// Chaque mouvement d'un glisser rejoint la même entrée.
state = execute(state, move, { group: dragId, label: "Déplacer l'ancre" });
```

### `execute`

| Champ          | Valeur                                |
| -------------- | ------------------------------------- |
| Catégorie      | `history`                             |
| Point d'entrée | `@etiennea20/adr-shape`               |
| Statut         | stable                                |
| Depuis         | 0.1.0                                 |
| Source         | `src/history/execute/execute.ts`      |
| Tests          | `src/history/execute/execute.test.ts` |

**Signature**

```ts
function execute(
  state: IEditorState,
  command: ShapeCommand,
  options: IExecuteOptions = {},
): IEditorState;
```

**Description** : applique une commande au document de l'éditeur et l'enregistre dans l'historique. La commande rejoint l'entrée la plus récente si les deux portent le même groupe encore ouvert (`IExecuteOptions.group`) ; sinon elle ouvre une entrée, ce qui ferme le groupe précédent. Les entrées rétablissables sont oubliées et seules les `limit` plus récentes restent annulables.

**Paramètres**

- `state` : état de l'éditeur.
- `command` : commande.
- `options` : groupe et libellé de l'entrée.

**Retour** : le nouvel état.

**Erreurs** : `ShapeError` Toute erreur de `applyCommand` ; l'état n'est alors pas modifié.

**Exemple**

```ts
state = execute(
  state,
  { type: EShapeCommandType.MOVE_ANCHOR, partId, anchorId, position },
  { group: dragId, label: "Déplacer l'ancre" },
);
```

### `IHistoryEntry`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `history`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/history/history-entry/history-entry.ts`      |
| Tests          | `src/history/history-entry/history-entry.test.ts` |

**Signature**

```ts
interface IHistoryEntry {
  readonly commands: readonly ShapeCommand[];
  readonly inverses: readonly ShapeCommand[];
  readonly group?: string;
  readonly label?: string;
}
```

**Description** : entrée de l'historique : un geste de l'utilisateur (un clic, un glisser complet), formé d'une ou plusieurs commandes annulées ensemble.

**Membres**

- `commands` : commandes appliquées, dans l'ordre (rejouées par `redo`).
- `inverses` : commandes inverses, dans l'ordre d'annulation (appliquées par `undo`).
- `group` : groupe encore ouvert : la prochaine commande du même groupe rejoint cette entrée. Seule l'entrée la plus récente peut le porter (voir `closeGroup`).
- `label` : libellé affichable (« Déplacer l'ancre »).

**Erreurs** : aucune.

**Exemple**

```ts
const entry: IHistoryEntry = {
  commands: [rename],
  inverses: [applyCommand(document, rename).inverse],
  label: "Renommer la pièce",
};
```

### `IHistory`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `history`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/history/history-entry/history-entry.ts`      |
| Tests          | `src/history/history-entry/history-entry.test.ts` |

**Signature**

```ts
interface IHistory {
  readonly past: readonly IHistoryEntry[];
  readonly future: readonly IHistoryEntry[];
  readonly limit: number;
}
```

**Description** : historique annuler / refaire, immuable et sérialisable (`stableStringify`) : une application peut le sauvegarder avec un brouillon.

**Membres**

- `past` : entrées annulables, de la plus ancienne à la plus récente.
- `future` : entrées rétablissables, de la prochaine à rétablir à la plus lointaine.
- `limit` : nombre maximal d'entrées gardées dans `past` (les plus anciennes sont oubliées).

**Erreurs** : aucune.

**Exemple**

```ts
const history: IHistory = createHistory({ limit: 50 });
history.past.length; // 0
```

### `canUndo`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `history`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/history/history-status/history-status.ts`      |
| Tests          | `src/history/history-status/history-status.test.ts` |

**Signature**

```ts
function canUndo(history: IHistory): boolean;
```

**Description** : indique si une entrée peut être annulée (pour activer le bouton « Annuler »).

**Paramètres**

- `history` : historique.

**Retour** : `true` si `past` n'est pas vide.

**Erreurs** : aucune.

**Exemple**

```ts
canUndo(state.history); // false juste après createEditorState
```

### `canRedo`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `history`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/history/history-status/history-status.ts`      |
| Tests          | `src/history/history-status/history-status.test.ts` |

**Signature**

```ts
function canRedo(history: IHistory): boolean;
```

**Description** : indique si une entrée peut être rétablie (pour activer le bouton « Rétablir »). Toute nouvelle commande vide les entrées rétablissables.

**Paramètres**

- `history` : historique.

**Retour** : `true` si `future` n'est pas vide.

**Erreurs** : aucune.

**Exemple**

```ts
canRedo(undo(execute(state, command)).history); // true
```

### `redo`

| Champ          | Valeur                          |
| -------------- | ------------------------------- |
| Catégorie      | `history`                       |
| Point d'entrée | `@etiennea20/adr-shape`         |
| Statut         | stable                          |
| Depuis         | 0.1.0                           |
| Source         | `src/history/redo/redo.ts`      |
| Tests          | `src/history/redo/redo.test.ts` |

**Signature**

```ts
function redo(state: IEditorState): IEditorState;
```

**Description** : rétablit la dernière entrée annulée : ses commandes sont rejouées et elle redevient annulable.

**Paramètres**

- `state` : état de l'éditeur.

**Retour** : le nouvel état, ou `state` lui-même s'il n'y a rien à rétablir.

**Erreurs** : `ShapeError` Toute erreur de `applyCommand`, si l'historique ne correspond pas au document (état modifié hors de `execute`).

**Exemple**

```ts
if (canRedo(state.history)) state = redo(state);
```

### `undo`

| Champ          | Valeur                          |
| -------------- | ------------------------------- |
| Catégorie      | `history`                       |
| Point d'entrée | `@etiennea20/adr-shape`         |
| Statut         | stable                          |
| Depuis         | 0.1.0                           |
| Source         | `src/history/undo/undo.ts`      |
| Tests          | `src/history/undo/undo.test.ts` |

**Signature**

```ts
function undo(state: IEditorState): IEditorState;
```

**Description** : annule l'entrée la plus récente : ses inverses sont appliqués et elle passe dans les entrées rétablissables.

**Paramètres**

- `state` : état de l'éditeur.

**Retour** : le nouvel état, ou `state` lui-même s'il n'y a rien à annuler.

**Erreurs** : `ShapeError` Toute erreur de `applyCommand`, si l'historique ne correspond pas au document (état modifié hors de `execute`).

**Exemple**

```ts
if (canUndo(state.history)) state = undo(state);
```

## selection

### `deleteSelectionCommand`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                                   |
| Statut         | stable                                                                    |
| Depuis         | 0.1.0                                                                     |
| Source         | `src/selection/delete-selection-command/delete-selection-command.ts`      |
| Tests          | `src/selection/delete-selection-command/delete-selection-command.test.ts` |

**Signature**

```ts
function deleteSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
): ShapeCommand | undefined;
```

**Description** : commande qui supprime la sélection : les poignées sélectionnées sont rentrées (ramenées sur leur ancre, `SET_HANDLE`), puis les ancres sont retirées (`REMOVE_ANCHOR`), puis les pièces (`REMOVE_PART`, qui retire aussi leurs cotes). Les segments ne se suppriment pas (un contour reste fermé) ; les pièces et ancres verrouillées et les éléments disparus sont ignorés.

**Paramètres**

- `document` : document.
- `selection` : sélection.

**Retour** : la commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien n'est à supprimer. Son application lève `INVALID_PATH` si un tracé garderait trop peu d'ancres.

**Erreurs** : `ShapeError` Voir `resolvePlacements`.

**Exemple**

```ts
const command = deleteSelectionCommand(document, selection); // touche Suppr
if (command) state = execute(state, command);
```

### `IDuplicateSelectionOptions`

| Champ          | Valeur                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                                         |
| Statut         | stable                                                                          |
| Depuis         | 0.1.0                                                                           |
| Source         | `src/selection/duplicate-selection-command/duplicate-selection-command.ts`      |
| Tests          | `src/selection/duplicate-selection-command/duplicate-selection-command.test.ts` |

**Signature**

```ts
interface IDuplicateSelectionOptions extends IIdOptions {
  readonly offset?: IVec2;
}
```

**Description** : options de `duplicateSelectionCommand`.

**Membres**

- `offset` : décalage des copies dans le document (mm, défaut (10, -10)).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IDuplicateSelectionOptions = { offset: vec2(0, 0), createId: nextId };
```

### `duplicateSelectionCommand`

| Champ          | Valeur                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                                         |
| Statut         | stable                                                                          |
| Depuis         | 0.1.0                                                                           |
| Source         | `src/selection/duplicate-selection-command/duplicate-selection-command.ts`      |
| Tests          | `src/selection/duplicate-selection-command/duplicate-selection-command.test.ts` |

**Signature**

```ts
function duplicateSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  options: IDuplicateSelectionOptions = {},
): ShapeCommand | undefined;
```

**Description** : commande qui duplique les pièces sélectionnées (`ADD_PART`, à la fin du document) : chaque copie reçoit un nouvel identifiant, le nom « … (copie) », est déverrouillée et placée librement là où l'original est dessiné, décalée de `offset` (une pièce ancrée devient libre). Les ancres, segments et poignées sélectionnés sont ignorés, comme les cotes.

**Paramètres**

- `document` : document.
- `selection` : sélection.
- `options` : décalage et générateur d'identifiants.

**Retour** : la commande (un `BATCH` s'il y en a plusieurs), ou `undefined` sans pièce sélectionnée.

**Erreurs** : `ShapeError` Voir `resolvePlacements`.

**Exemple**

```ts
const command = duplicateSelectionCommand(document, selection); // Ctrl+D
if (command) state = execute(state, command);
```

### `EMPTY_SELECTION`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/selection/empty-selection/empty-selection.ts`      |
| Tests          | `src/selection/empty-selection/empty-selection.test.ts` |

**Signature**

```ts
const EMPTY_SELECTION: Selection = Object.freeze([]);
```

**Description** : sélection vide, partagée : comparer à cette constante évite un rendu React inutile.

**Valeurs**

**Erreurs** : aucune.

**Exemple**

```ts
setSelection(EMPTY_SELECTION);
```

### `IHit`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `selection`                               |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/selection/hit-test/hit-test.ts`      |
| Tests          | `src/selection/hit-test/hit-test.test.ts` |

**Signature**

```ts
interface IHit {
  readonly item: SelectionItem;
  readonly location?: IPathLocation;
  readonly point: IVec2;
}
```

**Description** : élément atteint par un pointeur.

**Membres**

- `item` : élément atteint.
- `location` : position sur le tracé, pour un segment (insertion d'ancre au double-clic).
- `point` : point atteint dans le document (mm) : poignée, ancre, point du segment ou pointeur.

**Erreurs** : aucune.

**Exemple**

```ts
const hit = hitTest(document, pointer, { tolerance: 6 / zoom });
if (hit) setSelection([hit.item]);
```

### `IHitTestOptions`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `selection`                               |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/selection/hit-test/hit-test.ts`      |
| Tests          | `src/selection/hit-test/hit-test.test.ts` |

**Signature**

```ts
interface IHitTestOptions {
  readonly tolerance: number;
  readonly selection?: Selection;
  readonly kinds?: readonly ESelectionKind[];
}
```

**Description** : options de `hitTest`.

**Membres**

- `tolerance` : rayon d'atteinte (mm) : en général un rayon en pixels divisé par le zoom.
- `selection` : sélection courante : seules les poignées des ancres sélectionnées sont atteignables.
- `kinds` : types atteignables (défaut : tous), selon l'outil actif.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IHitTestOptions = { tolerance: 6 / zoom, selection, kinds: [ESelectionKind.PART] };
```

### `hitTest`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `selection`                               |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/selection/hit-test/hit-test.ts`      |
| Tests          | `src/selection/hit-test/hit-test.test.ts` |

**Signature**

```ts
function hitTest(
  document: IShapeDocument,
  point: IVec2,
  options: IHitTestOptions,
): IHit | undefined;
```

**Description** : élément sous le pointeur, dans l'ordre de priorité : poignée des ancres sélectionnées, ancre, segment, puis pièce (intérieur hors trous, ou bord dans le rayon d'atteinte). Dans chaque niveau, le plus proche l'emporte ; à égalité, la pièce du dessus (la dernière du document). Les pièces verrouillées ne sont jamais atteintes.

**Paramètres**

- `document` : document.
- `point` : pointeur dans le document (mm).
- `options` : rayon d'atteinte, sélection courante et types atteignables.

**Retour** : l'élément atteint, ou `undefined`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le rayon n'est pas strictement positif ; voir aussi `resolvePlacements`.

**Exemple**

```ts
const hit = hitTest(document, pointer, { tolerance: 6 / zoom, selection });
```

### `isSelected`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `selection`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                         |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/selection/is-selected/is-selected.ts`      |
| Tests          | `src/selection/is-selected/is-selected.test.ts` |

**Signature**

```ts
function isSelected(selection: Selection, item: SelectionItem): boolean;
```

**Description** : l'élément est-il dans la sélection ?

**Paramètres**

- `selection` : sélection.
- `item` : élément cherché.

**Retour** : `true` si un élément équivalent est sélectionné.

**Erreurs** : aucune.

**Exemple**

```ts
const highlighted = isSelected(selection, { kind: ESelectionKind.PART, partId: part.id });
```

### `moveSelectionCommand`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `selection`                                                           |
| Point d'entrée | `@etiennea20/adr-shape`                                               |
| Statut         | stable                                                                |
| Depuis         | 0.1.0                                                                 |
| Source         | `src/selection/move-selection-command/move-selection-command.ts`      |
| Tests          | `src/selection/move-selection-command/move-selection-command.test.ts` |

**Signature**

```ts
function moveSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  delta: IVec2,
): ShapeCommand | undefined;
```

**Description** : commande qui déplace la sélection de `delta` : pièces libres (`SET_PLACEMENT`), ancres et extrémités des segments (`MOVE_ANCHOR`), poignées (`SET_HANDLE`). Une pièce ancrée ne se déplace pas seule ; une pièce sélectionnée entière ne voit pas ses ancres déplacées en plus ; une poignée suit déjà son ancre déplacée ; les pièces verrouillées, les ancres verrouillées (et leurs poignées) et les éléments disparus sont ignorés.

**Paramètres**

- `document` : document.
- `selection` : sélection.
- `delta` : déplacement dans le document (mm).

**Retour** : la commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne bouge.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le déplacement n'est pas fini ; voir aussi `resolvePlacements`.

**Exemple**

```ts
const command = moveSelectionCommand(document, selection, vec2(0, 1)); // flèche haut
if (command) state = execute(state, command);
```

### `pruneSelection`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/selection/prune-selection/prune-selection.ts`      |
| Tests          | `src/selection/prune-selection/prune-selection.test.ts` |

**Signature**

```ts
function pruneSelection(document: IShapeDocument, selection: Selection): Selection;
```

**Description** : retire de la sélection ce qui n'existe plus (après annuler, suppression d'une pièce ou d'une ancre, remplacement du document).

**Paramètres**

- `document` : document courant.
- `selection` : sélection.

**Retour** : la sélection nettoyée ; la même liste si rien n'a disparu.

**Erreurs** : aucune.

**Exemple**

```ts
state = undo(state);
selection = pruneSelection(state.document, selection);
```

### `selectInRect`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `selection`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/selection/select-in-rect/select-in-rect.ts`      |
| Tests          | `src/selection/select-in-rect/select-in-rect.test.ts` |

**Signature**

```ts
function selectInRect(
  document: IShapeDocument,
  rect: IBounds,
  kind: typeof ESelectionKind.ANCHOR | typeof ESelectionKind.PART = ESelectionKind.ANCHOR,
): Selection;
```

**Description** : sélection au rectangle (glisser sur le fond) : les ancres dans le rectangle, ou les pièces dont la boîte englobante exacte y est entièrement (`kind` = `PART`). Les pièces verrouillées sont ignorées ; l'ordre est celui du document.

**Paramètres**

- `document` : document.
- `rect` : rectangle dans le document (mm).
- `kind` : type sélectionné (défaut : ancres).

**Retour** : la sélection.

**Erreurs** : `ShapeError` Voir `resolvePlacements`.

**Exemple**

```ts
setSelection(selectInRect(document, { minX: 0, minY: 0, maxX: 50, maxY: 20 }));
```

### `selectionKey`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `selection`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                             |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/selection/selection-key/selection-key.ts`      |
| Tests          | `src/selection/selection-key/selection-key.test.ts` |

**Signature**

```ts
function selectionKey(item: SelectionItem): string;
```

**Description** : clé stable d'un élément sélectionné, égale pour deux éléments équivalents : pour un `Set`, une `Map` ou une clé React.

**Paramètres**

- `item` : élément.

**Retour** : la clé.

**Erreurs** : aucune.

**Exemple**

```ts
const selected = new Set(selection.map(selectionKey));
```

### `ESelectionKind`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `selection`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/selection/selection-kind/selection-kind.ts`      |
| Tests          | `src/selection/selection-kind/selection-kind.test.ts` |

**Signature**

```ts
const ESelectionKind = {
  PART: "part",
  ANCHOR: "anchor",
  HANDLE: "handle",
  SEGMENT: "segment",
} as const;
```

**Description** : types d'élément sélectionnable dans l'éditeur, du plus grossier au plus fin.

**Valeurs**

- `PART` (`"part"`) : pièce entière.
- `ANCHOR` (`"anchor"`) : ancre d'une pièce.
- `HANDLE` (`"handle"`) : poignée d'une ancre.
- `SEGMENT` (`"segment"`) : segment qui part d'une ancre.

**Erreurs** : aucune.

**Exemple**

```ts
const item: SelectionItem = { kind: ESelectionKind.PART, partId: "a" };
```

### `SelectionItem`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/selection/selection-model/selection-model.ts`      |
| Tests          | `src/selection/selection-model/selection-model.test.ts` |

**Signature**

```ts
type SelectionItem =
  | {
      readonly kind: typeof ESelectionKind.PART;
      readonly partId: string;
    }
  | ({
      readonly kind: typeof ESelectionKind.ANCHOR;
    } & IAnchorRef)
  | ({
      readonly kind: typeof ESelectionKind.HANDLE;
      readonly side: EHandleSide;
    } & IAnchorRef)
  | ({
      readonly kind: typeof ESelectionKind.SEGMENT;
    } & IAnchorRef);
```

**Description** : élément sélectionné : une pièce, une ancre, une poignée ou le segment qui part d'une ancre. Sérialisable, pour être gardé dans l'état de l'éditeur ou dans l'URL.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const handle: SelectionItem = {
  kind: ESelectionKind.HANDLE,
  partId: "a",
  anchorId: "a2",
  side: EHandleSide.OUT,
};
```

### `Selection`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/selection/selection-model/selection-model.ts`      |
| Tests          | `src/selection/selection-model/selection-model.test.ts` |

**Signature**

```ts
type Selection = readonly SelectionItem[];
```

**Description** : sélection : éléments sans doublon, dans l'ordre où ils ont été sélectionnés.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const selection: Selection = [{ kind: ESelectionKind.PART, partId: "a" }];
```

### `toggleSelection`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `selection`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/selection/toggle-selection/toggle-selection.ts`      |
| Tests          | `src/selection/toggle-selection/toggle-selection.test.ts` |

**Signature**

```ts
function toggleSelection(selection: Selection, item: SelectionItem): Selection;
```

**Description** : ajoute un élément à la sélection (à la fin), ou le retire s'il y est déjà (clic avec Maj).

**Paramètres**

- `selection` : sélection.
- `item` : élément.

**Retour** : la nouvelle sélection.

**Erreurs** : aucune.

**Exemple**

```ts
setSelection(event.shiftKey ? toggleSelection(selection, hit.item) : [hit.item]);
```

### `alignSelectionCommand`

| Champ          | Valeur                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Catégorie      | `selection`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                                 |
| Statut         | stable                                                                  |
| Depuis         | 0.2.0                                                                   |
| Source         | `src/selection/align-selection-command/align-selection-command.ts`      |
| Tests          | `src/selection/align-selection-command/align-selection-command.test.ts` |

**Signature**

```ts
function alignSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  alignment: EAlignment,
): ShapeCommand | undefined;
```

**Description** : commande qui aligne les pièces sélectionnées, ou les ancres sélectionnées s'il n'y a aucune pièce, sur la boîte englobante de l'ensemble. Une pièce ancrée ou une ancre verrouillée compte dans cette boîte mais ne bouge pas ; une pièce verrouillée est ignorée.

**Paramètres**

- `document` : document.
- `selection` : sélection d'au moins deux éléments.
- `alignment` : bord ou axe.

**Retour** : la commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne bouge.

**Erreurs** : `ShapeError` : voir `resolvePlacements`.

**Exemple**

```ts
const command = alignSelectionCommand(document, selection, EAlignment.BOTTOM);
if (command) state = execute(state, command);
```

### `EAlignment`

| Champ          | Valeur                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Catégorie      | `selection`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                                 |
| Statut         | stable                                                                  |
| Depuis         | 0.2.0                                                                   |
| Source         | `src/selection/align-selection-command/align-selection-command.ts`      |
| Tests          | `src/selection/align-selection-command/align-selection-command.test.ts` |

**Signature**

```ts
const EAlignment = {
  LEFT: "left",
  CENTER_X: "center-x",
  RIGHT: "right",
  TOP: "top",
  CENTER_Y: "center-y",
  BOTTOM: "bottom",
} as const;
```

**Description** : bord ou axe sur lequel `alignSelectionCommand` aligne les éléments.

**Valeurs**

- `LEFT` (`"left"`) : bords gauches.
- `CENTER_X` (`"center-x"`) : milieux, sur une même verticale.
- `RIGHT` (`"right"`) : bords droits.
- `TOP` (`"top"`) : bords hauts.
- `CENTER_Y` (`"center-y"`) : milieux, sur une même horizontale.
- `BOTTOM` (`"bottom"`) : bords bas.

**Erreurs** : aucune.

**Exemple**

```ts
alignSelectionCommand(document, selection, EAlignment.LEFT);
```

### `combineSelectionCommand`

| Champ          | Valeur                                                                      |
| -------------- | --------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                                     |
| Statut         | stable                                                                      |
| Depuis         | 0.2.0                                                                       |
| Source         | `src/selection/combine-selection-command/combine-selection-command.ts`      |
| Tests          | `src/selection/combine-selection-command/combine-selection-command.test.ts` |

**Signature**

```ts
function combineSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  operation: EBooleanOperation,
  options: IIdOptions = {},
): ShapeCommand | undefined;
```

**Description** : commande qui réunit, soustrait ou croise les pièces sélectionnées. La pièce du dessous (la première dans l'ordre de dessin) reçoit le résultat et garde son nom, son placement, son volume et son apparence ; les autres disparaissent. Une soustraction retire de la pièce du dessous celles qui la recouvrent. Si le résultat est en plusieurs morceaux, chacun devient une pièce. Les points nommés, les plages de bord et les cotes de la pièce du dessous suivent le bord tant qu'il existe, et disparaissent avec lui.

**Paramètres**

- `document` : document.
- `selection` : sélection d'au moins deux pièces non verrouillées.
- `operation` : opération.
- `options` : générateur d'identifiants (ancres et pièces créées).

**Retour** : la commande (`BATCH`), ou `undefined` avec moins de deux pièces.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` s'il ne reste pas de matière ; voir aussi `combineContours` et `resolvePlacements`. Son application lève `INVALID_PLACEMENT` si une pièce retirée sert d'ancrage à une autre.

**Exemple**

```ts
const command = combineSelectionCommand(document, selection, EBooleanOperation.UNION);
if (command) state = execute(state, command);
```

### `distributeSelectionCommand`

| Champ          | Valeur                                                                            |
| -------------- | --------------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                                       |
| Point d'entrée | `@etiennea20/adr-shape`                                                           |
| Statut         | stable                                                                            |
| Depuis         | 0.2.0                                                                             |
| Source         | `src/selection/distribute-selection-command/distribute-selection-command.ts`      |
| Tests          | `src/selection/distribute-selection-command/distribute-selection-command.test.ts` |

**Signature**

```ts
function distributeSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  distribution: EDistribution,
): ShapeCommand | undefined;
```

**Description** : commande qui répartit les pièces sélectionnées, ou les ancres sélectionnées s'il n'y a aucune pièce, pour laisser le même intervalle entre deux voisines. La première et la dernière ne bougent pas, ni une pièce ancrée ou une ancre verrouillée ; une pièce verrouillée est ignorée.

**Paramètres**

- `document` : document.
- `selection` : sélection d'au moins trois éléments.
- `distribution` : direction.

**Retour** : la commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne bouge.

**Erreurs** : `ShapeError` : voir `resolvePlacements`.

**Exemple**

```ts
const command = distributeSelectionCommand(document, selection, EDistribution.VERTICAL);
if (command) state = execute(state, command);
```

### `EDistribution`

| Champ          | Valeur                                                                            |
| -------------- | --------------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                                       |
| Point d'entrée | `@etiennea20/adr-shape`                                                           |
| Statut         | stable                                                                            |
| Depuis         | 0.2.0                                                                             |
| Source         | `src/selection/distribute-selection-command/distribute-selection-command.ts`      |
| Tests          | `src/selection/distribute-selection-command/distribute-selection-command.test.ts` |

**Signature**

```ts
const EDistribution = {
  HORIZONTAL: "horizontal",
  VERTICAL: "vertical",
} as const;
```

**Description** : direction dans laquelle `distributeSelectionCommand` répartit les éléments.

**Valeurs**

- `HORIZONTAL` (`"horizontal"`) : de gauche à droite.
- `VERTICAL` (`"vertical"`) : de bas en haut.

**Erreurs** : aucune.

**Exemple**

```ts
distributeSelectionCommand(document, selection, EDistribution.HORIZONTAL);
```

### `repeatHoleCommand`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `selection`                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                         |
| Statut         | stable                                                          |
| Depuis         | 0.2.0                                                           |
| Source         | `src/selection/repeat-hole-command/repeat-hole-command.ts`      |
| Tests          | `src/selection/repeat-hole-command/repeat-hole-command.test.ts` |

**Signature**

```ts
function repeatHoleCommand(
  document: IShapeDocument,
  { partId, anchorId }: { readonly partId: string; readonly anchorId: string },
  repeat: HoleRepeat,
  options: IIdOptions = {},
): ShapeCommand;
```

**Description** : commande qui répète un trou d'une pièce en lignes et colonnes, ou autour d'un centre (bride, roue). Les positions ne sont pas vérifiées ici : `validateDocument` signale un trou qui sort de la pièce ou en touche un autre.

**Paramètres**

- `document` : document.
- `hole` : pièce et ancre quelconque du trou à répéter.
- `repeat` : disposition.
- `options` : générateur des identifiants d'ancres des copies.

**Retour** : la commande (`SET_CONTOUR`).

**Erreurs** : `ShapeError` `PART_NOT_FOUND` si la pièce n'existe pas ; `ANCHOR_NOT_FOUND` si l'ancre n'est pas celle d'un trou ; `INVALID_ARGUMENT` si la disposition compte moins de deux trous, plus de 1000, ou un pas qui n'est pas fini.

**Exemple**

```ts
const repeat = { kind: EHoleRepeatKind.GRID, columns: 4, rows: 2, stepX: 20, stepY: 15 } as const;
state = execute(state, repeatHoleCommand(document, { partId, anchorId }, repeat));
```

### `EHoleRepeatKind`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `selection`                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                         |
| Statut         | stable                                                          |
| Depuis         | 0.2.0                                                           |
| Source         | `src/selection/repeat-hole-command/repeat-hole-command.ts`      |
| Tests          | `src/selection/repeat-hole-command/repeat-hole-command.test.ts` |

**Signature**

```ts
const EHoleRepeatKind = {
  GRID: "grid",
  CIRCLE: "circle",
} as const;
```

**Description** : dispositions d'une série de trous (`repeatHoleCommand`).

**Valeurs**

- `GRID` (`"grid"`) : lignes et colonnes à pas constant.
- `CIRCLE` (`"circle"`) : répartition régulière sur un cercle complet.

**Erreurs** : aucune.

**Exemple**

```ts
const repeat: HoleRepeat = { kind: EHoleRepeatKind.GRID, columns: 4, rows: 1, stepX: 20, stepY: 0 };
```

### `HoleRepeat`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `selection`                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                         |
| Statut         | stable                                                          |
| Depuis         | 0.2.0                                                           |
| Source         | `src/selection/repeat-hole-command/repeat-hole-command.ts`      |
| Tests          | `src/selection/repeat-hole-command/repeat-hole-command.test.ts` |

**Signature**

```ts
type HoleRepeat =
  | {
      readonly kind: typeof EHoleRepeatKind.GRID;
      readonly columns: number;
      readonly rows: number;
      readonly stepX: number;
      readonly stepY: number;
    }
  | {
      readonly kind: typeof EHoleRepeatKind.CIRCLE;
      readonly count: number;
      readonly center: IVec2;
    };
```

**Description** : disposition d'une série de trous, dans le repère de la pièce. Le trou d'origine compte dans le nombre.

**Membres**

- `GRID` : `columns` et `rows` (au moins 1), `stepX` et `stepY` (pas en mm, négatifs vers la gauche ou le bas).
- `CIRCLE` : `count` (au moins 2) et `center` (centre du cercle, en mm).

**Erreurs** : aucune.

**Exemple**

```ts
const flange: HoleRepeat = { kind: EHoleRepeatKind.CIRCLE, count: 6, center: vec2(0, 0) };
```

### `copySelection`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/selection/shape-clipboard/shape-clipboard.ts`      |
| Tests          | `src/selection/shape-clipboard/shape-clipboard.test.ts` |

**Signature**

```ts
function copySelection(document: IShapeDocument, selection: Selection): IShapeClipboard | undefined;
```

**Description** : copie les pièces sélectionnées (verrouillées comprises), avec leurs matériaux. Les ancres, les segments et les poignées sélectionnés sont ignorés, comme les cotes.

**Paramètres**

- `document` : document.
- `selection` : sélection.

**Retour** : les pièces copiées, ou `undefined` sans pièce sélectionnée.

**Erreurs** : `ShapeError` : voir `resolvePlacements`.

**Exemple**

```ts
const clipboard = copySelection(document, selection); // Ctrl+C
const command = clipboard && pasteCommand(document, clipboard); // Ctrl+V
```

### `pasteCommand`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/selection/shape-clipboard/shape-clipboard.ts`      |
| Tests          | `src/selection/shape-clipboard/shape-clipboard.test.ts` |

**Signature**

```ts
function pasteCommand(
  document: IShapeDocument,
  clipboard: IShapeClipboard,
  options: IPasteOptions = {},
): ShapeCommand | undefined;
```

**Description** : commande qui colle des pièces copiées à la fin du document : nouveaux identifiants, pièces déverrouillées et décalées. Les matériaux absents du document sont ajoutés ; un matériau de même identifiant déjà présent est gardé tel quel.

**Paramètres**

- `document` : document qui reçoit les pièces.
- `clipboard` : pièces copiées par `copySelection`.
- `options` : décalage et générateur d'identifiants.

**Retour** : la commande (un `BATCH` s'il y en a plusieurs), ou `undefined` sans pièce.

**Erreurs** : aucune.

**Exemple**

```ts
const command = pasteCommand(document, clipboard, { offset: vec2(20, 0) });
if (command) state = execute(state, command);
```

### `IShapeClipboard`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/selection/shape-clipboard/shape-clipboard.ts`      |
| Tests          | `src/selection/shape-clipboard/shape-clipboard.test.ts` |

**Signature**

```ts
interface IShapeClipboard {
  readonly parts: readonly (IPart & { readonly placement: IFreePlacement })[];
  readonly materials: readonly IMaterial[];
}
```

**Description** : pièces copiées, indépendantes de leur document d'origine et sérialisables en JSON (presse-papiers du système, autre onglet).

**Membres**

- `parts` : pièces, placées librement là où elles étaient dessinées.
- `materials` : matériaux qu'elles utilisent.

**Erreurs** : aucune.

**Exemple**

```ts
const clipboard: IShapeClipboard | undefined = copySelection(document, selection);
```

### `IPasteOptions`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `selection`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                 |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/selection/shape-clipboard/shape-clipboard.ts`      |
| Tests          | `src/selection/shape-clipboard/shape-clipboard.test.ts` |

**Signature**

```ts
interface IPasteOptions extends IIdOptions {
  readonly offset?: IVec2;
}
```

**Description** : options de `pasteCommand`.

**Membres**

- `offset` : décalage des pièces collées (mm, défaut (10, -10)).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IPasteOptions = { offset: vec2(0, 0) }; // coller sur place
```

### `transformSelectionCommand`

| Champ          | Valeur                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                                         |
| Statut         | stable                                                                          |
| Depuis         | 0.2.0                                                                           |
| Source         | `src/selection/transform-selection-command/transform-selection-command.ts`      |
| Tests          | `src/selection/transform-selection-command/transform-selection-command.test.ts` |

**Signature**

```ts
function transformSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  transform: ISelectionTransform,
): ShapeCommand | undefined;
```

**Description** : commande qui tourne, retourne ou met à l'échelle la sélection autour d'un point : les pièces sélectionnées, ou les ancres sélectionnées s'il n'y a aucune pièce. Une rotation ou un miroir ne change que le placement d'une pièce ; une échelle change son contour (pas son épaisseur). Les pièces ancrées ou verrouillées et les ancres verrouillées sont laissées en place.

**Paramètres**

- `document` : document.
- `selection` : sélection.
- `transform` : transformation.

**Retour** : la commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne change.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si l'échelle n'est pas strictement positive ou si la rotation n'est pas finie ; voir aussi `resolvePlacements`.

**Exemple**

```ts
const command = transformSelectionCommand(document, selection, { rotation: Math.PI / 2 });
if (command) state = execute(state, command);
```

### `ISelectionTransform`

| Champ          | Valeur                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| Catégorie      | `selection`                                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                                         |
| Statut         | stable                                                                          |
| Depuis         | 0.2.0                                                                           |
| Source         | `src/selection/transform-selection-command/transform-selection-command.ts`      |
| Tests          | `src/selection/transform-selection-command/transform-selection-command.test.ts` |

**Signature**

```ts
interface ISelectionTransform {
  readonly rotation?: number;
  readonly scale?: number;
  readonly mirror?: EAxis;
  readonly center?: IVec2;
}
```

**Description** : transformation de `transformSelectionCommand` : miroir, puis échelle, puis rotation.

**Membres**

- `rotation` : rotation (radians, positive dans le sens trigonométrique).
- `scale` : échelle uniforme, strictement positive : les dimensions des pièces changent.
- `mirror` : axe inversé par le miroir : `X` échange gauche et droite, `Y` haut et bas.
- `center` : point fixe (mm, défaut : centre de la boîte englobante de la sélection).

**Erreurs** : aucune.

**Exemple**

```ts
const quarterTurn: ISelectionTransform = { rotation: Math.PI / 2 };
const flip: ISelectionTransform = { mirror: EAxis.X }; // gauche ↔ droite
```

## snap

### `ISnapIndex`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `snap`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/snap/snap-index/snap-index.ts`      |
| Tests          | `src/snap/snap-index/snap-index.test.ts` |

**Signature**

```ts
interface ISnapIndex {
  readonly targets: readonly ISnapTarget[];
  readonly grid: IGridSettings;
}
```

**Description** : points aimantables d'un document, dans son repère, et sa grille. Se calcule une fois au début d'un geste (`createSnapIndex`), puis sert à chaque mouvement du pointeur.

**Membres**

- `targets` : ancres, points nommés et milieux de segments.
- `grid` : grille du document.

**Erreurs** : aucune.

**Exemple**

```ts
const index: ISnapIndex = createSnapIndex(document, { exclude: dragged });
```

### `ICreateSnapIndexOptions`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `snap`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/snap/snap-index/snap-index.ts`      |
| Tests          | `src/snap/snap-index/snap-index.test.ts` |

**Signature**

```ts
interface ICreateSnapIndexOptions {
  readonly exclude?: readonly IAnchorRef[];
}
```

**Description** : options de `createSnapIndex`.

**Membres**

- `exclude` : ancres déplacées par le geste : ni elles, ni les milieux des segments qui les touchent, ni les points nommés de ces segments ne sont des cibles (ils suivent le pointeur).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateSnapIndexOptions = { exclude: [{ partId, anchorId }] };
```

### `createSnapIndex`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `snap`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/snap/snap-index/snap-index.ts`      |
| Tests          | `src/snap/snap-index/snap-index.test.ts` |

**Signature**

```ts
function createSnapIndex(
  document: IShapeDocument,
  options: ICreateSnapIndexOptions = {},
): ISnapIndex;
```

**Description** : indexe les points aimantables d'un document : ancres, points nommés et milieux de segments de toutes les pièces, placées (assemblage résolu). Le milieu d'un segment est pris à mi-longueur. Un point nommé dont l'ancre n'existe plus est ignoré (`validateDocument` le signale).

**Paramètres**

- `document` : document.
- `options` : ancres déplacées par le geste, exclues des cibles.

**Retour** : l'index, à passer à `snapPoint`.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si un point nommé d'ancrage désigne une ancre absente (voir `resolvePlacements`).

**Exemple**

```ts
const index = createSnapIndex(document, { exclude: [{ partId, anchorId }] });
const { point } = snapPoint(pointer, index, { radius: 1 });
```

### `ESnapKind`

| Champ          | Valeur                                 |
| -------------- | -------------------------------------- |
| Catégorie      | `snap`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                |
| Statut         | stable                                 |
| Depuis         | 0.1.0                                  |
| Source         | `src/snap/snap-kind/snap-kind.ts`      |
| Tests          | `src/snap/snap-kind/snap-kind.test.ts` |

**Signature**

```ts
const ESnapKind = {
  ANCHOR: "anchor",
  NAMED_POINT: "named-point",
  MIDPOINT: "midpoint",
  ALIGNMENT: "alignment",
  ANGLE: "angle",
  GRID: "grid",
} as const;
```

**Description** : types d'aimantation, dans l'ordre de priorité par défaut : une cible ponctuelle (ancre, point nommé, milieu de segment) l'emporte sur un alignement, une direction ou la grille.

**Valeurs**

- `ANCHOR` (`"anchor"`) : ancre d'une pièce.
- `NAMED_POINT` (`"named-point"`) : point nommé d'une pièce.
- `MIDPOINT` (`"midpoint"`) : milieu d'un segment (à mi-longueur).
- `ALIGNMENT` (`"alignment"`) : même abscisse ou même ordonnée qu'une ancre ou qu'un point nommé.
- `ANGLE` (`"angle"`) : direction multiple d'un pas d'angle depuis le point de départ du geste.
- `GRID` (`"grid"`) : lignes de la grille du document (subdivisions comprises).

**Erreurs** : aucune.

**Exemple**

```ts
snapPoint(pointer, index, { radius: 1, kinds: [ESnapKind.ANCHOR, ESnapKind.GRID] });
```

### `DEFAULT_SNAP_KINDS`

| Champ          | Valeur                                 |
| -------------- | -------------------------------------- |
| Catégorie      | `snap`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                |
| Statut         | stable                                 |
| Depuis         | 0.1.0                                  |
| Source         | `src/snap/snap-kind/snap-kind.ts`      |
| Tests          | `src/snap/snap-kind/snap-kind.test.ts` |

**Signature**

```ts
const DEFAULT_SNAP_KINDS: readonly ESnapKind[] = Object.values(ESnapKind);
```

**Description** : ordre de priorité par défaut des types d'aimantation (celui de `ESnapKind`).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const withoutGrid = DEFAULT_SNAP_KINDS.filter((kind) => kind !== ESnapKind.GRID);
```

### `ISnapOptions`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `snap`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/snap/snap-options/snap-options.ts`      |
| Tests          | `src/snap/snap-options/snap-options.test.ts` |

**Signature**

```ts
interface ISnapOptions {
  readonly radius: number;
  readonly kinds?: readonly ESnapKind[];
  readonly grid?: IGridSettings;
  readonly angleStep?: number;
  readonly origin?: IVec2;
}
```

**Description** : réglages d'un appel à `snapPoint`.

**Membres**

- `radius` : rayon d'aimantation (mm, ≥ 0). Un éditeur le déduit d'un rayon en pixels divisé par le zoom, pour un comportement constant à l'écran.
- `kinds` : types actifs, par priorité décroissante (défaut `DEFAULT_SNAP_KINDS`).
- `grid` : grille (défaut : celle de l'index, donc du document).
- `angleStep` : pas d'angle de `ANGLE` (radians, strictement positif, défaut π / 12, soit 15°).
- `origin` : point de départ du geste, requis pour `ANGLE` (ignoré sinon).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ISnapOptions = { radius: 8 / viewport.zoom, origin: dragStart };
```

### `snapPoint`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `snap`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/snap/snap-point/snap-point.ts`      |
| Tests          | `src/snap/snap-point/snap-point.test.ts` |

**Signature**

```ts
function snapPoint(point: IVec2, index: ISnapIndex, options: ISnapOptions): ISnapResult;
```

**Description** : aimante un point (position du pointeur dans le repère du document). Une **cible ponctuelle** à portée (ancre, point nommé, milieu de segment) l'emporte : la plus proche du premier type actif qui en a une. Sinon, les aimantations **par axe** se combinent dans l'ordre de `kinds` : alignement sur l'abscisse ou l'ordonnée d'une ancre ou d'un point nommé, direction multiple de `angleStep` depuis `origin` (seulement si aucun axe n'est encore pris), lignes de la grille. Chaque axe est pris au plus une fois. L'ordre de `kinds` départage donc les cibles ponctuelles entre elles, puis les aimantations par axe.

**Paramètres**

- `point` : point à aimanter (mm).
- `index` : cibles et grille (`createSnapIndex`).
- `options` : rayon, types actifs, grille, pas d'angle et origine du geste.

**Retour** : le point aimanté, les types appliqués, les cibles retenues et les traits d'aide.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si `radius` est négatif ou non fini, ou si `angleStep` n'est pas strictement positif.

**Exemple**

```ts
const index = createSnapIndex(document, { exclude: dragged });
const { point, guides } = snapPoint(pointer, index, { radius: 8 / zoom, origin: dragStart });
```

### `ISnapGuide`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `snap`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/snap/snap-result/snap-result.ts`      |
| Tests          | `src/snap/snap-result/snap-result.test.ts` |

**Signature**

```ts
interface ISnapGuide {
  readonly kind: ESnapKind;
  readonly from: IVec2;
  readonly to: IVec2;
}
```

**Description** : trait d'aide à afficher pendant un geste : ligne d'alignement, direction d'angle, ou point visé (`from` et `to` confondus).

**Membres**

- `kind` : type d'aimantation qui a produit le trait.
- `from` : début du trait (repère du document).
- `to` : fin du trait : le point aimanté.

**Erreurs** : aucune.

**Exemple**

```ts
for (const guide of result.guides) drawLine(guide.from, guide.to);
```

### `ISnapResult`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `snap`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/snap/snap-result/snap-result.ts`      |
| Tests          | `src/snap/snap-result/snap-result.test.ts` |

**Signature**

```ts
interface ISnapResult {
  readonly point: IVec2;
  readonly kinds: readonly ESnapKind[];
  readonly targets: readonly ISnapTarget[];
  readonly guides: readonly ISnapGuide[];
}
```

**Description** : résultat de `snapPoint`.

**Membres**

- `point` : point aimanté, ou le point d'origine si rien n'est à portée.
- `kinds` : types appliqués (un par axe au plus, ou une cible ponctuelle) ; vide si rien.
- `targets` : cibles retenues (cible ponctuelle, ou points d'alignement).
- `guides` : traits d'aide à afficher.

**Erreurs** : aucune.

**Exemple**

```ts
const { point, guides } = snapPoint(pointer, index, options);
```

### `ISnapTarget`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `snap`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/snap/snap-target/snap-target.ts`      |
| Tests          | `src/snap/snap-target/snap-target.test.ts` |

**Signature**

```ts
interface ISnapTarget {
  readonly kind: ESnapKind;
  readonly position: IVec2;
  readonly partId: string;
  readonly anchorId?: string;
  readonly name?: string;
}
```

**Description** : point aimantable du document : ancre, point nommé ou milieu de segment, dans le repère du document.

**Membres**

- `kind` : type de cible : `ANCHOR`, `NAMED_POINT` ou `MIDPOINT`.
- `position` : position dans le repère du document (mm).
- `partId` : pièce de la cible.
- `anchorId` : ancre visée (`ANCHOR`) ou ancre de départ du segment (`MIDPOINT`).
- `name` : nom du point (`NAMED_POINT`).

**Erreurs** : aucune.

**Exemple**

```ts
const target: ISnapTarget = {
  kind: ESnapKind.ANCHOR,
  position: vec2(10, 0),
  partId: "p1",
  anchorId: "a1",
};
```

## dimension

### `dimensionCommand`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `dimension`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/dimension/dimension-command/dimension-command.ts`      |
| Tests          | `src/dimension/dimension-command/dimension-command.test.ts` |

**Signature**

```ts
function dimensionCommand(
  document: IShapeDocument,
  dimensionId: string,
  value: number,
): ShapeCommand;
```

**Description** : commande qui donne à une cote pilotante la valeur saisie (D-027, sans solveur) : - `SCALE` : `SET_CONTOUR` de la pièce mise à l'échelle proportionnellement autour de `from` (distance sur une seule pièce), du début de la plage (longueur de plage) ou du coin inférieur gauche de la boîte (largeur / hauteur) ; - `MOVE` : `SET_PLACEMENT` de la pièce de `to` si elle est libre et distincte de celle de `from`, sinon `MOVE_ANCHOR` de l'ancre de `to` (position à `t = 0`).

**Paramètres**

- `document` : document.
- `dimensionId` : identifiant de la cote.
- `value` : valeur visée (mm), finie et strictement positive.

**Retour** : la commande, à passer à `applyCommand` ou à l'historique.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la valeur n'est pas strictement positive ; `DIMENSION_NOT_FOUND` si la cote n'existe pas ; `NOT_DRIVABLE` (cote de lecture, rayon, distance entre deux pièces en `SCALE`, pièce ou ancre verrouillée, points confondus, extrémité qui n'est ni une ancre ni sur une pièce libre) ; voir aussi `measureDimension`.

**Exemple**

```ts
state = execute(state, dimensionCommand(state.document, "longueur", 210));
```

### `IDimensionArrow`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `dimension`                                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                                   |
| Statut         | stable                                                                    |
| Depuis         | 0.1.0                                                                     |
| Source         | `src/dimension/dimension-geometry-model/dimension-geometry-model.ts`      |
| Tests          | `src/dimension/dimension-geometry-model/dimension-geometry-model.test.ts` |

**Signature**

```ts
interface IDimensionArrow {
  readonly tip: IVec2;
  readonly direction: IVec2;
}
```

**Description** : flèche d'une ligne de cote.

**Membres**

- `tip` : pointe de la flèche (mm, repère du document).
- `direction` : direction unitaire vers laquelle pointe la flèche.

**Erreurs** : aucune.

**Exemple**

```ts
const arrow: IDimensionArrow = { tip: vec2(0, 5), direction: vec2(-1, 0) };
```

### `IDimensionGeometry`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `dimension`                                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                                   |
| Statut         | stable                                                                    |
| Depuis         | 0.1.0                                                                     |
| Source         | `src/dimension/dimension-geometry-model/dimension-geometry-model.ts`      |
| Tests          | `src/dimension/dimension-geometry-model/dimension-geometry-model.test.ts` |

**Signature**

```ts
interface IDimensionGeometry {
  readonly value: number;
  readonly extensionLines: readonly (readonly [IVec2, IVec2])[];
  readonly line: readonly [IVec2, IVec2];
  readonly arrows: readonly IDimensionArrow[];
  readonly center?: IVec2;
  readonly textPosition: IVec2;
  readonly textAngle: number;
}
```

**Description** : géométrie à dessiner d'une cote, dans le repère du document : partagée par le canevas et l'export SVG pour qu'ils dessinent la même chose.

**Membres**

- `value` : valeur de la cote (mm) ; `Infinity` pour un rayon sur une portion droite.
- `extensionLines` : lignes d'attache, des points mesurés vers la ligne de cote (aucune pour un rayon).
- `line` : ligne de cote.
- `arrows` : flèches aux extrémités de la ligne de cote.
- `center` : centre du cercle, pour un rayon hors portion droite.
- `textPosition` : position du centre du texte.
- `textAngle` : angle du texte (radians, repère du document), dans ]-π/2, π/2] pour rester lisible.

**Erreurs** : aucune.

**Exemple**

```ts
const { line, arrows, textPosition, textAngle, value } = dimensionGeometry(document, dimension);
```

### `dimensionGeometry`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `dimension`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                       |
| Statut         | stable                                                        |
| Depuis         | 0.1.0                                                         |
| Source         | `src/dimension/dimension-geometry/dimension-geometry.ts`      |
| Tests          | `src/dimension/dimension-geometry/dimension-geometry.test.ts` |

**Signature**

```ts
function dimensionGeometry(document: IShapeDocument, dimension: Dimension): IDimensionGeometry;
```

**Description** : géométrie à dessiner d'une cote, dans le repère du document : lignes d'attache, ligne de cote décalée de `offset`, flèches, centre (rayon), position et angle du texte, valeur. Distance : ligne parallèle à la mesure (ou à l'axe de projection), à gauche de `from` → `to` pour un décalage positif. Longueur de plage : parallèle à la corde de la plage. Largeur / hauteur : au-dessus / à gauche de la pièce pour un décalage positif. Rayon : du centre vers le point.

**Paramètres**

- `document` : document.
- `dimension` : cote.

**Retour** : la géométrie.

**Erreurs** : `ShapeError` Voir `measureDimension`.

**Exemple**

```ts
const { line, textPosition, value } = dimensionGeometry(document, dimension);
```

### `IDimensionTextOptions`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `dimension`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/dimension/dimension-text/dimension-text.ts`      |
| Tests          | `src/dimension/dimension-text/dimension-text.test.ts` |

**Signature**

```ts
interface IDimensionTextOptions {
  readonly decimals?: number;
  readonly decimalSeparator?: string;
}
```

**Description** : options de `dimensionText`.

**Membres**

- `decimals` : décimales au plus, entier de 0 à 10 (défaut 2) ; les zéros finaux sont retirés.
- `decimalSeparator` : séparateur décimal (défaut `,`, usage français).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IDimensionTextOptions = { decimals: 1, decimalSeparator: "." };
```

### `dimensionText`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `dimension`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/dimension/dimension-text/dimension-text.ts`      |
| Tests          | `src/dimension/dimension-text/dimension-text.test.ts` |

**Signature**

```ts
function dimensionText(
  dimension: Dimension,
  value: number,
  unit: ELengthUnit,
  options: IDimensionTextOptions = {},
): string;
```

**Description** : texte affiché d'une cote : libellé éventuel, préfixe `R` d'un rayon, valeur convertie dans l'unité d'affichage et symbole de l'unité (« Longueur : 210 mm », « R 12,5 mm »). Un rayon infini (portion droite) s'écrit « ∞ ». Partagé par le canevas et l'export SVG.

**Paramètres**

- `dimension` : cote.
- `value` : valeur (mm), par exemple celle de `dimensionGeometry`.
- `unit` : unité d'affichage (en général `document.displayUnit`).
- `options` : décimales et séparateur décimal.

**Retour** : le texte.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le nombre de décimales est invalide.

**Exemple**

```ts
dimensionText(dimension, 210, ELengthUnit.MILLIMETER); // "Longueur : 210 mm"
dimensionText(dimension, 25.4, ELengthUnit.INCH, { decimalSeparator: "." }); // "Longueur : 1 in"
```

### `findDimension`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `dimension`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/dimension/find-dimension/find-dimension.ts`      |
| Tests          | `src/dimension/find-dimension/find-dimension.test.ts` |

**Signature**

```ts
function findDimension(document: IShapeDocument, dimensionId: string): Dimension;
```

**Description** : cote d'un document, par identifiant.

**Paramètres**

- `document` : document.
- `dimensionId` : identifiant de la cote.

**Retour** : la cote.

**Erreurs** : `ShapeError` `DIMENSION_NOT_FOUND` si aucune cote ne porte cet identifiant.

**Exemple**

```ts
const length = findDimension(document, "longueur");
```

### `measureDimension`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `dimension`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/dimension/measure-dimension/measure-dimension.ts`      |
| Tests          | `src/dimension/measure-dimension/measure-dimension.test.ts` |

**Signature**

```ts
function measureDimension(document: IShapeDocument, dimension: Dimension): number;
```

**Description** : valeur actuelle d'une cote (mm) : distance (directe ou projetée sur un axe) entre deux points du document, longueur d'une plage de bord le long du contour, largeur ou hauteur de la boîte englobante exacte d'une pièce, ou rayon (origine d'arc, sinon rayon de courbure).

**Paramètres**

- `document` : document.
- `dimension` : cote (du document ou en cours de création).

**Retour** : la valeur ; `Infinity` pour un rayon sur une portion droite.

**Erreurs** : `ShapeError` `PART_NOT_FOUND`, `ANCHOR_NOT_FOUND` ou `NAMED_POINT_NOT_FOUND` si une cible n'existe pas ; `INVALID_ARGUMENT` si la plage de bord n'existe pas ; `INVALID_PARAMETER` si une position est hors du segment.

**Exemple**

```ts
const length = measureDimension(document, findDimension(document, "longueur")); // 210
```

## reference

### `calibrateReference`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `reference`                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                         |
| Statut         | stable                                                          |
| Depuis         | 0.1.0                                                           |
| Source         | `src/reference/calibrate-reference/calibrate-reference.ts`      |
| Tests          | `src/reference/calibrate-reference/calibrate-reference.test.ts` |

**Signature**

```ts
function calibrateReference(
  reference: IReferenceImage,
  a: IVec2,
  b: IVec2,
  distance: number,
): IReferenceImage;
```

**Description** : calibre l'échelle d'un calque : `a` et `b` sont deux points de l'image (pixels, origine en haut à gauche) dont la distance réelle est `distance` (mm), par exemple les extrémités d'une règle photographiée. Le point `a` garde sa place dans le document.

**Paramètres**

- `reference` : calque.
- `a` : premier point de l'image (pixels).
- `b` : second point de l'image (pixels).
- `distance` : distance réelle entre les deux points (mm), strictement positive.

**Retour** : le calque recalibré.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si les points sont confondus ou si la distance n'est pas strictement positive.

**Exemple**

```ts
// La règle de 300 mm va du pixel (120, 840) au pixel (3720, 860).
const calibrated = calibrateReference(photo, vec2(120, 840), vec2(3720, 860), 300);
```

### `ICreateReferenceImageOptions`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `reference`                                                           |
| Point d'entrée | `@etiennea20/adr-shape`                                               |
| Statut         | stable                                                                |
| Depuis         | 0.1.0                                                                 |
| Source         | `src/reference/create-reference-image/create-reference-image.ts`      |
| Tests          | `src/reference/create-reference-image/create-reference-image.test.ts` |

**Signature**

```ts
interface ICreateReferenceImageOptions extends IIdOptions {
  readonly id?: string;
  readonly name?: string;
  readonly position?: IVec2;
  readonly rotation?: number;
  readonly scale?: number;
  readonly opacity?: number;
  readonly visible?: boolean;
  readonly locked?: boolean;
}
```

**Description** : options de `createReferenceImage` : identifiant et réglages du calque.

**Membres**

- `id` : identifiant (défaut : produit par `createId`).
- `name` : nom affiché (défaut « Image de référence »).
- `position` : coin inférieur gauche dans le document (mm, défaut : origine).
- `rotation` : rotation autour du coin inférieur gauche (radians, défaut 0).
- `scale` : échelle (mm par pixel, défaut : pixel CSS à 96 ppp, soit 25,4 / 96).
- `opacity` : opacité, de 0 à 1 (défaut 0,5).
- `visible` : calque affiché (défaut `true`).
- `locked` : calque verrouillé (défaut `false`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateReferenceImageOptions = { name: "Croquis", scale: 0.1, opacity: 0.3 };
```

### `createReferenceImage`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `reference`                                                           |
| Point d'entrée | `@etiennea20/adr-shape`                                               |
| Statut         | stable                                                                |
| Depuis         | 0.1.0                                                                 |
| Source         | `src/reference/create-reference-image/create-reference-image.ts`      |
| Tests          | `src/reference/create-reference-image/create-reference-image.test.ts` |

**Signature**

```ts
function createReferenceImage(
  source: string,
  size: {
    readonly width: number;
    readonly height: number;
  },
  options: ICreateReferenceImageOptions = {},
): IReferenceImage;
```

**Description** : crée un calque d'image de référence (photo, croquis scanné) à placer sous les pièces. Le cœur ne charge jamais l'image : l'application fournit sa source et sa taille en pixels, puis règle l'échelle avec `calibrateReference`.

**Paramètres**

- `source` : uRL ou data URL de l'image.
- `size` : taille de l'image (pixels), strictement positive.
- `options` : identifiant et réglages du calque.

**Retour** : le calque.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la taille, l'échelle ou la rotation est invalide, ou si l'opacité n'est pas dans [0, 1].

**Exemple**

```ts
const photo = createReferenceImage("data:image/jpeg;base64,…", { width: 4000, height: 3000 });
```

### `referenceMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `reference`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/reference/reference-matrix/reference-matrix.ts`      |
| Tests          | `src/reference/reference-matrix/reference-matrix.test.ts` |

**Signature**

```ts
function referenceMatrix(reference: IReferenceImage): IMatrix2D;
```

**Description** : matrice pixels de l'image → document : les pixels ont leur origine en haut à gauche et l'axe y vers le bas (repère des images) ; ils sont retournés autour du bas de l'image, mis à l'échelle, tournés autour du coin inférieur gauche puis placés à `position`.

**Paramètres**

- `reference` : calque.

**Retour** : la matrice.

**Erreurs** : aucune.

**Exemple**

```ts
const corner = applyToPoint(referenceMatrix(photo), vec2(0, photo.height)); // photo.position
```

## symmetry

### `mirrorPartner`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `symmetry`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/symmetry/mirror-partner/mirror-partner.ts`      |
| Tests          | `src/symmetry/mirror-partner/mirror-partner.test.ts` |

**Signature**

```ts
function mirrorPartner(
  contour: IContour,
  anchorId: string,
  axis: ILine,
  tolerance: number = DEFAULT_SYMMETRY_TOLERANCE,
): string | undefined;
```

**Description** : cherche l'ancre symétrique d'une ancre par rapport à un axe : celle dont la position est la plus proche de la position miroir, à `tolerance` près, dans le contour extérieur ou un trou. Une ancre posée sur l'axe est sa propre partenaire. À utiliser pour l'édition symétrique (un contour construit par `mirrorComplete` a une partenaire pour chaque ancre) ou pour vérifier qu'une forme est symétrique.

**Paramètres**

- `contour` : contour de la pièce.
- `anchorId` : ancre dont on cherche la partenaire.
- `axis` : axe de symétrie, dans le repère du contour.
- `tolerance` : écart maximal (mm). Par défaut `DEFAULT_SYMMETRY_TOLERANCE`.

**Retour** : l'identifiant de la partenaire (l'ancre elle-même si elle est sur l'axe), ou `undefined` si aucune ancre n'est assez proche.

**Erreurs** : `ShapeError` `ANCHOR_NOT_FOUND` si l'ancre n'est pas dans le contour ; `INVALID_ARGUMENT` si la direction de l'axe est nulle.

**Exemple**

```ts
const contour = createContour(mirrorComplete(half, axis));
mirrorPartner(contour, contour.outer.anchors[1].id, axis); // id de l'ancre symétrique
```

### `symmetricCommand`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `symmetry`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/symmetry/symmetric-command/symmetric-command.ts`      |
| Tests          | `src/symmetry/symmetric-command/symmetric-command.test.ts` |

**Signature**

```ts
function symmetricCommand(
  document: IShapeDocument,
  command: ShapeCommand,
  symmetry: ISymmetryAxis,
  tolerance: number = DEFAULT_SYMMETRY_TOLERANCE,
): ShapeCommand;
```

**Description** : complète une commande pour l'édition symétrique : chaque déplacement d'ancre, poignée, changement de type ou suppression d'ancre de la pièce symétrique est reporté sur l'ancre partenaire (`mirrorPartner`), une ancre posée sur l'axe y reste. Dans un lot, la première commande d'une paire l'emporte : sa partenaire suit, sa propre commande est ignorée. Les autres commandes, les ancres sans partenaire et les partenaires verrouillées sont laissées telles quelles ; une insertion d'ancre n'est pas reportée. À appeler juste avant `execute` (le store de `/react` le fait quand l'axe est actif) : le résultat forme une seule entrée d'historique.

**Paramètres**

- `document` : document avant la commande.
- `command` : commande demandée.
- `symmetry` : axe actif.
- `tolerance` : écart maximal pour apparier deux ancres (mm). Par défaut `DEFAULT_SYMMETRY_TOLERANCE`.

**Retour** : la commande complétée (un `BATCH` si des reports s'ajoutent), ou `command` elle-même si rien n'est à reporter.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la direction de l'axe est nulle.

**Exemple**

```ts
const symmetry = { partId: "corps", axis: { point: vec2(0, 0), direction: vec2(0, 1) } };
const move = {
  type: EShapeCommandType.MOVE_ANCHOR,
  partId: "corps",
  anchorId: "a2",
  position: vec2(12, 30),
};
state = execute(state, symmetricCommand(state.document, move, symmetry));
```

### `ISymmetryAxis`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `symmetry`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/symmetry/symmetry-axis/symmetry-axis.ts`      |
| Tests          | `src/symmetry/symmetry-axis/symmetry-axis.test.ts` |

**Signature**

```ts
interface ISymmetryAxis {
  readonly partId: string;
  readonly axis: ILine;
}
```

**Description** : axe de symétrie actif pendant l'édition d'une pièce : chaque modification d'une ancre est reportée sur sa partenaire (voir `symmetricCommand`).

**Membres**

- `partId` : pièce éditée symétriquement.
- `axis` : axe, dans le repère de la pièce (mm) : il suit le placement de la pièce.

**Erreurs** : aucune.

**Exemple**

```ts
const symmetry: ISymmetryAxis = {
  partId: "corps",
  axis: { point: vec2(0, 0), direction: vec2(0, 1) },
};
```

## configurator

### `IConfiguratorDraft`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `configurator`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/configurator/configurator-draft/configurator-draft.ts`      |
| Tests          | `src/configurator/configurator-draft/configurator-draft.test.ts` |

**Signature**

```ts
interface IConfiguratorDraft {
  readonly document: IShapeDocument;
  readonly state: IConfiguratorState;
  readonly savedAt: string;
}
```

**Description** : brouillon d'un configurateur : document en cours et état, pour reprendre plus tard.

**Membres**

- `document` : document en cours.
- `state` : état du configurateur.
- `savedAt` : date d'enregistrement (ISO 8601), fournie par l'appelant : le cœur ne lit pas l'horloge.

**Erreurs** : aucune.

**Exemple**

```ts
const draft: IConfiguratorDraft = { document, state, savedAt: new Date().toISOString() };
```

### `serializeDraft`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `configurator`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/configurator/configurator-draft/configurator-draft.ts`      |
| Tests          | `src/configurator/configurator-draft/configurator-draft.test.ts` |

**Signature**

```ts
function serializeDraft(draft: IConfiguratorDraft): string;
```

**Description** : sérialise un brouillon en JSON déterministe (mêmes règles que `stableStringify`).

**Paramètres**

- `draft` : brouillon.

**Retour** : le texte, à confier au stockage de l'application.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le document contient une valeur non sérialisable (métadonnée `Date`, nombre non fini…).

**Exemple**

```ts
localStorage.setItem(
  "brouillon",
  serializeDraft({ document, state, savedAt: new Date().toISOString() }),
);
```

### `parseDraft`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `configurator`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/configurator/configurator-draft/configurator-draft.ts`      |
| Tests          | `src/configurator/configurator-draft/configurator-draft.test.ts` |

**Signature**

```ts
function parseDraft(
  text: string,
  parseDocument: (input: unknown) => IShapeDocument,
): IConfiguratorDraft;
```

**Description** : relit un brouillon écrit par `serializeDraft`. Le texte vient d'un stockage, donc n'est pas fiable : la structure est vérifiée et le document passe par `parseDocument` (`parseShapeDocument` de `@etiennea20/adr-shape/schema`, qui migre et valide).

**Paramètres**

- `text` : texte relu.
- `parseDocument` : lecture validée du document brut.

**Retour** : le brouillon.

**Erreurs** : `ShapeError` `INVALID_DRAFT` si le texte n'est pas du JSON ou n'a pas la forme d'un brouillon ; les erreurs de `parseDocument` (`INVALID_DOCUMENT`…) sont propagées.

**Exemple**

```ts
import { parseShapeDocument } from "@etiennea20/adr-shape/schema";

const draft = parseDraft(text, parseShapeDocument);
```

### `goToStep`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `configurator`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                                    |
| Statut         | stable                                                                     |
| Depuis         | 0.1.0                                                                      |
| Source         | `src/configurator/configurator-navigation/configurator-navigation.ts`      |
| Tests          | `src/configurator/configurator-navigation/configurator-navigation.test.ts` |

**Signature**

```ts
function goToStep(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
  stepId: string,
): IConfiguratorState;
```

**Description** : ouvre une étape atteignable (déjà validée, ou dont toutes les étapes précédentes le sont).

**Paramètres**

- `steps` : étapes, dans l'ordre.
- `state` : état du configurateur.
- `document` : document courant.
- `stepId` : étape à ouvrir.

**Retour** : le nouvel état.

**Erreurs** : `ShapeError` `STEP_NOT_FOUND` si l'étape n'existe pas ou n'est pas affichée ; `STEP_NOT_REACHABLE` si une étape précédente n'est pas validée.

**Exemple**

```ts
if (status.reachable) state = goToStep(steps, state, document, status.step.id);
```

### `nextStep`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `configurator`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                                    |
| Statut         | stable                                                                     |
| Depuis         | 0.1.0                                                                      |
| Source         | `src/configurator/configurator-navigation/configurator-navigation.ts`      |
| Tests          | `src/configurator/configurator-navigation/configurator-navigation.test.ts` |

**Signature**

```ts
function nextStep(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): IConfiguratorState;
```

**Description** : valide l'étape courante et ouvre l'étape affichée suivante (sur la dernière étape, la valide seulement : le configurateur est alors complet, voir `isConfiguratorComplete`).

**Paramètres**

- `steps` : étapes, dans l'ordre.
- `state` : état du configurateur.
- `document` : document courant.

**Retour** : le nouvel état.

**Erreurs** : `ShapeError` `STEP_INVALID` si l'étape courante a des problèmes (ils sont dans `details.issues`) ; `STEP_NOT_FOUND` si aucune étape n'est affichée.

**Exemple**

```ts
try {
  state = nextStep(steps, state, document);
} catch (error) {
  if (error instanceof ShapeError && error.code === EShapeErrorCode.STEP_INVALID) showIssues();
}
```

### `previousStep`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `configurator`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                                    |
| Statut         | stable                                                                     |
| Depuis         | 0.1.0                                                                      |
| Source         | `src/configurator/configurator-navigation/configurator-navigation.ts`      |
| Tests          | `src/configurator/configurator-navigation/configurator-navigation.test.ts` |

**Signature**

```ts
function previousStep(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): IConfiguratorState;
```

**Description** : revient à l'étape affichée précédente, sans valider l'étape courante.

**Paramètres**

- `steps` : étapes, dans l'ordre.
- `state` : état du configurateur.
- `document` : document courant.

**Retour** : le nouvel état (`state` lui-même sur la première étape).

**Erreurs** : `ShapeError` `STEP_NOT_FOUND` si aucune étape n'est affichée.

**Exemple**

```ts
state = previousStep(steps, state, document);
```

### `isConfiguratorComplete`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `configurator`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                                    |
| Statut         | stable                                                                     |
| Depuis         | 0.1.0                                                                      |
| Source         | `src/configurator/configurator-navigation/configurator-navigation.ts`      |
| Tests          | `src/configurator/configurator-navigation/configurator-navigation.test.ts` |

**Signature**

```ts
function isConfiguratorComplete(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): boolean;
```

**Description** : indique si toutes les étapes affichées sont validées et inchangées depuis.

**Paramètres**

- `steps` : étapes, dans l'ordre.
- `state` : état du configurateur.
- `document` : document courant.

**Retour** : `true` si le configurateur est complet.

**Erreurs** : aucune.

**Exemple**

```ts
if (isConfiguratorComplete(steps, state, document)) await order(document);
```

### `IConfiguratorState`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `configurator`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/configurator/configurator-state/configurator-state.ts`      |
| Tests          | `src/configurator/configurator-state/configurator-state.test.ts` |

**Signature**

```ts
interface IConfiguratorState {
  readonly activeStepId: string;
  readonly visited: Readonly<Record<string, string>>;
  readonly validated: Readonly<Record<string, string>>;
}
```

**Description** : état sérialisable d'un configurateur : étape courante et empreintes des parties du document éditées par chaque étape. Le statut des étapes en est déduit (`configuratorStatus`) : il suit le document, y compris après une annulation.

**Membres**

- `activeStepId` : étape courante.
- `visited` : empreinte de chaque étape ouverte, prise à sa première ouverture.
- `validated` : empreinte de chaque étape à sa dernière validation.

**Erreurs** : aucune.

**Exemple**

```ts
const state: IConfiguratorState = createConfiguratorState(steps, document);
```

### `createConfiguratorState`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `configurator`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/configurator/configurator-state/configurator-state.ts`      |
| Tests          | `src/configurator/configurator-state/configurator-state.test.ts` |

**Signature**

```ts
function createConfiguratorState(
  steps: readonly IConfiguratorStep[],
  document: IShapeDocument,
): IConfiguratorState;
```

**Description** : crée l'état initial d'un configurateur : la première étape affichée est ouverte.

**Paramètres**

- `steps` : étapes, dans l'ordre.
- `document` : document de départ.

**Retour** : l'état initial.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une étape sans identifiant ; `DUPLICATE_ID` pour deux étapes de même identifiant ; `STEP_NOT_FOUND` si aucune étape n'est affichée.

**Exemple**

```ts
let state = createConfiguratorState(steps, document);
```

### `configuratorStatus`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `configurator`                                                     |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/configurator/configurator-status/configurator-status.ts`      |
| Tests          | `src/configurator/configurator-status/configurator-status.test.ts` |

**Signature**

```ts
function configuratorStatus(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): IStepStatus[];
```

**Description** : calcule le statut de chaque étape affichée : problèmes, statut (jamais ouverte, modifiée, valide, en erreur), étape courante et étapes atteignables. Une étape est atteignable si elle est valide, ou si toutes les étapes affichées qui la précèdent le sont : l'utilisateur revient librement en arrière et avance jusqu'à la première étape non validée. Le statut suit le document : une étape validée repasse à « modifiée » (ou « en erreur ») dès que sa partie du document change, et redevient valide si la modification est annulée.

**Paramètres**

- `steps` : étapes, dans l'ordre.
- `state` : état du configurateur.
- `document` : document courant.

**Retour** : le statut des étapes affichées, dans l'ordre.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la valeur suivie d'une étape (`select`) n'est pas sérialisable en JSON.

**Exemple**

```ts
const statuses = configuratorStatus(steps, state, document);
const current = statuses.find(({ active }) => active);
```

### `IConfiguratorIssue`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `configurator`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                        |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/configurator/configurator-step/configurator-step.ts`      |
| Tests          | `src/configurator/configurator-step/configurator-step.test.ts` |

**Signature**

```ts
interface IConfiguratorIssue {
  readonly message: string;
  readonly target?: SelectionItem;
}
```

**Description** : problème bloquant d'une étape de configurateur, affiché à l'utilisateur.

**Membres**

- `message` : message, rédigé pour l'utilisateur final.
- `target` : élément en cause, sélectionné quand l'utilisateur clique sur le problème.

**Erreurs** : aucune.

**Exemple**

```ts
const issue: IConfiguratorIssue = {
  message: "La plaque doit mesurer au moins 50 mm de large.",
  target: { kind: ESelectionKind.PART, partId: "plaque" },
};
```

### `IConfiguratorStep`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `configurator`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                        |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/configurator/configurator-step/configurator-step.ts`      |
| Tests          | `src/configurator/configurator-step/configurator-step.test.ts` |

**Signature**

```ts
interface IConfiguratorStep {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly partIds?: readonly string[];
  readonly select?: (document: IShapeDocument) => unknown;
  readonly validate?: (document: IShapeDocument) => readonly IConfiguratorIssue[];
  readonly isVisible?: (document: IShapeDocument) => boolean;
}
```

**Description** : étape d'un configurateur : déclarative, elle dit quelle partie du document elle édite, quand elle est valide et quand elle s'affiche. Le moteur (`configuratorStatus`, `nextStep`…) en déduit le statut et la navigation.

**Membres**

- `id` : identifiant, unique dans le configurateur.
- `title` : titre affiché.
- `description` : texte d'aide affiché sous le titre.
- `partIds` : pièces éditées à cette étape : seules leurs modifications (et celles de leurs cotes) changent le statut de l'étape. Par défaut : tout le document.
- `select` : valeur suivie pour le statut « modifié », à la place des pièces de `partIds` : par exemple une métadonnée du document qui porte une option choisie à cette étape.
- `validate` : problèmes bloquants de l'étape ; une liste vide (ou l'absence de fonction) la rend valide.
- `isVisible` : condition d'affichage (option choisie à une étape précédente…). Par défaut : affichée.

**Erreurs** : aucune.

**Exemple**

```ts
const shape: IConfiguratorStep = {
  id: "forme",
  title: "Forme",
  partIds: ["plaque"],
  validate: (document) =>
    measureDimension(document, findDimension(document, "largeur")) < 50
      ? [{ message: "Largeur minimale : 50 mm." }]
      : [],
};
```

### `EStepStatus`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `configurator`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/configurator/step-status/step-status.ts`      |
| Tests          | `src/configurator/step-status/step-status.test.ts` |

**Signature**

```ts
const EStepStatus = {
  UNTOUCHED: "untouched",
  MODIFIED: "modified",
  VALID: "valid",
  ERROR: "error",
} as const;
```

**Description** : statut d'une étape de configurateur.

**Valeurs**

- `UNTOUCHED` (`"untouched"`) : jamais ouverte, ou ouverte sans modification.
- `MODIFIED` (`"modified"`) : modifiée depuis son ouverture ou sa dernière validation, sans problème à signaler.
- `VALID` (`"valid"`) : validée, et inchangée depuis.
- `ERROR` (`"error"`) : a des problèmes : étape quittée ou déjà validée, puis rendue invalide.

**Erreurs** : aucune.

**Exemple**

```ts
statuses.filter(({ status }) => status === EStepStatus.ERROR);
```

### `IStepStatus`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `configurator`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                            |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/configurator/step-status/step-status.ts`      |
| Tests          | `src/configurator/step-status/step-status.test.ts` |

**Signature**

```ts
interface IStepStatus {
  readonly step: IConfiguratorStep;
  readonly status: EStepStatus;
  readonly issues: readonly IConfiguratorIssue[];
  readonly active: boolean;
  readonly reachable: boolean;
}
```

**Description** : état calculé d'une étape affichée.

**Membres**

- `step` : étape.
- `status` : statut.
- `issues` : problèmes actuels de l'étape (même quand le statut ne les signale pas encore).
- `active` : étape courante.
- `reachable` : étape atteignable par `goToStep`.

**Erreurs** : aucune.

**Exemple**

```ts
for (const { step, status, reachable } of configuratorStatus(steps, state, document)) {
  console.log(step.title, status, reachable);
}
```

## io-svg

### `exportSvg`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `io-svg`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/io-svg/export-svg/export-svg.ts`      |
| Tests          | `src/io-svg/export-svg/export-svg.test.ts` |

**Signature**

```ts
function exportSvg(document: IShapeDocument, options: ISvgExportOptions = {}): string;
```

**Description** : exporte des pièces en SVG à l'échelle 1:1, pour une découpeuse laser, une machine à commande numérique ou un traceur. `width` et `height` sont en millimètres et la `viewBox` compte en millimètres : le fichier s'imprime et se découpe à la bonne taille. Une pièce donne un `<path>` (extérieur et trous en sous-tracés, `fill-rule="evenodd"`), placé dans le repère du document et retourné (y vers le bas) sans attribut `transform`, que certains logiciels de découpe ignorent. Les segments droits s'écrivent `L`, les segments à origine d'arc `A` (vrais arcs de cercle) et les autres `C`. Chaque `<path>` porte l'identifiant (`id`) et le nom (`data-name`) de la pièce : `importSvg` les relit.

**Paramètres**

- `document` : document.
- `options` : pièces, précision, marge et style du trait.

**Retour** : le texte SVG.

**Erreurs** : `ShapeError` `PART_NOT_FOUND` si une pièce demandée n'existe pas ; `INVALID_ARGUMENT` pour des décimales, une marge ou une épaisseur invalides.

**Exemple**

```ts
const svg = exportSvg(document, { margin: 5 });
// <svg xmlns="http://www.w3.org/2000/svg" width="110mm" height="60mm" viewBox="0 0 110 60">…
```

### `importSvg`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `io-svg`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/io-svg/import-svg/import-svg.ts`      |
| Tests          | `src/io-svg/import-svg/import-svg.test.ts` |

**Signature**

```ts
function importSvg(svg: string, options: ISvgImportOptions = {}): ISvgImportResult;
```

**Description** : lit un fichier SVG en pièces : une par contour. Le texte est traité comme une donnée non fiable : lecteur XML sans DTD ni entité externe, aucune ressource chargée, taille et nombre d'éléments bornés ; une forme qui sort de `MAX_COORDINATE` (1 km) est ignorée et signalée. Sont lus : `path` (toutes les commandes, relatives comprises), `rect` (coins arrondis), `circle`, `ellipse`, `line`, `polyline`, `polygon`, les groupes et leurs transformations (`matrix`, `translate`, `scale`, `rotate`, `skewX`, `skewY`), et les unités de `width`, `height` et `viewBox` (sans unité physique : pixels à `dpi`). Les coordonnées sont converties en millimètres, y vers le haut, coin inférieur gauche de la fenêtre à l'origine. Les sous-tracés fermés sont regroupés en contours par imbrication (pair : extérieur, impair : trou), orientés (extérieur trigonométrique, trous horaires). Chaque contour donne une pièce placée à l'origine, nommée d'après l'attribut `data-name` ou `id` de son élément et identifiée par cet `id` s'il est libre. Les arcs de cercle gardent leur origine d'arc ; les arcs elliptiques sont approchés par des cubiques. Ce qui est ignoré ou approché est signalé dans `warnings`.

**Paramètres**

- `svg` : texte SVG.
- `options` : tolérance des arcs, points par pouce, limites et identifiants.

**Retour** : le document et les avertissements.

**Erreurs** : `ShapeError` `INVALID_SVG` si le texte dépasse `maxBytes` ou `maxElements` (éléments ou tracés fermés), n'est pas du XML bien formé, n'a pas de racine `svg`, ou contient une `viewBox`, une transformation ou des données de tracé mal formées ; `INVALID_ARGUMENT` pour une option invalide.

**Exemple**

```ts
const { document, warnings } = importSvg(await file.text());
for (const warning of warnings) console.warn(warning.message, warning.element);
```

### `ISvgExportOptions`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `io-svg`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/io-svg/svg-export-options/svg-export-options.ts`      |
| Tests          | `src/io-svg/svg-export-options/svg-export-options.test.ts` |

**Signature**

```ts
interface ISvgExportOptions {
  readonly partIds?: readonly string[];
  readonly decimals?: number;
  readonly margin?: number;
  readonly stroke?: string;
  readonly strokeWidth?: number;
  readonly fill?: string;
  readonly dimensions?: boolean;
  readonly dimensionFontSize?: number;
}
```

**Description** : options de `exportSvg`.

**Membres**

- `partIds` : pièces exportées, dans l'ordre du document (défaut : toutes).
- `decimals` : décimales des coordonnées, entier de 0 à 15 (défaut : 3, le micromètre).
- `margin` : marge autour de la boîte englobante (mm, défaut : 0).
- `stroke` : couleur du trait (défaut : `#000`).
- `strokeWidth` : épaisseur du trait (mm, défaut : 0,1, le trait « filaire » des découpeuses).
- `fill` : remplissage (défaut : `none`).
- `dimensions` : exporter les cotes dont toutes les pièces sont exportées (défaut `false`) : groupe séparé au-dessus des pièces, compté dans la boîte englobante.
- `dimensionFontSize` : taille du texte des cotes (mm, défaut 3,5).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ISvgExportOptions = { partIds: [plate.id], margin: 5, strokeWidth: 0.05 };
```

### `ISvgImportOptions`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `io-svg`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/io-svg/svg-import-options/svg-import-options.ts`      |
| Tests          | `src/io-svg/svg-import-options/svg-import-options.test.ts` |

**Signature**

```ts
interface ISvgImportOptions extends IIdOptions {
  readonly tolerance?: number;
  readonly dpi?: number;
  readonly maxBytes?: number;
  readonly maxElements?: number;
}
```

**Description** : options de `importSvg`.

**Membres**

- `tolerance` : écart maximal de l'approximation des arcs (mm, défaut : `DEFAULT_ARC_TOLERANCE`).
- `dpi` : points par pouce des pixels, quand le fichier n'a pas d'unité physique (défaut : 96).
- `maxBytes` : taille maximale du texte, en octets UTF-8 (défaut : 5 Mo).
- `maxElements` : nombre maximal d'éléments, et de tracés fermés (un seul `path` peut en contenir des milliers ; défaut : 10 000).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ISvgImportOptions = { dpi: 72, maxBytes: 1_000_000 };
```

### `ISvgImportResult`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `io-svg`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/io-svg/svg-import-result/svg-import-result.ts`      |
| Tests          | `src/io-svg/svg-import-result/svg-import-result.test.ts` |

**Signature**

```ts
interface ISvgImportResult {
  readonly document: IShapeDocument;
  readonly warnings: readonly ISvgImportWarning[];
}
```

**Description** : résultat de `importSvg`.

**Membres**

- `document` : document lu : une pièce par contour, en millimètres.
- `warnings` : ce qui a été ignoré ou approché, sans doublon par élément.

**Erreurs** : aucune.

**Exemple**

```ts
const { document, warnings }: ISvgImportResult = importSvg(text);
```

### `ESvgImportWarningCode`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `io-svg`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                              |
| Statut         | stable                                                               |
| Depuis         | 0.1.0                                                                |
| Source         | `src/io-svg/svg-import-warning-code/svg-import-warning-code.ts`      |
| Tests          | `src/io-svg/svg-import-warning-code/svg-import-warning-code.test.ts` |

**Signature**

```ts
const ESvgImportWarningCode = {
  UNSUPPORTED_ELEMENT: "unsupported-element",
  OPEN_PATH_IGNORED: "open-path-ignored",
  ELLIPTIC_ARC_APPROXIMATED: "elliptic-arc-approximated",
  UNKNOWN_UNIT: "unknown-unit",
  STYLE_IGNORED: "style-ignored",
  OUT_OF_RANGE: "out-of-range",
} as const;
```

**Description** : codes stables des avertissements de `importSvg` : ce qui a été ignoré ou approché sans empêcher la lecture. L'application les traduit ou les affiche tels quels.

**Valeurs**

- `UNSUPPORTED_ELEMENT` (`"unsupported-element"`) : élément non pris en charge (`text`, `image`, `use`, `clipPath`…), ignoré.
- `OPEN_PATH_IGNORED` (`"open-path-ignored"`) : sous-tracé ouvert (ou `line`, `polyline`), ignoré : seul un tracé fermé fait une pièce.
- `ELLIPTIC_ARC_APPROXIMATED` (`"elliptic-arc-approximated"`) : arc non circulaire (ellipse, ou cercle déformé), approché par des cubiques.
- `UNKNOWN_UNIT` (`"unknown-unit"`) : taille sans unité physique : les pixels sont convertis à `dpi` points par pouce.
- `STYLE_IGNORED` (`"style-ignored"`) : feuille de style (`<style>`) ignorée : seuls les attributs de géométrie sont lus.
- `OUT_OF_RANGE` (`"out-of-range"`) : forme hors des limites (`MAX_COORDINATE`, 1 km) ou aux dimensions aberrantes, ignorée.

**Erreurs** : aucune.

**Exemple**

```ts
const skipped = warnings.filter(({ code }) => code === ESvgImportWarningCode.OPEN_PATH_IGNORED);
```

### `ISvgImportWarning`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `io-svg`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/io-svg/svg-import-warning/svg-import-warning.ts`      |
| Tests          | `src/io-svg/svg-import-warning/svg-import-warning.test.ts` |

**Signature**

```ts
interface ISvgImportWarning {
  readonly code: ESvgImportWarningCode;
  readonly message: string;
  readonly element?: string;
}
```

**Description** : avertissement de `importSvg` : une partie du fichier ignorée ou approchée.

**Membres**

- `code` : code stable.
- `message` : message en français.
- `element` : élément concerné : nom, suivi de `#id` s'il en a un.

**Erreurs** : aucune.

**Exemple**

```ts
const warning: ISvgImportWarning = {
  code: ESvgImportWarningCode.UNSUPPORTED_ELEMENT,
  message: "Élément « text » ignoré.",
  element: "text#legende",
};
```

## io-dxf

### `IDxfExportOptions`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `io-dxf`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/io-dxf/dxf-export-options/dxf-export-options.ts`      |
| Tests          | `src/io-dxf/dxf-export-options/dxf-export-options.test.ts` |

**Signature**

```ts
interface IDxfExportOptions {
  readonly partIds?: readonly string[];
  readonly version?: EDxfVersion;
  readonly decimals?: number;
  readonly tolerance?: number;
  readonly layerName?: (part: IPart) => string;
}
```

**Description** : options de `exportDxf`.

**Membres**

- `partIds` : pièces exportées (défaut : toutes).
- `version` : version du format (défaut R12).
- `decimals` : décimales des coordonnées (entier de 0 à 15, défaut 6).
- `tolerance` : écart maximal de l'aplatissement des courbes de Bézier en R12 (mm, défaut 0,01).
- `layerName` : nom du calque d'une pièce (défaut : son nom, nettoyé des caractères interdits).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IDxfExportOptions = { version: EDxfVersion.R2000, partIds: [plate.id] };
```

### `IDxfImportOptions`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `io-dxf`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/io-dxf/dxf-import-options/dxf-import-options.ts`      |
| Tests          | `src/io-dxf/dxf-import-options/dxf-import-options.test.ts` |

**Signature**

```ts
interface IDxfImportOptions extends IIdOptions {
  readonly tolerance?: number;
  readonly joinTolerance?: number;
  readonly unit?: ELengthUnit;
  readonly maxBytes?: number;
  readonly maxEntities?: number;
}
```

**Description** : options de `importDxf`.

**Membres**

- `tolerance` : écart maximal de l'approximation des arcs, ellipses et splines (mm, défaut `DEFAULT_ARC_TOLERANCE`).
- `joinTolerance` : distance sous laquelle deux extrémités sont soudées en chaînant les entités (mm, défaut 0,01).
- `unit` : unité des coordonnées si le fichier n'en déclare pas (`$INSUNITS` absent ou nul ; défaut mm).
- `maxBytes` : taille maximale du texte (octets, défaut 5 Mo).
- `maxEntities` : nombre maximal d'entités (défaut 10 000).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IDxfImportOptions = { unit: ELengthUnit.INCH, joinTolerance: 0.05 };
```

### `IDxfImportResult`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `io-dxf`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/io-dxf/dxf-import-result/dxf-import-result.ts`      |
| Tests          | `src/io-dxf/dxf-import-result/dxf-import-result.test.ts` |

**Signature**

```ts
interface IDxfImportResult {
  readonly document: IShapeDocument;
  readonly warnings: readonly IDxfImportWarning[];
}
```

**Description** : résultat de `importDxf` : le document lu et les avertissements (éléments ignorés, approximations).

**Membres**

- `document` : document : une pièce par contour extérieur, avec ses trous.
- `warnings` : avertissements, chacun une seule fois par code et par entité.

**Erreurs** : aucune.

**Exemple**

```ts
const { document, warnings }: IDxfImportResult = importDxf(text);
```

### `EDxfImportWarningCode`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `io-dxf`                                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                              |
| Statut         | stable                                                               |
| Depuis         | 0.1.0                                                                |
| Source         | `src/io-dxf/dxf-import-warning-code/dxf-import-warning-code.ts`      |
| Tests          | `src/io-dxf/dxf-import-warning-code/dxf-import-warning-code.test.ts` |

**Signature**

```ts
const EDxfImportWarningCode = {
  UNSUPPORTED_ENTITY: "unsupported-entity",
  BLOCK_IGNORED: "block-ignored",
  OPEN_CHAIN_IGNORED: "open-chain-ignored",
  ELLIPSE_APPROXIMATED: "ellipse-approximated",
  SPLINE_APPROXIMATED: "spline-approximated",
  UNKNOWN_UNIT: "unknown-unit",
  OUT_OF_RANGE: "out-of-range",
} as const;
```

**Description** : code stable d'un avertissement de l'import DXF : ce qui a été ignoré ou approché.

**Valeurs**

- `UNSUPPORTED_ENTITY` (`"unsupported-entity"`) : entité non géométrique ou non gérée (texte, cote, hachure, solide 3D…), ignorée.
- `BLOCK_IGNORED` (`"block-ignored"`) : insertion de bloc (INSERT), ignorée : exploser les blocs avant l'export.
- `OPEN_CHAIN_IGNORED` (`"open-chain-ignored"`) : suite d'entités qui ne se referme pas, ignorée : seules les formes fermées font des pièces.
- `ELLIPSE_APPROXIMATED` (`"ellipse-approximated"`) : ellipse approchée par des courbes de Bézier.
- `SPLINE_APPROXIMATED` (`"spline-approximated"`) : spline rationnelle ou définie par ses points de passage, approchée.
- `UNKNOWN_UNIT` (`"unknown-unit"`) : unité absente ou inconnue : coordonnées lues dans l'unité de l'option `unit`.
- `OUT_OF_RANGE` (`"out-of-range"`) : entité hors des limites (`MAX_COORDINATE`, 1 km) ou aux valeurs aberrantes, ignorée.

**Erreurs** : aucune.

**Exemple**

```ts
const skipped = warnings.filter(({ code }) => code === EDxfImportWarningCode.OPEN_CHAIN_IGNORED);
```

### `IDxfImportWarning`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `io-dxf`                                                   |
| Point d'entrée | `@etiennea20/adr-shape`                                    |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/io-dxf/dxf-import-warning/dxf-import-warning.ts`      |
| Tests          | `src/io-dxf/dxf-import-warning/dxf-import-warning.test.ts` |

**Signature**

```ts
interface IDxfImportWarning {
  readonly code: EDxfImportWarningCode;
  readonly message: string;
  readonly entity?: string;
}
```

**Description** : avertissement de l'import DXF : un code stable (à traduire), un message en français et l'entité concernée.

**Membres**

- `code` : code stable.
- `message` : message en français.
- `entity` : type de l'entité concernée (et son handle s'il existe : `SPLINE #2A`).

**Erreurs** : aucune.

**Exemple**

```ts
for (const { message, entity } of warnings) console.warn(message, entity);
```

### `EDxfVersion`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `io-dxf`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/io-dxf/dxf-version/dxf-version.ts`      |
| Tests          | `src/io-dxf/dxf-version/dxf-version.test.ts` |

**Signature**

```ts
const EDxfVersion = {
  R12: "R12",
  R2000: "R2000",
} as const;
```

**Description** : version du format DXF écrit par `exportDxf`. R12 (AC1009) est lu par tous les logiciels de découpe : courbes de Bézier aplaties en polylignes. R2000 (AC1015) garde les courbes en SPLINE exactes, pour les logiciels de CAO récents.

**Valeurs**

- `R12` (`"R12"`) : autoCAD R12 (AC1009) : polylignes à renflements, cercles.
- `R2000` (`"R2000"`) : autoCAD 2000 (AC1015) : polylignes légères, cercles, splines.

**Erreurs** : aucune.

**Exemple**

```ts
const dxf = exportDxf(document, { version: EDxfVersion.R2000 });
```

### `exportDxf`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `io-dxf`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/io-dxf/export-dxf/export-dxf.ts`      |
| Tests          | `src/io-dxf/export-dxf/export-dxf.test.ts` |

**Signature**

```ts
function exportDxf(document: IShapeDocument, options: IDxfExportOptions = {}): string;
```

**Description** : exporte des pièces en DXF, en millimètres, pour un logiciel de découpe ou de CAO. Chaque pièce est placée dans le repère du document (placement appliqué) et écrite sur son propre calque, nommé d'après la pièce (ou `layerName`) et nettoyé : lettres et chiffres ASCII, `$`, `-` et `_`. Chaque tracé (extérieur et trous) donne un cercle s'il en est un, sinon une polyligne fermée dont les segments à origine d'arc sont des renflements (arcs exacts). Les autres cubiques sont aplaties à `tolerance` près en R12 (AC1009, lu partout) et écrites en splines exactes en R2000 (AC1015) : le tracé est alors découpé en polylignes et splines mises bout à bout. L'en-tête déclare le millimètre (`$INSUNITS` = 4) ; `importDxf` relit le fichier.

**Paramètres**

- `document` : document.
- `options` : pièces, version, décimales, tolérance et noms des calques.

**Retour** : le texte DXF.

**Erreurs** : `ShapeError` `PART_NOT_FOUND` si une pièce demandée n'existe pas ; `INVALID_ARGUMENT` pour une version, des décimales ou une tolérance invalides.

**Exemple**

```ts
const dxf = exportDxf(document, { version: EDxfVersion.R2000 });
const blob = new Blob([dxf], { type: "application/dxf" });
```

### `importDxf`

| Champ          | Valeur                                     |
| -------------- | ------------------------------------------ |
| Catégorie      | `io-dxf`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                    |
| Statut         | stable                                     |
| Depuis         | 0.1.0                                      |
| Source         | `src/io-dxf/import-dxf/import-dxf.ts`      |
| Tests          | `src/io-dxf/import-dxf/import-dxf.test.ts` |

**Signature**

```ts
function importDxf(text: string, options: IDxfImportOptions = {}): IDxfImportResult;
```

**Description** : lit un fichier DXF (ASCII, R12 à R2018) en pièces : une par contour fermé. Le texte est traité comme une donnée non fiable : taille et nombre d'entités bornés, aucune ressource chargée ; une entité qui sort de `MAX_COORDINATE` (1 km) est ignorée et signalée. Sont lus : LINE, ARC, CIRCLE, LWPOLYLINE et POLYLINE (renflements), SPLINE (exacte jusqu'au degré 3, approchée si rationnelle) et ELLIPSE (approchée), dans le plan XY, y compris les entités retournées (normale −z). Les coordonnées sont converties en millimètres d'après `$INSUNITS` (à défaut : l'option `unit`). Les entités ouvertes d'un même calque sont chaînées par leurs extrémités (à `joinTolerance` près) ; les boucles fermées sont regroupées en contours par imbrication (pair : extérieur, impair : trou) et orientées (extérieur trigonométrique, trous horaires). Chaque contour donne une pièce placée à l'origine, nommée d'après son calque (sauf le calque « 0 »). Les blocs, textes, cotes, hachures et suites restées ouvertes sont ignorés et signalés dans `warnings`.

**Paramètres**

- `text` : texte DXF.
- `options` : tolérances, unité de repli, limites et identifiants.

**Retour** : le document et les avertissements.

**Erreurs** : `ShapeError` `INVALID_DXF` si le texte dépasse `maxBytes` ou `maxEntities`, est un DXF binaire, est tronqué, contient un code de groupe invalide ou n'a pas de section ENTITIES ; `INVALID_ARGUMENT` pour une option invalide.

**Exemple**

```ts
const { document, warnings } = importDxf(await file.text());
for (const warning of warnings) console.warn(warning.message, warning.entity);
```

## io-print

### `exportPrintTemplate`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `io-print`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/io-print/export-print-template/export-print-template.ts`      |
| Tests          | `src/io-print/export-print-template/export-print-template.test.ts` |

**Signature**

```ts
function exportPrintTemplate(
  document: IShapeDocument,
  options: IPrintTemplateOptions = {},
): IPrintTemplate;
```

**Description** : crée un gabarit imprimable à l'échelle 1:1, découpé en pages à assembler. Les pièces sont tracées dans le repère du document (placements appliqués), avec leurs cotes. Au-dessus d'elles, donc sur la première page, un carré de calibration (et le titre) permet de vérifier l'échelle après impression. Chaque page imprime une tuile du dessin ; deux pages voisines se recouvrent de `overlap`, où une ligne pointillée et une croix d'assemblage (au même point du dessin sur les deux pages, avec le libellé de la voisine) guident le collage. La bande du bas porte le libellé de la page (« B2 (5 / 6) »). Le document HTML s'imprime tel quel depuis un navigateur (« Imprimer », échelle 100 %) ou se convertit en PDF ; chaque page existe aussi en SVG.

**Paramètres**

- `document` : document.
- `options` : papier, orientation, marges, recouvrement, calibration, pièces, cotes, titre et textes.

**Retour** : la mise en page, les pages et le document HTML.

**Erreurs** : `ShapeError` `PART_NOT_FOUND` si une pièce demandée n'existe pas ; `INVALID_ARGUMENT` pour une option invalide, un papier trop petit pour la marge, le recouvrement ou le carré de calibration, ou plus de 400 pages.

**Exemple**

```ts
const template = exportPrintTemplate(document, { paper: EPaperSize.A4, title: "Plaque" });
const url = URL.createObjectURL(new Blob([template.html], { type: "text/html" }));
window.open(url)?.print();
```

### `layoutPrintTemplate`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `io-print`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/io-print/layout-print-template/layout-print-template.ts`      |
| Tests          | `src/io-print/layout-print-template/layout-print-template.test.ts` |

**Signature**

```ts
function layoutPrintTemplate(
  document: IShapeDocument,
  options: IPrintTemplateOptions = {},
): IPrintLayout;
```

**Description** : mise en page d'un gabarit imprimable, sans écrire ses pages : à utiliser pour afficher le nombre de pages avant l'impression.

**Paramètres**

- `document` : document.
- `options` : papier, orientation, marges, pièces et cotes (voir `exportPrintTemplate`).

**Retour** : la feuille orientée et la grille des pages.

**Erreurs** : `ShapeError` `PART_NOT_FOUND` si une pièce demandée n'existe pas ; `INVALID_ARGUMENT` pour une option invalide ou un papier trop petit pour la marge, le recouvrement ou le carré de calibration.

**Exemple**

```ts
const { columns, rows, orientation } = layoutPrintTemplate(document, { paper: EPaperSize.A4 });
label.textContent = `${columns * rows} page(s) en ${orientation}`;
```

### `IPaperDimensions`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `io-print`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/io-print/paper-dimensions/paper-dimensions.ts`  |
| Tests          | `src/io-print/print-settings/print-settings.test.ts` |

**Signature**

```ts
interface IPaperDimensions {
  readonly width: number;
  readonly height: number;
}
```

**Description** : dimensions d'une feuille (mm) : un format libre, ou le format retenu par la mise en page (orientée).

**Membres**

- `width` : largeur (mm).
- `height` : hauteur (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const tabloid: IPaperDimensions = { width: 279.4, height: 431.8 };
```

### `EPaperOrientation`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `io-print`                                            |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/io-print/paper-orientation/paper-orientation.ts` |
| Tests          | `src/io-print/print-settings/print-settings.test.ts`  |

**Signature**

```ts
const EPaperOrientation = {
  PORTRAIT: "portrait",
  LANDSCAPE: "landscape",
  AUTO: "auto",
} as const;
```

**Description** : orientation des pages d'un gabarit imprimable.

**Valeurs**

- `PORTRAIT` (`"portrait"`) : portrait : côté court en largeur.
- `LANDSCAPE` (`"landscape"`) : paysage : côté long en largeur.
- `AUTO` (`"auto"`) : celle qui demande le moins de pages (portrait à égalité).

**Erreurs** : aucune.

**Exemple**

```ts
exportPrintTemplate(document, { orientation: EPaperOrientation.LANDSCAPE });
```

### `EPaperSize`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `io-print`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/io-print/paper-size/paper-size.ts`              |
| Tests          | `src/io-print/print-settings/print-settings.test.ts` |

**Signature**

```ts
const EPaperSize = {
  A4: "a4",
  A3: "a3",
  LETTER: "letter",
  LEGAL: "legal",
} as const;
```

**Description** : format de papier normalisé d'un gabarit imprimable (`exportPrintTemplate`). Un format libre se donne par ses dimensions (`IPaperDimensions`).

**Valeurs**

- `A4` (`"a4"`) : a4 : 210 × 297 mm.
- `A3` (`"a3"`) : a3 : 297 × 420 mm.
- `LETTER` (`"letter"`) : lettre US : 8,5 × 11 pouces (215,9 × 279,4 mm).
- `LEGAL` (`"legal"`) : légal US : 8,5 × 14 pouces (215,9 × 355,6 mm).

**Erreurs** : aucune.

**Exemple**

```ts
exportPrintTemplate(document, { paper: EPaperSize.A3 });
```

### `IPrintLayout`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `io-print`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/io-print/print-layout/print-layout.ts`                        |
| Tests          | `src/io-print/layout-print-template/layout-print-template.test.ts` |

**Signature**

```ts
interface IPrintLayout {
  readonly paper: IPaperDimensions;
  readonly orientation: typeof EPaperOrientation.PORTRAIT | typeof EPaperOrientation.LANDSCAPE;
  readonly columns: number;
  readonly rows: number;
}
```

**Description** : mise en page d'un gabarit imprimable : feuille orientée et grille des pages.

**Membres**

- `paper` : dimensions de la feuille, orientée (mm).
- `orientation` : orientation retenue.
- `columns` : nombre de colonnes de pages.
- `rows` : nombre de rangées de pages.

**Erreurs** : aucune.

**Exemple**

```ts
const { columns, rows } = layoutPrintTemplate(document);
console.log(`${columns * rows} pages`);
```

### `IPrintPage`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `io-print`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/io-print/print-page/print-page.ts`                            |
| Tests          | `src/io-print/layout-print-template/layout-print-template.test.ts` |

**Signature**

```ts
interface IPrintPage {
  readonly row: number;
  readonly column: number;
  readonly label: string;
  readonly svg: string;
}
```

**Description** : page d'un gabarit imprimable.

**Membres**

- `row` : rangée (0 en haut).
- `column` : colonne (0 à gauche).
- `label` : libellé : lettre de la rangée et numéro de la colonne (« A1 », « B2 »…).
- `svg` : sVG de la page entière, `width` et `height` en mm.

**Erreurs** : aucune.

**Exemple**

```ts
for (const page of exportPrintTemplate(document).pages) download(`${page.label}.svg`, page.svg);
```

### `IPrintTemplateOptions`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `io-print`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/io-print/print-template-options/print-template-options.ts`    |
| Tests          | `src/io-print/export-print-template/export-print-template.test.ts` |

**Signature**

```ts
interface IPrintTemplateOptions {
  readonly paper?: EPaperSize | IPaperDimensions;
  readonly orientation?: EPaperOrientation;
  readonly margin?: number;
  readonly overlap?: number;
  readonly calibrationSize?: number;
  readonly partIds?: readonly string[];
  readonly dimensions?: boolean;
  readonly title?: string;
  readonly texts?: Partial<IPrintTemplateTexts>;
}
```

**Description** : options de `layoutPrintTemplate` et `exportPrintTemplate`.

**Membres**

- `paper` : format du papier (défaut A4).
- `orientation` : orientation (défaut `AUTO` : le moins de pages).
- `margin` : marge non imprimable de chaque bord (mm, défaut 10).
- `overlap` : recouvrement entre pages voisines, où sont les repères d'assemblage (mm, défaut 10).
- `calibrationSize` : côté du carré de calibration (mm, défaut 50).
- `partIds` : pièces imprimées (défaut : toutes).
- `dimensions` : imprimer les cotes des pièces imprimées (défaut `true`).
- `title` : titre, imprimé à côté du carré de calibration.
- `texts` : textes imprimés (français par défaut).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IPrintTemplateOptions = { paper: EPaperSize.A4, overlap: 15, title: "Plaque" };
```

### `IPrintTemplateTexts`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `io-print`                                                  |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/io-print/print-template-texts/print-template-texts.ts` |
| Tests          | `src/io-print/print-content/print-content.test.ts`          |

**Signature**

```ts
interface IPrintTemplateTexts {
  readonly calibration: string;
  readonly page: string;
  readonly assembly: string;
}
```

**Description** : textes imprimés sur un gabarit (français par défaut). Les jetons entre accolades sont remplacés : `{size}` (côté du carré, mm), `{label}` (« B2 »), `{index}` et `{count}` (rang de la page et nombre de pages).

**Membres**

- `calibration` : consigne du carré de calibration (`{size}`).
- `page` : libellé de chaque page (`{label}`, `{index}`, `{count}`).
- `assembly` : consigne d'assemblage, imprimée quand le gabarit a plusieurs pages.

**Erreurs** : aucune.

**Exemple**

```ts
const texts: Partial<IPrintTemplateTexts> = {
  calibration: "This square must measure {size} mm. Print at 100%.",
};
```

### `IPrintTemplate`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `io-print`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                            |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/io-print/print-template/print-template.ts`                    |
| Tests          | `src/io-print/export-print-template/export-print-template.test.ts` |

**Signature**

```ts
interface IPrintTemplate extends IPrintLayout {
  readonly pages: readonly IPrintPage[];
  readonly html: string;
}
```

**Description** : gabarit imprimable : mise en page, pages SVG et document HTML prêt à imprimer.

**Membres**

- `pages` : pages, rangée par rangée de haut en bas, de gauche à droite.
- `html` : document HTML : une feuille par page (`@page` aux dimensions du papier, sans marge).

**Erreurs** : aucune.

**Exemple**

```ts
const { html } = exportPrintTemplate(document);
const view = window.open(URL.createObjectURL(new Blob([html], { type: "text/html" })));
view?.print();
```

## volume

### `createExtrusion`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `volume`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/volume/create-volume/create-volume.ts`      |
| Tests          | `src/volume/create-volume/create-volume.test.ts` |

**Signature**

```ts
function createExtrusion(
  thickness: number,
  edges: readonly IEdgeTreatment[] = [],
  offset = 0,
): IExtrusionVolume;
```

**Description** : crée le volume d'une plaque d'épaisseur constante.

**Paramètres**

- `thickness` : épaisseur (mm), strictement positive.
- `edges` : traitements de bord (aucun par défaut).
- `offset` : décalage du plan médian selon z (mm, 0 par défaut).

**Retour** : le volume.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si l'épaisseur n'est pas strictement positive ou si le décalage n'est pas fini ; `DUPLICATE_ID` si deux traitements ont le même identifiant.

**Exemple**

```ts
const body = createExtrusion(45, [
  { id: "round", faces: EEdgeFace.BOTH, profile: { kind: EEdgeProfileKind.ROUNDED, radius: 6 } },
]);
```

### `createLoft`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `volume`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/volume/create-volume/create-volume.ts`      |
| Tests          | `src/volume/create-volume/create-volume.test.ts` |

**Signature**

```ts
function createLoft(
  axis: ILineSegment,
  sections: readonly ILoftSection[],
  interpolation: ESectionInterpolation = ESectionInterpolation.SMOOTH,
  offset = 0,
): ILoftVolume;
```

**Description** : crée un loft : sections interpolées le long d'un axe, ajustées au contour de la pièce.

**Paramètres**

- `axis` : axe dans le repère de la pièce (mm), de longueur non nulle.
- `sections` : sections, au moins deux, de positions strictement croissantes dans [0, 1].
- `interpolation` : interpolation entre sections (défaut `SMOOTH`).
- `offset` : décalage selon z (mm, 0 par défaut).

**Retour** : le volume.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si l'axe est de longueur nulle, s'il y a moins de deux sections, si leurs positions ne sont pas strictement croissantes dans [0, 1], si une section n'est pas fermée ou si le décalage n'est pas fini.

**Exemple**

```ts
const handle = createLoft({ from: vec2(0, 0), to: vec2(110, 0) }, [
  { position: 0, path: octagon(18, 20) },
  { position: 1, path: octagon(21, 25) },
]);
```

### `EEdgeFace`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `volume`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/volume/edge-face/edge-face.ts`      |
| Tests          | `src/volume/edge-face/edge-face.test.ts` |

**Signature**

```ts
const EEdgeFace = {
  BOTH: "both",
  TOP: "top",
  BOTTOM: "bottom",
} as const;
```

**Description** : faces d'une plaque touchées par un traitement de bord : la face haute (z positif), la face basse, ou les deux (profil symétrique, comme une émouture des deux côtés).

**Valeurs**

- `BOTH` (`"both"`) : les deux faces, symétriquement.
- `TOP` (`"top"`) : face haute seulement.
- `BOTTOM` (`"bottom"`) : face basse seulement.

**Erreurs** : aucune.

**Exemple**

```ts
const chamfer: IEdgeTreatment = { id: "c", faces: EEdgeFace.TOP, profile };
```

### `EEdgeProfileKind`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `volume`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/volume/edge-profile-kind/edge-profile-kind.ts`      |
| Tests          | `src/volume/edge-profile-kind/edge-profile-kind.test.ts` |

**Signature**

```ts
const EEdgeProfileKind = {
  FLAT: "flat",
  BEVEL: "bevel",
  CONCAVE: "concave",
  CONVEX: "convex",
  ROUNDED: "rounded",
  CUSTOM: "custom",
} as const;
```

**Description** : préréglages de profil de bord : comment la matière est retirée en s'approchant du bord. - `FLAT` : pente plate, de l'épaisseur pleine à l'épaisseur au bord ; - `BEVEL` : chanfrein d'une largeur et d'une hauteur données ; - `CONCAVE` : creux en arc de cercle (rayon donné) ; - `CONVEX` : bombé en arc de cercle ; - `ROUNDED` : arrondi en quart de cercle ; - `CUSTOM` : courbe fournie par l'application.

**Valeurs**

- `FLAT` (`"flat"`) : pente plate.
- `BEVEL` (`"bevel"`) : chanfrein.
- `CONCAVE` (`"concave"`) : creux.
- `CONVEX` (`"convex"`) : bombé.
- `ROUNDED` (`"rounded"`) : arrondi.
- `CUSTOM` (`"custom"`) : courbe personnalisée.

**Erreurs** : aucune.

**Exemple**

```ts
const profile: EdgeProfile = { kind: EEdgeProfileKind.ROUNDED, radius: 3 };
```

### `IMicroBevel`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
interface IMicroBevel {
  readonly width: number;
  readonly angle: number;
}
```

**Description** : micro-biseau au bord : sur une petite largeur, une pente plus raide que le profil, qui amincit encore le bord (affûtage).

**Membres**

- `width` : largeur depuis le bord (mm).
- `angle` : angle de la pente avec le plan de la pièce (radians, dans ]0, π/2[).

**Erreurs** : aucune.

**Exemple**

```ts
const microBevel: IMicroBevel = { width: 0.5, angle: (20 * Math.PI) / 180 };
```

### `IFlatProfile`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
interface IFlatProfile {
  readonly kind: typeof EEdgeProfileKind.FLAT;
  readonly width: number;
  readonly edgeThickness: number;
  readonly microBevel?: IMicroBevel;
}
```

**Description** : pente plate : la matière est retirée linéairement sur `width`, jusqu'à ne laisser que `edgeThickness` au bord.

**Membres**

- `kind` : nature du profil.
- `width` : distance au bord sur laquelle la matière est retirée (mm).
- `edgeThickness` : épaisseur restante au bord (mm).
- `microBevel` : micro-biseau facultatif.

**Erreurs** : aucune.

**Exemple**

```ts
const grind: IFlatProfile = { kind: EEdgeProfileKind.FLAT, width: 25, edgeThickness: 0.3 };
```

### `IBevelProfile`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
interface IBevelProfile {
  readonly kind: typeof EEdgeProfileKind.BEVEL;
  readonly width: number;
  readonly height: number;
}
```

**Description** : chanfrein : sur chaque face touchée, `height` retirée au bord, décroissant linéairement jusqu'à `width`.

**Membres**

- `kind` : nature du profil.
- `width` : largeur du chanfrein (mm).
- `height` : hauteur retirée au bord, par face (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const chamfer: IBevelProfile = { kind: EEdgeProfileKind.BEVEL, width: 1, height: 1 };
```

### `IConcaveProfile`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
interface IConcaveProfile {
  readonly kind: typeof EEdgeProfileKind.CONCAVE;
  readonly width: number;
  readonly edgeThickness: number;
  readonly radius: number;
  readonly microBevel?: IMicroBevel;
}
```

**Description** : creux : arc de cercle de rayon `radius` qui relie l'épaisseur au bord à la face, sous la corde (plus de matière retirée qu'une pente plate).

**Membres**

- `kind` : nature du profil.
- `width` : distance au bord sur laquelle la matière est retirée (mm).
- `edgeThickness` : épaisseur restante au bord (mm).
- `radius` : rayon de l'arc (mm), au moins la moitié de la corde.
- `microBevel` : micro-biseau facultatif.

**Erreurs** : aucune.

**Exemple**

```ts
const hollow: IConcaveProfile = {
  kind: EEdgeProfileKind.CONCAVE,
  width: 20,
  edgeThickness: 0.3,
  radius: 125,
};
```

### `IConvexProfile`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
interface IConvexProfile {
  readonly kind: typeof EEdgeProfileKind.CONVEX;
  readonly width: number;
  readonly edgeThickness: number;
  readonly bulge: number;
}
```

**Description** : bombé : arc de cercle au-dessus de la corde (moins de matière retirée qu'une pente plate).

**Membres**

- `kind` : nature du profil.
- `width` : distance au bord sur laquelle la matière est retirée (mm).
- `edgeThickness` : épaisseur restante au bord (mm).
- `bulge` : bombé, de 0 (pente plate) à 1 (arc tangent à la face).

**Erreurs** : aucune.

**Exemple**

```ts
const convex: IConvexProfile = {
  kind: EEdgeProfileKind.CONVEX,
  width: 15,
  edgeThickness: 0.5,
  bulge: 0.6,
};
```

### `IRoundedProfile`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
interface IRoundedProfile {
  readonly kind: typeof EEdgeProfileKind.ROUNDED;
  readonly radius: number;
}
```

**Description** : arrondi : quart de cercle de rayon `radius` sur chaque face touchée (largeur et profondeur égales au rayon).

**Membres**

- `kind` : nature du profil.
- `radius` : rayon (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const rounded: IRoundedProfile = { kind: EEdgeProfileKind.ROUNDED, radius: 3 };
```

### `ICustomProfile`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
interface ICustomProfile {
  readonly kind: typeof EEdgeProfileKind.CUSTOM;
  readonly width: number;
  readonly depth: number;
  readonly curve: IPath;
}
```

**Description** : courbe personnalisée, dans un repère normalisé : x = distance au bord rapportée à `width` (de 0 à 1), y = part de `depth` retirée (1 au bord, 0 à la fin de la courbe). La courbe est un tracé ouvert, monotone en x.

**Membres**

- `kind` : nature du profil.
- `width` : distance au bord sur laquelle la matière est retirée (mm).
- `depth` : profondeur maximale retirée par face (mm).
- `curve` : courbe normalisée.

**Erreurs** : aucune.

**Exemple**

```ts
const custom: ICustomProfile = {
  kind: EEdgeProfileKind.CUSTOM,
  width: 10,
  depth: 1.5,
  curve: createPolylinePath([vec2(0, 1), vec2(0.3, 0.2), vec2(1, 0)], { closed: false }),
};
```

### `EdgeProfile`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `volume`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/volume/edge-profile/edge-profile.ts`      |
| Tests          | `src/volume/edge-profile/edge-profile.test.ts` |

**Signature**

```ts
type EdgeProfile =
  | IFlatProfile
  | IBevelProfile
  | IConcaveProfile
  | IConvexProfile
  | IRoundedProfile
  | ICustomProfile;
```

**Description** : profil de bord : un des préréglages d'`EEdgeProfileKind`, avec ses paramètres.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const profile: EdgeProfile = { kind: EEdgeProfileKind.BEVEL, width: 2, height: 1 };
```

### `IEdgeTreatment`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `volume`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/volume/part-volume/part-volume.ts`      |
| Tests          | `src/volume/part-volume/part-volume.test.ts` |

**Signature**

```ts
interface IEdgeTreatment {
  readonly id: string;
  readonly edgeRanges?: readonly string[];
  readonly faces: EEdgeFace;
  readonly profile: EdgeProfile;
}
```

**Description** : traitement de bord : un profil appliqué sur une ou plusieurs plages de bord nommées de la pièce (ou sur tout son pourtour), d'un côté ou des deux. L'épaisseur en un point dépend de sa distance à ces plages ; quand plusieurs traitements se recouvrent, le plus profond l'emporte.

**Membres**

- `id` : identifiant, unique dans le volume.
- `edgeRanges` : noms des plages de bord de la pièce ; absent : tout le pourtour, trous compris.
- `faces` : faces touchées.
- `profile` : profil appliqué.

**Erreurs** : aucune.

**Exemple**

```ts
const grind: IEdgeTreatment = {
  id: "grind",
  edgeRanges: ["edge"],
  faces: EEdgeFace.BOTH,
  profile: { kind: EEdgeProfileKind.FLAT, width: 25, edgeThickness: 0.3 },
};
```

### `IExtrusionVolume`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `volume`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/volume/part-volume/part-volume.ts`      |
| Tests          | `src/volume/part-volume/part-volume.test.ts` |

**Signature**

```ts
interface IExtrusionVolume {
  readonly kind: typeof EVolumeKind.EXTRUSION;
  readonly thickness: number;
  readonly offset?: number;
  readonly edges: readonly IEdgeTreatment[];
}
```

**Description** : volume d'une plaque d'épaisseur constante, centrée sur le plan de la pièce (de `offset - thickness / 2` à `offset + thickness / 2` selon z), bords éventuellement travaillés.

**Membres**

- `kind` : nature du volume.
- `thickness` : épaisseur (mm).
- `offset` : décalage du plan médian selon z (mm, 0 par défaut) : superposer des pièces.
- `edges` : traitements de bord.

**Erreurs** : aucune.

**Exemple**

```ts
const plate: IExtrusionVolume = createExtrusion(6, [roundedEdges]);
```

### `ILoftSection`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `volume`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/volume/part-volume/part-volume.ts`      |
| Tests          | `src/volume/part-volume/part-volume.test.ts` |

**Signature**

```ts
interface ILoftSection {
  readonly position: number;
  readonly path: IPath;
}
```

**Description** : section transversale d'un loft, dans le plan perpendiculaire à l'axe : x en travers de l'axe (dans le plan de la pièce, vers la gauche de l'axe), y selon z. Seule sa forme compte : sa largeur est ajustée à celle du contour de la pièce à cet endroit, sa hauteur est gardée.

**Membres**

- `position` : position le long de l'axe, de 0 (origine) à 1 (extrémité).
- `path` : contour fermé de la section (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const section: ILoftSection = { position: 0, path: createRectanglePath(vec2(-9, -10), 18, 20) };
```

### `ILoftVolume`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `volume`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/volume/part-volume/part-volume.ts`      |
| Tests          | `src/volume/part-volume/part-volume.test.ts` |

**Signature**

```ts
interface ILoftVolume {
  readonly kind: typeof EVolumeKind.LOFT;
  readonly axis: ILineSegment;
  readonly sections: readonly ILoftSection[];
  readonly interpolation: ESectionInterpolation;
  readonly offset?: number;
}
```

**Description** : volume interpolé entre des sections placées le long d'un axe, ajusté au contour de la pièce : à chaque station, la section prend la largeur du contour mesurée perpendiculairement à l'axe. Les trous de la pièce sont ignorés (pas d'opération booléenne).

**Membres**

- `kind` : nature du volume.
- `axis` : axe, dans le repère de la pièce (mm).
- `sections` : sections, au moins deux, de positions croissantes.
- `interpolation` : interpolation entre sections.
- `offset` : décalage selon z (mm, 0 par défaut).

**Erreurs** : aucune.

**Exemple**

```ts
const handle: ILoftVolume = createLoft(axis, [start, end], ESectionInterpolation.SMOOTH);
```

### `PartVolume`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `volume`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/volume/part-volume/part-volume.ts`      |
| Tests          | `src/volume/part-volume/part-volume.test.ts` |

**Signature**

```ts
type PartVolume = IExtrusionVolume | ILoftVolume;
```

**Description** : volume d'une pièce : plaque (`EXTRUSION`) ou loft (`LOFT`).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const volume: PartVolume = createExtrusion(4);
```

### `ESectionInterpolation`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `volume`                                                         |
| Point d'entrée | `@etiennea20/adr-shape`                                          |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/volume/section-interpolation/section-interpolation.ts`      |
| Tests          | `src/volume/section-interpolation/section-interpolation.test.ts` |

**Signature**

```ts
const ESectionInterpolation = {
  LINEAR: "linear",
  SMOOTH: "smooth",
} as const;
```

**Description** : interpolation entre les sections d'un loft : linéaire (arêtes vives aux sections) ou lissée (spline d'Hermite à tangentes de Catmull-Rom, qui passe par chaque section sans y faire de pli).

**Valeurs**

- `LINEAR` (`"linear"`) : linéaire entre deux sections voisines.
- `SMOOTH` (`"smooth"`) : lissée (spline d'Hermite à tangentes de Catmull-Rom).

**Erreurs** : aucune.

**Exemple**

```ts
createLoft(axis, sections, ESectionInterpolation.SMOOTH);
```

### `EVolumeKind`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `volume`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/volume/volume-kind/volume-kind.ts`      |
| Tests          | `src/volume/volume-kind/volume-kind.test.ts` |

**Signature**

```ts
const EVolumeKind = {
  EXTRUSION: "extrusion",
  LOFT: "loft",
} as const;
```

**Description** : nature du volume d'une pièce. - `EXTRUSION` : plaque d'épaisseur constante, bords éventuellement travaillés ; - `LOFT` : volume interpolé entre des sections transversales placées le long d'un axe.

**Valeurs**

- `EXTRUSION` (`"extrusion"`) : plaque d'épaisseur constante.
- `LOFT` (`"loft"`) : sections interpolées le long d'un axe.

**Erreurs** : aucune.

**Exemple**

```ts
if (part.volume?.kind === EVolumeKind.LOFT) showSections(part.volume.sections);
```

## material

### `ICreateMaterialOptions`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `material`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/material/create-material/create-material.ts`      |
| Tests          | `src/material/create-material/create-material.test.ts` |

**Signature**

```ts
interface ICreateMaterialOptions extends IIdOptions {
  readonly id?: string;
  readonly name?: string;
  readonly color?: string;
  readonly maps?: IMaterialMaps;
  readonly roughness?: number;
  readonly metalness?: number;
  readonly tint?: IMaterialTint;
  readonly finish?: EMaterialFinish;
  readonly textureSize?: number;
  readonly textureRotation?: number;
  readonly metadata?: Readonly<Record<string, unknown>>;
}
```

**Description** : options de `createMaterial` : toutes facultatives. Un `IMaterial` existant en est une, ce qui permet de contrôler un matériau reçu (commande, catalogue).

**Membres**

- `id` : identifiant (défaut : produit par `createId`).
- `name` : nom affiché (défaut « Matériau »).
- `color` : couleur de base, `#rgb` ou `#rrggbb` (défaut `#9a958c`).
- `maps` : cartes de texture (défaut : aucune).
- `roughness` : rugosité, dans [0, 1] (défaut 0,6).
- `metalness` : métallicité, dans [0, 1] (défaut 0).
- `tint` : teinte (défaut : aucune).
- `finish` : finition (défaut : mat).
- `textureSize` : côté d'une répétition de texture, en mm (défaut 100).
- `textureRotation` : rotation de la texture, en radians (défaut 0).
- `metadata` : métadonnées (défaut : aucune).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateMaterialOptions = { name: "Laiton", color: "#c9a24a", metalness: 1 };
```

### `createMaterial`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `material`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/material/create-material/create-material.ts`      |
| Tests          | `src/material/create-material/create-material.test.ts` |

**Signature**

```ts
function createMaterial(options: ICreateMaterialOptions = {}): IMaterial;
```

**Description** : crée un matériau, en contrôlant ses valeurs. À utiliser pour décrire un matériau d'un catalogue ou de l'application ; passer un matériau existant le revérifie.

**Paramètres**

- `options` : valeurs du matériau.

**Retour** : le matériau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si une couleur n'est pas `#rgb` ou `#rrggbb`, si la rugosité, la métallicité ou l'intensité de la teinte sort de [0, 1], si `textureSize` n'est pas strictement positif ou si `textureRotation` n'est pas fini.

**Exemple**

```ts
const brass = createMaterial({
  id: "laiton",
  name: "Laiton",
  color: "#c9a24a",
  metalness: 1,
  roughness: 0.3,
  finish: EMaterialFinish.SATIN,
});
```

### `ICreateSurfacePatternOptions`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `material`                                                           |
| Point d'entrée | `@etiennea20/adr-shape`                                              |
| Statut         | stable                                                               |
| Depuis         | 0.1.0                                                                |
| Source         | `src/material/create-surface-pattern/create-surface-pattern.ts`      |
| Tests          | `src/material/create-surface-pattern/create-surface-pattern.test.ts` |

**Signature**

```ts
interface ICreateSurfacePatternOptions extends IIdOptions {
  readonly id?: string;
  readonly edgeRanges?: readonly string[];
  readonly zones?: readonly PatternZone[];
  readonly width?: number;
  readonly step: number;
  readonly offset?: number;
  readonly normalMap: string;
  readonly strength?: number;
  readonly materialId?: string;
}
```

**Description** : options de `createSurfacePattern`. Un `ISurfacePattern` existant en est une.

**Membres**

- `id` : identifiant (défaut : produit par `createId`).
- `edgeRanges` : plages de bord (défaut : tout le pourtour).
- `zones` : zones couvertes (défaut : face haute).
- `width` : largeur de la bande sur les faces, en mm (défaut 5).
- `step` : période le long du bord, en mm.
- `offset` : décalage le long du bord, en mm (défaut 0).
- `normalMap` : carte de normales d'une période (URL ou data URL).
- `strength` : intensité du relief (défaut 1).
- `materialId` : matériau de la bande (défaut : celui de la zone recouverte).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateSurfacePatternOptions = { step: 2, normalMap: "/textures/strie-n.webp" };
```

### `createSurfacePattern`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `material`                                                           |
| Point d'entrée | `@etiennea20/adr-shape`                                              |
| Statut         | stable                                                               |
| Depuis         | 0.1.0                                                                |
| Source         | `src/material/create-surface-pattern/create-surface-pattern.ts`      |
| Tests          | `src/material/create-surface-pattern/create-surface-pattern.test.ts` |

**Signature**

```ts
function createSurfacePattern(options: ICreateSurfacePatternOptions): ISurfacePattern;
```

**Description** : crée un motif de surface, en contrôlant ses valeurs. À utiliser pour décrire une gravure, des stries ou un guillochage le long d'un bord ; passer un motif existant le revérifie.

**Paramètres**

- `options` : valeurs du motif.

**Retour** : le motif.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la période ou la largeur n'est pas strictement positive, si l'intensité est négative, si le décalage n'est pas fini, si la carte de normales est vide ou si les zones sont vides, inconnues ou répétées.

**Exemple**

```ts
const grooves = createSurfacePattern({
  id: "stries",
  edgeRanges: ["dos"],
  zones: [ESurfaceZone.SIDE],
  step: 2,
  normalMap: "/textures/strie-n.webp",
});
```

### `IMaterialSummary`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `material`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/material/material-catalog/material-catalog.ts`      |
| Tests          | `src/material/material-catalog/material-catalog.test.ts` |

**Signature**

```ts
interface IMaterialSummary {
  readonly id: string;
  readonly name: string;
  readonly thumbnail?: string;
  readonly color?: string;
  readonly tags: readonly string[];
}
```

**Description** : résumé d'un matériau dans un catalogue : ce qu'affiche une liste de choix, sans charger le matériau complet.

**Membres**

- `id` : identifiant, passé à `IMaterialCatalog.load`.
- `name` : nom affiché.
- `thumbnail` : vignette (URL ou data URL) ; absente : l'interface affiche la couleur.
- `color` : couleur de repli de la vignette, `#rgb` ou `#rrggbb`.
- `tags` : étiquettes (familles, usages), pour filtrer.

**Erreurs** : aucune.

**Exemple**

```ts
const summary: IMaterialSummary = { id: "noyer", name: "Noyer", tags: ["bois"] };
```

### `IMaterialQuery`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `material`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/material/material-catalog/material-catalog.ts`      |
| Tests          | `src/material/material-catalog/material-catalog.test.ts` |

**Signature**

```ts
interface IMaterialQuery {
  readonly text?: string;
  readonly tags?: readonly string[];
  readonly offset?: number;
  readonly limit?: number;
}
```

**Description** : requête d'un catalogue : texte, étiquettes et page.

**Membres**

- `text` : texte cherché dans le nom et les étiquettes, sans tenir compte de la casse ni des accents.
- `tags` : étiquettes exigées, toutes.
- `offset` : rang du premier résultat (0 par défaut).
- `limit` : nombre maximal de résultats (tous par défaut).

**Erreurs** : aucune.

**Exemple**

```ts
const query: IMaterialQuery = { text: "chêne", tags: ["bois"], limit: 24 };
```

### `IMaterialPage`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `material`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/material/material-catalog/material-catalog.ts`      |
| Tests          | `src/material/material-catalog/material-catalog.test.ts` |

**Signature**

```ts
interface IMaterialPage {
  readonly items: readonly IMaterialSummary[];
  readonly total: number;
}
```

**Description** : page de résultats d'un catalogue.

**Membres**

- `items` : résumés de la page.
- `total` : nombre total de résultats de la requête, toutes pages confondues.

**Erreurs** : aucune.

**Exemple**

```ts
const { items, total } = await catalog.list({ limit: 24 });
```

### `IMaterialCatalog`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `material`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/material/material-catalog/material-catalog.ts`      |
| Tests          | `src/material/material-catalog/material-catalog.test.ts` |

**Signature**

```ts
interface IMaterialCatalog {
  list(query?: IMaterialQuery): Promise<IMaterialPage>;
  load(id: string): Promise<IMaterial>;
}
```

**Description** : catalogue de matériaux : la bibliothèque n'impose aucune source de données. L'application l'implémente sur son API, sa base ou un fichier ; `createMemoryCatalog` en fournit un en mémoire. `MaterialPicker` et `useMaterialCatalog` s'en servent.

**Membres**

- `list` : liste les matériaux qui répondent à une requête.
- `load` : charge un matériau complet.

**Erreurs** : aucune.

**Exemple**

```ts
const catalog: IMaterialCatalog = {
  list: (query) => fetchJson(`/api/materials?${toSearch(query)}`),
  load: (id) => fetchJson(`/api/materials/${id}`),
};
```

### `EMaterialFinish`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `material`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/material/material-finish/material-finish.ts`      |
| Tests          | `src/material/material-finish/material-finish.test.ts` |

**Signature**

```ts
const EMaterialFinish = {
  MATTE: "matte",
  SATIN: "satin",
  GLOSS: "gloss",
} as const;
```

**Description** : finition d'un matériau : elle règle la rugosité et le vernis du rendu (voir `resolveMaterial`). Mat : surface diffuse, sans vernis ; satiné : vernis léger ; brillant : vernis net, reflets francs (bois vernis, laque, métal poli).

**Valeurs**

- `MATTE` (`"matte"`) : mat : rugosité d'au moins 0,7, sans vernis.
- `SATIN` (`"satin"`) : satiné : vernis d'intensité 0,6, de rugosité 0,35.
- `GLOSS` (`"gloss"`) : brillant : vernis plein, de rugosité 0,05.

**Erreurs** : aucune.

**Exemple**

```ts
const lacquer = createMaterial({ id: "laque", color: "#202020", finish: EMaterialFinish.GLOSS });
```

### `IMaterialMaps`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `material`                               |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/material/material/material.ts`      |
| Tests          | `src/material/material/material.test.ts` |

**Signature**

```ts
interface IMaterialMaps {
  readonly color?: string;
  readonly normal?: string;
  readonly roughness?: string;
  readonly metalness?: string;
}
```

**Description** : cartes de texture d'un matériau : URL ou data URL, chargées par l'application (le cœur n'accède jamais au réseau). Toutes facultatives.

**Membres**

- `color` : couleur (albédo), en sRGB.
- `normal` : normales, convention OpenGL (y vers le haut).
- `roughness` : rugosité (canal vert, comme glTF).
- `metalness` : métallicité (canal bleu, comme glTF).

**Erreurs** : aucune.

**Exemple**

```ts
const maps: IMaterialMaps = { color: "/textures/noyer.webp", normal: "/textures/noyer-n.webp" };
```

### `IMaterialTint`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `material`                               |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/material/material/material.ts`      |
| Tests          | `src/material/material/material.test.ts` |

**Signature**

```ts
interface IMaterialTint {
  readonly color: string;
  readonly intensity: number;
}
```

**Description** : teinte : couleur multipliée à la couleur de base (et à la carte de couleur), comme une lasure sur du bois. L'intensité va de 0 (aucune teinte) à 1 (teinte pleine).

**Membres**

- `color` : couleur de la teinte, `#rgb` ou `#rrggbb`.
- `intensity` : intensité, dans [0, 1].

**Erreurs** : aucune.

**Exemple**

```ts
const stain: IMaterialTint = { color: "#7a4a2a", intensity: 0.6 };
```

### `IMaterial`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `material`                               |
| Point d'entrée | `@etiennea20/adr-shape`                  |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/material/material/material.ts`      |
| Tests          | `src/material/material/material.test.ts` |

**Signature**

```ts
interface IMaterial {
  readonly id: string;
  readonly name: string;
  readonly color: string;
  readonly maps: IMaterialMaps;
  readonly roughness: number;
  readonly metalness: number;
  readonly tint?: IMaterialTint;
  readonly finish: EMaterialFinish;
  readonly textureSize: number;
  readonly textureRotation: number;
  readonly metadata: Readonly<Record<string, unknown>>;
}
```

**Description** : matériau, indépendant du moteur de rendu : couleur et cartes, paramètres physiques (rugosité, métallicité), teinte, finition et échelle réelle de la texture. Il est embarqué dans le document (`IShapeDocument.materials`) et désigné par son identifiant. Le créer avec `createMaterial`, qui contrôle ses valeurs.

**Membres**

- `id` : identifiant, unique dans le document.
- `name` : nom affiché.
- `color` : couleur de base, `#rgb` ou `#rrggbb` (multipliée à la carte de couleur si elle existe).
- `maps` : cartes de texture.
- `roughness` : rugosité, dans [0, 1] (0 : miroir).
- `metalness` : métallicité, dans [0, 1].
- `tint` : teinte ; absente : aucune.
- `finish` : finition.
- `textureSize` : côté d'une répétition de la texture, en mm (strictement positif).
- `textureRotation` : rotation de la texture, en radians.
- `metadata` : métadonnées de l'application (valeurs JSON uniquement).

**Erreurs** : aucune.

**Exemple**

```ts
const walnut: IMaterial = createMaterial({
  id: "noyer",
  name: "Noyer",
  color: "#6b4a32",
  maps: { color: "/textures/noyer.webp" },
  textureSize: 300,
});
```

### `ICreateMemoryCatalogOptions`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `material`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/material/memory-catalog/memory-catalog.ts`      |
| Tests          | `src/material/memory-catalog/memory-catalog.test.ts` |

**Signature**

```ts
interface ICreateMemoryCatalogOptions {
  readonly thumbnails?: Readonly<Record<string, string>>;
  readonly tags?: Readonly<Record<string, readonly string[]>>;
}
```

**Description** : options de `createMemoryCatalog` : vignettes et étiquettes, par identifiant de matériau.

**Membres**

- `thumbnails` : vignette de chaque matériau (URL ou data URL).
- `tags` : étiquettes de chaque matériau.

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateMemoryCatalogOptions = {
  thumbnails: { noyer: "/textures/noyer-128.webp" },
  tags: { noyer: ["bois", "foncé"] },
};
```

### `createMemoryCatalog`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `material`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/material/memory-catalog/memory-catalog.ts`      |
| Tests          | `src/material/memory-catalog/memory-catalog.test.ts` |

**Signature**

```ts
function createMemoryCatalog(
  materials: readonly IMaterial[],
  options: ICreateMemoryCatalogOptions = {},
): IMaterialCatalog;
```

**Description** : crée un catalogue en mémoire sur une liste de matériaux : recherche sans casse ni accents dans les noms et les étiquettes, filtre par étiquettes, pagination. À utiliser pour une démo ou une petite liste fixe ; au-delà, implémenter `IMaterialCatalog` sur l'API de l'application. Les résultats gardent l'ordre de la liste.

**Paramètres**

- `materials` : matériaux, d'identifiants uniques.
- `options` : vignettes et étiquettes.

**Retour** : le catalogue. `list` rejette avec `INVALID_ARGUMENT` si `offset` ou `limit` n'est pas un entier positif ou nul ; `load` rejette avec `MATERIAL_NOT_FOUND` pour un identifiant inconnu.

**Erreurs** : `ShapeError` `DUPLICATE_ID` si deux matériaux ont le même identifiant.

**Exemple**

```ts
const catalog = createMemoryCatalog([walnut, oak, brass], { tags: { laiton: ["métal"] } });
const { items } = await catalog.list({ text: "chene" }); // trouve « Chêne »
```

### `IPartAppearance`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `material`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/material/part-appearance/part-appearance.ts`      |
| Tests          | `src/material/part-appearance/part-appearance.test.ts` |

**Signature**

```ts
interface IPartAppearance {
  readonly materialId?: string;
  readonly zoneMaterials: Readonly<Partial<Record<ESurfaceZone, string>>>;
  readonly patterns: readonly ISurfacePattern[];
}
```

**Description** : apparence d'une pièce : matériau de toute la pièce, remplacements par zone (flancs d'une autre essence, profils polis…) et motifs de surface. Les matériaux sont désignés par leur identifiant dans `IShapeDocument.materials` ; `partZoneMaterial` résout celui d'une zone.

**Membres**

- `materialId` : matériau de toute la pièce ; absent : matériaux d'aperçu.
- `zoneMaterials` : matériau de certaines zones, à la place de `materialId`.
- `patterns` : motifs de surface, d'identifiants uniques.

**Erreurs** : aucune.

**Exemple**

```ts
const appearance: IPartAppearance = {
  materialId: "noyer",
  zoneMaterials: { [ESurfaceZone.PROFILE]: "noyer-poli" },
  patterns: [],
};
```

### `IResolvedMaterial`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `material`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/material/resolve-material/resolve-material.ts`      |
| Tests          | `src/material/resolve-material/resolve-material.test.ts` |

**Signature**

```ts
interface IResolvedMaterial {
  readonly color: string;
  readonly roughness: number;
  readonly metalness: number;
  readonly clearcoat: number;
  readonly clearcoatRoughness: number;
  readonly maps: IMaterialMaps;
  readonly textureSize: number;
  readonly textureRotation: number;
}
```

**Description** : paramètres effectifs d'un matériau, prêts pour un moteur de rendu (three.js, canevas 2D) : couleur teintée, rugosité et vernis issus de la finition.

**Membres**

- `color` : couleur de base teintée, `#rrggbb`.
- `roughness` : rugosité, dans [0, 1].
- `metalness` : métallicité, dans [0, 1].
- `clearcoat` : intensité du vernis, dans [0, 1].
- `clearcoatRoughness` : rugosité du vernis, dans [0, 1].
- `maps` : cartes de texture.
- `textureSize` : côté d'une répétition de texture (mm).
- `textureRotation` : rotation de la texture (radians).

**Erreurs** : aucune.

**Exemple**

```ts
const { color, clearcoat } = resolveMaterial(walnut);
```

### `resolveMaterial`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `material`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                  |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/material/resolve-material/resolve-material.ts`      |
| Tests          | `src/material/resolve-material/resolve-material.test.ts` |

**Signature**

```ts
function resolveMaterial(material: IMaterial): IResolvedMaterial;
```

**Description** : calcule les paramètres effectifs d'un matériau : la teinte est appliquée à la couleur de base (en lumière linéaire), la finition règle le vernis (mat : aucun, rugosité d'au moins 0,7 ; satiné : 0,6 de rugosité 0,35 ; brillant : 1 de rugosité 0,05). La 2D et la 3D s'en servent pour un rendu cohérent.

**Paramètres**

- `material` : matériau.

**Retour** : les paramètres effectifs.

**Erreurs** : aucune.

**Exemple**

```ts
const resolved = resolveMaterial(
  createMaterial({ color: "#c08040", tint: { color: "#404040", intensity: 0.5 } }),
);
resolved.color; // couleur assombrie
```

### `ISurfacePattern`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `material`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/material/surface-pattern/surface-pattern.ts`      |
| Tests          | `src/material/surface-pattern/surface-pattern.test.ts` |

**Signature**

```ts
interface ISurfacePattern {
  readonly id: string;
  readonly edgeRanges?: readonly string[];
  readonly zones: readonly PatternZone[];
  readonly width: number;
  readonly step: number;
  readonly offset: number;
  readonly normalMap: string;
  readonly strength: number;
  readonly materialId?: string;
}
```

**Description** : motif de surface répété le long d'une ou plusieurs plages de bord : gravure, stries, guillochage, cannelures. Sur les faces, il couvre une bande de largeur `width` depuis le bord ; sur le flanc, toute sa hauteur. Il se répète tous les `step` mm le long du bord. Son relief est rendu par une carte de normales (la géométrie n'est pas déformée) ; il ne s'applique qu'aux extrusions. Le créer avec `createSurfacePattern`, qui contrôle ses valeurs.

**Membres**

- `id` : identifiant, unique dans l'apparence de la pièce.
- `edgeRanges` : noms des plages de bord de la pièce ; absent : tout le pourtour, trous compris.
- `zones` : zones couvertes, au moins une, sans doublon.
- `width` : largeur de la bande sur les faces, mesurée depuis le bord (mm, strictement positive).
- `step` : période du motif le long du bord (mm, strictement positive).
- `offset` : décalage du motif le long du bord (mm).
- `normalMap` : carte de normales d'une période du motif (URL ou data URL).
- `strength` : intensité du relief (positive ou nulle ; 1 : carte telle quelle).
- `materialId` : matériau de la bande ; absent : celui de la zone recouverte.

**Erreurs** : aucune.

**Exemple**

```ts
const grooves: ISurfacePattern = createSurfacePattern({
  id: "stries",
  edgeRanges: ["dos"],
  zones: [ESurfaceZone.SIDE],
  step: 2,
  normalMap: "/textures/strie-n.webp",
});
```

### `ESurfaceZone`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `material`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/material/surface-zone/surface-zone.ts`      |
| Tests          | `src/material/surface-zone/surface-zone.test.ts` |

**Signature**

```ts
const ESurfaceZone = {
  TOP: "top",
  BOTTOM: "bottom",
  SIDE: "side",
  PROFILE: "profile",
  CAP: "cap",
  PATTERN: "pattern",
} as const;
```

**Description** : zone de la surface d'une pièce en volume, à laquelle on associe un matériau : faces haute et basse, flancs, zones profilées par un traitement de bord, extrémités d'un loft, bandes de motif. C'est aussi le type des groupes d'un maillage de `/mesh` (`IMeshGroup.kind`) : une pièce associe ses matériaux aux zones sans dépendre de `/mesh`, et le rendu retrouve le matériau de chaque groupe.

**Valeurs**

- `TOP` (`"top"`) : face haute (z positif).
- `BOTTOM` (`"bottom"`) : face basse.
- `SIDE` (`"side"`) : flancs d'une extrusion, surface latérale d'un loft.
- `PROFILE` (`"profile"`) : zones profilées par un traitement de bord.
- `CAP` (`"cap"`) : extrémités d'un loft.
- `PATTERN` (`"pattern"`) : bandes couvertes par un motif de surface.

**Erreurs** : aucune.

**Exemple**

```ts
const appearance: IPartAppearance = {
  materialId: "noyer",
  zoneMaterials: { [ESurfaceZone.SIDE]: "laiton" },
  patterns: [],
};
```

### `PatternZone`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `material`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/material/surface-zone/surface-zone.ts`      |
| Tests          | `src/material/surface-zone/surface-zone.test.ts` |

**Signature**

```ts
type PatternZone = typeof ESurfaceZone.TOP | typeof ESurfaceZone.BOTTOM | typeof ESurfaceZone.SIDE;
```

**Description** : zone qu'un motif de surface peut couvrir : la bande des faces haute ou basse le long du bord, ou le flanc.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const zones: readonly PatternZone[] = [ESurfaceZone.TOP, ESurfaceZone.SIDE];
```

## schema

### `shapeCommandSchema`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `schema`                                           |
| Point d'entrée | `@etiennea20/adr-shape/schema`                     |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/schema/command-schema/command-schema.ts`      |
| Tests          | `src/schema/command-schema/command-schema.test.ts` |

**Signature**

```ts
const shapeCommandSchema: z.ZodType<ShapeCommand> = z
  .unknown()
  .refine(
    (value) => isWithinDepth(value, MAX_COMMAND_DEPTH),
    `Plus de ${String(MAX_COMMAND_DEPTH)} niveaux d'imbrication.`,
  )
  .pipe(anyCommandSchema);
```

**Description** : schéma d'une commande (`ShapeCommand`), lots compris : pour valider une commande reçue du réseau ou relue d'un journal avant de l'appliquer. Les références (pièce, ancre, repère) ne sont vérifiées qu'à l'application, par `applyCommand`. Une commande trop imbriquée (plus de 150 niveaux de JSON) est refusée.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
socket.on("command", (data: unknown) => {
  state = execute(state, shapeCommandSchema.parse(data));
});
```

### `dimensionSchema`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `schema`                                               |
| Point d'entrée | `@etiennea20/adr-shape/schema`                         |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/schema/dimension-schema/dimension-schema.ts`      |
| Tests          | `src/schema/dimension-schema/dimension-schema.test.ts` |

**Signature**

```ts
const dimensionSchema: z.ZodType<Dimension> = z.discriminatedUnion("kind", [
  z.object({
    ...base,
    kind: z.literal(EDimensionKind.DISTANCE),
    from: pointRefSchema,
    to: pointRefSchema,
    axis: z.enum(EAxis).optional(),
  }),
  z.object({
    ...base,
    kind: z.literal(EDimensionKind.EDGE_LENGTH),
    partId: z.string().min(1),
    edgeRange: z.string().min(1),
  }),
  z.object({
    ...base,
    kind: z.literal(EDimensionKind.EXTENT),
    partId: z.string().min(1),
    axis: z.enum(EAxis),
  }),
  z.object({ ...base, kind: z.literal(EDimensionKind.RADIUS), at: pointRefSchema }),
]);
```

**Description** : schéma d'une cote (union discriminée par `kind`). Vérifie la structure ; les pièces visées sont contrôlées par `shapeDocumentSchema`, les ancres et repères par `validateDocument`.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const dimension = dimensionSchema.parse(JSON.parse(clipboardText));
```

### `shapeDocumentSchema`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `schema`                                             |
| Point d'entrée | `@etiennea20/adr-shape/schema`                       |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/schema/document-schema/document-schema.ts`      |
| Tests          | `src/schema/document-schema/document-schema.test.ts` |

**Signature**

```ts
const shapeDocumentSchema: z.ZodType<IShapeDocument> = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    displayUnit: z.enum(ELengthUnit),
    parts: z.array(partSchema),
    grid: gridSchema,
    dimensions: z.array(dimensionSchema).default([]),
    references: z.array(referenceImageSchema).default([]),
    materials: z.array(materialSchema).default([]),
    metadata: metadataSchema,
  })
  .superRefine((document, context) => {
    const checks = [
      { field: "parts", options: { parts: document.parts } },
      { field: "dimensions", options: { parts: document.parts, dimensions: document.dimensions } },
      { field: "references", options: { references: document.references } },
      { field: "materials", options: { materials: document.materials } },
    ];
    for (const { field, options } of checks) {
      try {
        createDocument(options);
      } catch (error) {
        context.addIssue({ code: "custom", message: (error as ShapeError).message, path: [field] });
        return;
      }
    }
  });
```

**Description** : schéma d'un document à la version courante (`SCHEMA_VERSION`) : pièces valides, identifiants uniques (pièces, cotes, calques, matériaux), ancrages résolubles et sans cycle, cotes sur des pièces existantes (mêmes règles que `createDocument`). `dimensions`, `references` et `materials` valent `[]` s'ils sont absents (documents antérieurs). La validité géométrique reste l'affaire de `validateDocument`. Un document d'une version antérieure passe d'abord par `migrateDocument` (voir `parseShapeDocument`).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const result = shapeDocumentSchema.safeParse(JSON.parse(text));
```

### `vec2Schema`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `schema`                                               |
| Point d'entrée | `@etiennea20/adr-shape/schema`                         |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/schema/geometry-schemas/geometry-schemas.ts`      |
| Tests          | `src/schema/geometry-schemas/geometry-schemas.test.ts` |

**Signature**

```ts
const vec2Schema: z.ZodType<IVec2> = z.object({
  x: coordinateSchema,
  y: coordinateSchema,
});
```

**Description** : schéma d'un point ou d'un vecteur 2D (nombres finis).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Schema.parse({ x: 1, y: 2 });
```

### `anchorSchema`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `schema`                                               |
| Point d'entrée | `@etiennea20/adr-shape/schema`                         |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/schema/geometry-schemas/geometry-schemas.ts`      |
| Tests          | `src/schema/geometry-schemas/geometry-schemas.test.ts` |

**Signature**

```ts
const anchorSchema: z.ZodType<IAnchor> = z.object({
  id: z.string().min(1),
  position: vec2Schema,
  handleIn: vec2Schema,
  handleOut: vec2Schema,
  kind: z.enum(EAnchorKind),
  arc: arcOriginSchema.optional(),
  locked: z.boolean().optional(),
});
```

**Description** : schéma d'une ancre : identifiant non vide, position, poignées, type et origine d'arc facultative.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
anchorSchema.parse({
  id: "a1",
  position: { x: 0, y: 0 },
  handleIn: { x: 0, y: 0 },
  handleOut: { x: 0, y: 0 },
  kind: "sharp",
});
```

### `pathSchema`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `schema`                                               |
| Point d'entrée | `@etiennea20/adr-shape/schema`                         |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/schema/geometry-schemas/geometry-schemas.ts`      |
| Tests          | `src/schema/geometry-schemas/geometry-schemas.test.ts` |

**Signature**

```ts
const pathSchema: z.ZodType<IPath> = z.object({
  anchors: z.array(anchorSchema).min(2),
  closed: z.boolean(),
});
```

**Description** : schéma d'un tracé : au moins deux ancres, ouvert ou fermé.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const path = pathSchema.parse(JSON.parse(text));
```

### `contourSchema`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `schema`                                               |
| Point d'entrée | `@etiennea20/adr-shape/schema`                         |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/schema/geometry-schemas/geometry-schemas.ts`      |
| Tests          | `src/schema/geometry-schemas/geometry-schemas.test.ts` |

**Signature**

```ts
const contourSchema: z.ZodType<IContour> = z
  .object({ outer: pathSchema, holes: z.array(pathSchema) })
  .superRefine((contour, context) => {
    try {
      createContour(contour.outer, contour.holes);
    } catch (error) {
      context.addIssue({ code: "custom", message: (error as ShapeError).message });
    }
  });
```

**Description** : schéma d'un contour : tracés fermés et identifiants d'ancres uniques dans le contour (mêmes règles que `createContour`). La validité géométrique (auto-intersections, trous) reste l'affaire de `validateContour`.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const result = contourSchema.safeParse(input);
```

### `historySchema`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `schema`                                           |
| Point d'entrée | `@etiennea20/adr-shape/schema`                     |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/schema/history-schema/history-schema.ts`      |
| Tests          | `src/schema/history-schema/history-schema.test.ts` |

**Signature**

```ts
const historySchema: z.ZodType<IHistory> = z.object({
  past: z.array(historyEntrySchema),
  future: z.array(historyEntrySchema),
  limit: z.int().min(1),
});
```

**Description** : schéma d'un historique (`IHistory`), pour relire celui sauvegardé avec un brouillon. La concordance avec le document se vérifie à l'usage : `undo` et `redo` lèvent l'erreur d'une commande qui ne s'applique pas.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const history = historySchema.parse(JSON.parse(draft.history));
```

### `materialSchema`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `schema`                                             |
| Point d'entrée | `@etiennea20/adr-shape/schema`                       |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/schema/material-schema/material-schema.ts`      |
| Tests          | `src/schema/material-schema/material-schema.test.ts` |

**Signature**

```ts
const materialSchema: z.ZodType<IMaterial> = z.object({
  id: z.string().min(1),
  name: z.string(),
  color: hexColor,
  maps: z.object({
    color: z.string().optional(),
    normal: z.string().optional(),
    roughness: z.string().optional(),
    metalness: z.string().optional(),
  }),
  roughness: unit,
  metalness: unit,
  tint: z.object({ color: hexColor, intensity: unit }).optional(),
  finish: z.enum(EMaterialFinish),
  textureSize: lengthSchema,
  textureRotation: z.number(),
  metadata: z.record(z.string(), z.unknown()),
});
```

**Description** : schéma d'un matériau : mêmes règles que `createMaterial` (couleurs hexadécimales, rugosité, métallicité et intensité de teinte dans [0, 1], taille de texture strictement positive).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const material = materialSchema.parse(await response.json());
```

### `partAppearanceSchema`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `schema`                                             |
| Point d'entrée | `@etiennea20/adr-shape/schema`                       |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/schema/material-schema/material-schema.ts`      |
| Tests          | `src/schema/material-schema/material-schema.test.ts` |

**Signature**

```ts
const partAppearanceSchema: z.ZodType<IPartAppearance> = z.object({
  materialId: z.string().min(1).optional(),
  zoneMaterials: z.partialRecord(z.enum(ESurfaceZone), z.string().min(1)),
  patterns: z
    .array(surfacePatternSchema)
    .refine(
      (patterns) => new Set(patterns.map(({ id }) => id)).size === patterns.length,
      "Identifiants de motif répétés.",
    ),
});
```

**Description** : schéma de l'apparence d'une pièce : matériau par défaut, matériaux par zone et motifs aux identifiants uniques. L'existence des matériaux et des plages désignés relève de `validateDocument`.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const appearance = partAppearanceSchema.parse({
  materialId: "noyer",
  zoneMaterials: {},
  patterns: [],
});
```

### `IMigration`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `schema`                                 |
| Point d'entrée | `@etiennea20/adr-shape/schema`           |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/schema/migration/migration.ts`      |
| Tests          | `src/schema/migration/migration.test.ts` |

**Signature**

```ts
interface IMigration {
  readonly from: number;
  readonly to: number;
  readonly migrate: (document: Readonly<Record<string, unknown>>) => Record<string, unknown>;
}
```

**Description** : migration d'un document brut d'une version du schéma à la suivante.

**Membres**

- `from` : version lue.
- `to` : version produite : `from + 1`.
- `migrate` : transformation du document brut (sans le modifier).

**Erreurs** : aucune.

**Exemple**

```ts
const renameUnit: IMigration = {
  from: 1,
  to: 2,
  migrate: ({ unit, ...rest }) => ({ ...rest, displayUnit: unit }),
};
```

### `migrateDocument`

| Champ          | Valeur                                   |
| -------------- | ---------------------------------------- |
| Catégorie      | `schema`                                 |
| Point d'entrée | `@etiennea20/adr-shape/schema`           |
| Statut         | stable                                   |
| Depuis         | 0.1.0                                    |
| Source         | `src/schema/migration/migration.ts`      |
| Tests          | `src/schema/migration/migration.test.ts` |

**Signature**

```ts
function migrateDocument(input: unknown, migrations: readonly IMigration[] = MIGRATIONS): unknown;
```

**Description** : porte un document brut (JSON relu) à la version courante du schéma (`SCHEMA_VERSION`) en enchaînant les migrations, une version à la fois. Le document n'est pas validé : voir `parseShapeDocument`.

**Paramètres**

- `input` : document brut.
- `migrations` : migrations disponibles (défaut : celles de la bibliothèque).

**Retour** : le document brut à la version courante (l'entrée elle-même s'il y est déjà).

**Erreurs** : `ShapeError` `INVALID_DOCUMENT` si l'entrée n'est pas un objet ; `UNSUPPORTED_SCHEMA_VERSION` si `schemaVersion` est absente, n'est pas un entier, est postérieure à la version courante ou n'a pas de chemin de migration.

**Exemple**

```ts
const raw = migrateDocument(JSON.parse(text));
```

### `ParseShapeDocumentResult`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `schema`                                                       |
| Point d'entrée | `@etiennea20/adr-shape/schema`                                 |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/schema/parse-shape-document/parse-shape-document.ts`      |
| Tests          | `src/schema/parse-shape-document/parse-shape-document.test.ts` |

**Signature**

```ts
type ParseShapeDocumentResult =
  | {
      readonly success: true;
      readonly document: IShapeDocument;
    }
  | {
      readonly success: false;
      readonly error: ShapeError;
    };
```

**Description** : résultat de `safeParseShapeDocument` : le document, ou l'erreur qu'aurait levée `parseShapeDocument`.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const result: ParseShapeDocumentResult = safeParseShapeDocument(raw);
if (!result.success) console.error(result.error.code);
```

### `parseShapeDocument`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `schema`                                                       |
| Point d'entrée | `@etiennea20/adr-shape/schema`                                 |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/schema/parse-shape-document/parse-shape-document.ts`      |
| Tests          | `src/schema/parse-shape-document/parse-shape-document.test.ts` |

**Signature**

```ts
function parseShapeDocument(input: unknown): IShapeDocument;
```

**Description** : lit un document brut (JSON relu d'un fichier, d'un stockage ou du réseau) : migration à la version courante, puis validation de la structure par `shapeDocumentSchema`, messages en français. Les coordonnées et longueurs sont bornées à `MAX_COORDINATE` (1 km), les métadonnées à 100 niveaux d'imbrication. Les adresses d'images (`references[].source`, cartes des matériaux) ne sont pas vérifiées : filtrer celles d'un document non fiable avant de l'afficher.

**Paramètres**

- `input` : document brut.

**Retour** : le document, typé et cohérent (identifiants, repères, ancrages).

**Erreurs** : `ShapeError` `INVALID_DOCUMENT` si l'entrée n'est pas un document valide (`details.issues` : problèmes Zod, avec leur chemin) ; `UNSUPPORTED_SCHEMA_VERSION` si sa version n'est pas prise en charge.

**Exemple**

```ts
const document = parseShapeDocument(JSON.parse(await file.text()));
```

### `safeParseShapeDocument`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `schema`                                                       |
| Point d'entrée | `@etiennea20/adr-shape/schema`                                 |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/schema/parse-shape-document/parse-shape-document.ts`      |
| Tests          | `src/schema/parse-shape-document/parse-shape-document.test.ts` |

**Signature**

```ts
function safeParseShapeDocument(input: unknown): ParseShapeDocumentResult;
```

**Description** : comme `parseShapeDocument`, sans lever d'erreur : pour afficher le problème à l'utilisateur sans `try`.

**Paramètres**

- `input` : document brut.

**Retour** : le document, ou l'erreur `INVALID_DOCUMENT` ou `UNSUPPORTED_SCHEMA_VERSION`.

**Erreurs** : aucune.

**Exemple**

```ts
const result = safeParseShapeDocument(JSON.parse(text));
if (result.success) load(result.document);
else showError(result.error.message);
```

### `partSchema`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `schema`                                     |
| Point d'entrée | `@etiennea20/adr-shape/schema`               |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/schema/part-schema/part-schema.ts`      |
| Tests          | `src/schema/part-schema/part-schema.test.ts` |

**Signature**

```ts
const partSchema: z.ZodType<IPart> = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    contour: contourSchema,
    namedPoints: z.array(namedPointSchema),
    edgeRanges: z.array(edgeRangeSchema),
    placement: placementSchema,
    locked: z.boolean().default(false),
    metadata: metadataSchema,
    volume: partVolumeSchema.optional(),
    appearance: partAppearanceSchema.optional(),
  })
  .superRefine((part, context) => {
    checkUniqueNames(part.namedPoints, "namedPoints", context);
    checkUniqueNames(part.edgeRanges, "edgeRanges", context);
    checkLocations(part, context);
  });
```

**Description** : schéma d'une pièce : contour, repères aux noms uniques posés sur des ancres existantes, placement, verrou (défaut `false`), métadonnées, volume et apparence facultatifs.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const part = partSchema.parse(JSON.parse(clipboardText));
```

### `referenceImageSchema`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `schema`                                                           |
| Point d'entrée | `@etiennea20/adr-shape/schema`                                     |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/schema/reference-image-schema/reference-image-schema.ts`      |
| Tests          | `src/schema/reference-image-schema/reference-image-schema.test.ts` |

**Signature**

```ts
const referenceImageSchema: z.ZodType<IReferenceImage> = z.object({
  id: z.string().min(1),
  name: z.string(),
  source: z.string(),
  width: lengthSchema,
  height: lengthSchema,
  position: vec2Schema,
  rotation: z.number(),
  scale: lengthSchema,
  opacity: z.number().min(0).max(1),
  visible: z.boolean(),
  locked: z.boolean(),
});
```

**Description** : schéma d'un calque de référence : dimensions de l'image et échelle strictement positives, opacité de 0 à 1.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const reference = referenceImageSchema.parse(saved);
```

### `edgeProfileSchema`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `schema`                                         |
| Point d'entrée | `@etiennea20/adr-shape/schema`                   |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/schema/volume-schema/volume-schema.ts`      |
| Tests          | `src/schema/volume-schema/volume-schema.test.ts` |

**Signature**

```ts
const edgeProfileSchema: z.ZodType<EdgeProfile> = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal(EEdgeProfileKind.FLAT),
    width: lengthSchema,
    edgeThickness: z.number().min(0).max(MAX_COORDINATE),
    microBevel: microBevelSchema.optional(),
  }),
  z.object({ kind: z.literal(EEdgeProfileKind.BEVEL), width: lengthSchema, height: lengthSchema }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CONCAVE),
    width: lengthSchema,
    edgeThickness: z.number().min(0).max(MAX_COORDINATE),
    radius: lengthSchema,
    microBevel: microBevelSchema.optional(),
  }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CONVEX),
    width: lengthSchema,
    edgeThickness: z.number().min(0).max(MAX_COORDINATE),
    bulge: z.number().min(0).max(1),
  }),
  z.object({ kind: z.literal(EEdgeProfileKind.ROUNDED), radius: lengthSchema }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CUSTOM),
    width: lengthSchema,
    depth: lengthSchema,
    curve: pathSchema,
  }),
]);
```

**Description** : schéma d'un profil de bord : préréglage et paramètres. Les règles qui dépendent de la pièce (épaisseur au bord sous l'épaisseur, rayon du creux, courbe monotone) relèvent de `validatePartVolume`.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const profile = edgeProfileSchema.parse({ kind: "rounded", radius: 3 });
```

### `partVolumeSchema`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `schema`                                         |
| Point d'entrée | `@etiennea20/adr-shape/schema`                   |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/schema/volume-schema/volume-schema.ts`      |
| Tests          | `src/schema/volume-schema/volume-schema.test.ts` |

**Signature**

```ts
const partVolumeSchema: z.ZodType<PartVolume> = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal(EVolumeKind.EXTRUSION),
    thickness: lengthSchema,
    offset: coordinateSchema.optional(),
    edges: z.array(edgeTreatmentSchema),
  }),
  z.object({
    kind: z.literal(EVolumeKind.LOFT),
    axis: z.object({ from: vec2Schema, to: vec2Schema }),
    sections: z.array(z.object({ position: z.number().min(0).max(1), path: pathSchema })).min(2),
    interpolation: z.enum(ESectionInterpolation),
    offset: coordinateSchema.optional(),
  }),
]);
```

**Description** : schéma du volume d'une pièce : plaque (épaisseur strictement positive, traitements aux identifiants quelconques) ou loft (axe, au moins deux sections de positions dans [0, 1]).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const volume = partVolumeSchema.parse({ kind: "extrusion", thickness: 4, edges: [] });
```

## mesh-build

### `edgeProfileDepth`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `mesh-build`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/mesh-build/edge-profile-depth/edge-profile-depth.ts`      |
| Tests          | `src/mesh-build/edge-profile-depth/edge-profile-depth.test.ts` |

**Signature**

```ts
function edgeProfileDepth(
  profile: EdgeProfile,
  distance: number,
  thickness: number,
  faces: EEdgeFace,
): number;
```

**Description** : profondeur qu'un profil de bord retire sur une face, à une distance donnée du bord. C'est la fonction que le maillage applique en chaque point : la face descend de cette profondeur.

**Paramètres**

- `profile` : profil.
- `distance` : distance au bord (mm, positive ou nulle).
- `thickness` : épaisseur de la pièce (mm).
- `faces` : faces touchées (la profondeur d'un amincissement se partage entre elles).

**Retour** : la profondeur (mm), nulle au-delà de la largeur du profil. Elle n'est pas bornée par l'épaisseur minimale (le maillage le fait).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si l'épaisseur n'est pas strictement positive ou si la distance est négative.

**Exemple**

```ts
const grind = { kind: EEdgeProfileKind.FLAT, width: 20, edgeThickness: 0.4 } as const;
edgeProfileDepth(grind, 0, 4, EEdgeFace.BOTH); // 1,8 : (4 − 0,4) / 2
edgeProfileDepth(grind, 10, 4, EEdgeFace.BOTH); // 0,9
```

### `edgeProfileCurve`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `mesh-build`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                                   |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/mesh-build/edge-profile-depth/edge-profile-depth.ts`      |
| Tests          | `src/mesh-build/edge-profile-depth/edge-profile-depth.test.ts` |

**Signature**

```ts
function edgeProfileCurve(
  profile: EdgeProfile,
  thickness: number,
  faces: EEdgeFace,
  samples = 64,
): readonly IVec2[];
```

**Description** : courbe d'un profil de bord dans le plan (distance au bord, profondeur retirée), du bord à la fin du profil, ruptures de pente comprises : pour dessiner l'aperçu d'un éditeur de profil.

**Paramètres**

- `profile` : profil.
- `thickness` : épaisseur de la pièce (mm).
- `faces` : faces touchées.
- `samples` : nombre d'intervalles réguliers (défaut 64).

**Retour** : les points (x : distance, y : profondeur, en mm), de distance croissante.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si l'épaisseur n'est pas strictement positive ou si `samples` n'est pas un entier ≥ 1.

**Exemple**

```ts
const points = edgeProfileCurve({ kind: EEdgeProfileKind.ROUNDED, radius: 3 }, 6, EEdgeFace.BOTH);
const d = points.map(({ x, y }) => `${x},${-y}`).join(" ");
```

### `meshDocument`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `mesh-build`                                         |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                         |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/mesh-build/mesh-document/mesh-document.ts`      |
| Tests          | `src/mesh-build/mesh-document/mesh-document.test.ts` |

**Signature**

```ts
function meshDocument(document: IShapeDocument, options: IMeshOptions = {}): IDocumentMesh;
```

**Description** : maille toutes les pièces d'un document, chacune dans son repère local avec la matrice de son placement. Une pièce dont le contour ou le volume est invalide n'est pas maillée : ses problèmes rejoignent `issues`, rattachés à la pièce. Un placement impossible laisse les pièces à l'identité. À utiliser pour l'aperçu 3D d'un document en cours d'édition, qui ne doit jamais lever.

**Paramètres**

- `document` : document.
- `options` : réglages du maillage, communs à toutes les pièces.

**Retour** : les pièces maillées et les problèmes des autres.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si un réglage est hors de son domaine ou si une pièce dépasse `maxVertices` sommets.

**Exemple**

```ts
const { parts, issues } = meshDocument(document, { tolerance: 0.2 });
const merged = mergeDocumentMesh({ parts, issues });
```

### `IMeshOptions`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `mesh-build`                                       |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                       |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/mesh-build/mesh-options/mesh-options.ts`      |
| Tests          | `src/mesh-build/mesh-options/mesh-options.test.ts` |

**Signature**

```ts
interface IMeshOptions {
  readonly tolerance?: number;
  readonly maxEdgeLength?: number;
  readonly profileEdgeLength?: number;
  readonly minThickness?: number;
  readonly creaseAngle?: number;
  readonly loftStations?: number;
  readonly sectionSamples?: number;
  readonly defaultVolume?: PartVolume;
  readonly maxVertices?: number;
}
```

**Description** : réglages du maillage d'une pièce : précision, densité, épaisseur minimale, arêtes vives, finesse d'un loft et volume par défaut.

**Membres**

- `tolerance` : écart toléré entre la surface vraie et le maillage, contour aplati compris (mm, défaut 0,1).
- `maxEdgeLength` : plus longue arête du maillage (mm, défaut : un quarantième de la diagonale de la pièce).
- `profileEdgeLength` : plus courte arête créée pour suivre un profil de bord (mm, défaut 1).
- `minThickness` : épaisseur plancher : un profil plus profond est borné (mm, défaut `DEFAULT_MIN_THICKNESS`).
- `creaseAngle` : angle au-delà duquel deux faces voisines gardent une arête vive (radians, défaut π/6).
- `loftStations` : nombre de stations le long de l'axe d'un loft (défaut 48).
- `sectionSamples` : nombre de points de chaque section d'un loft (défaut 64).
- `defaultVolume` : volume d'une pièce qui n'en a pas (défaut : plaque de 3 mm).
- `maxVertices` : nombre maximal de sommets du plan d'une pièce (défaut 1 000 000).

**Erreurs** : aucune.

**Exemple**

```ts
const preview: IMeshOptions = { tolerance: 0.2, maxEdgeLength: 20 };
const fabrication: IMeshOptions = { tolerance: 0.01, profileEdgeLength: 0.2 };
```

### `meshPart`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `mesh-build`                                 |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                 |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/mesh-build/mesh-part/mesh-part.ts`      |
| Tests          | `src/mesh-build/mesh-part/mesh-part.test.ts` |

**Signature**

```ts
function meshPart(part: IPart, options: IMeshOptions = {}): IMeshData;
```

**Description** : maille le volume d'une pièce dans son repère local : plaque d'épaisseur constante aux bords éventuellement profilés, ou loft ajusté au contour. Une pièce sans volume reçoit `options.defaultVolume`. Le maillage est fermé, orienté vers l'extérieur, et ses zones (faces, flanc, profils, extrémités, bandes des motifs de surface d'une plaque) permettent un matériau par zone. À utiliser pour l'aperçu 3D, un export STL / GLB ou un calcul de volume ; pour un document entier, préférer `meshDocument`, qui ne lève pas.

**Paramètres**

- `part` : pièce.
- `options` : réglages du maillage.

**Retour** : le maillage, dans le repère local de la pièce (mm).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si un réglage est hors de son domaine ou si le plan dépasse `maxVertices` sommets, `INVALID_PATH` si le contour a une erreur, `INVALID_VOLUME` si le volume en a une (section plate, loft hors du contour…) ; les problèmes dans `details.issues`.

**Exemple**

```ts
const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
  volume: createExtrusion(4),
});
const mesh = meshPart(plate, { tolerance: 0.05 });
analyzeMesh(mesh).volume; // ≈ 9600
```

### `IPartSection`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `mesh-build`                                       |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                       |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/mesh-build/section-part/section-part.ts`      |
| Tests          | `src/mesh-build/section-part/section-part.test.ts` |

**Signature**

```ts
interface IPartSection {
  readonly polygons: readonly (readonly IVec2[])[];
}
```

**Description** : coupe d'une pièce par un plan vertical.

**Membres**

- `polygons` : polygones fermés, dans le sens trigonométrique : x = abscisse le long de la droite depuis `from` (mm), y = cote z (mm). Plusieurs polygones si la droite traverse un trou ou sort de la pièce puis y rentre.

**Erreurs** : aucune.

**Exemple**

```ts
const { polygons }: IPartSection = sectionPart(plate, { from: vec2(0, 20), to: vec2(60, 20) });
```

### `sectionPart`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `mesh-build`                                       |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                       |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/mesh-build/section-part/section-part.ts`      |
| Tests          | `src/mesh-build/section-part/section-part.test.ts` |

**Signature**

```ts
function sectionPart(part: IPart, line: ILineSegment, options: IMeshOptions = {}): IPartSection;
```

**Description** : coupe une pièce par le plan vertical qui contient une droite de son repère : le maillage de la pièce est tranché, la coupe a donc sa précision (`options.tolerance`). La droite est prolongée au-delà de ses extrémités ; seule sa direction et son origine comptent. À utiliser pour afficher le profil d'une pièce en coupe (épaisseur, bords profilés, loft).

**Paramètres**

- `part` : pièce.
- `line` : droite de coupe, dans le repère de la pièce (mm), de longueur non nulle.
- `options` : réglages du maillage.

**Retour** : la coupe ; sans polygone si la droite ne traverse pas la pièce.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la droite est de longueur nulle ou si un réglage est hors de son domaine, `INVALID_PATH` si le contour a une erreur, `INVALID_VOLUME` si le volume en a une.

**Exemple**

```ts
const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
  volume: createExtrusion(4),
});
sectionPart(plate, { from: vec2(-10, 20), to: vec2(70, 20) }).polygons;
// [[{ x: 10, y: -2 }, { x: 70, y: -2 }, { x: 70, y: 2 }, …]] (à l'ordre des points près)
```

### `surfaceHeightsAt`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `mesh-build`                                             |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                             |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/mesh-build/surface-heights/surface-heights.ts`      |
| Tests          | `src/mesh-build/surface-heights/surface-heights.test.ts` |

**Signature**

```ts
function surfaceHeightsAt(
  part: IPart,
  point: IVec2,
  options: IMeshOptions = {},
):
  | {
      readonly top: number;
      readonly bottom: number;
    }
  | undefined;
```

**Description** : cotes des faces supérieure et inférieure d'une pièce en un point de son repère, telles que les donne le maillage (profils de bord, épaisseur plancher et loft compris, à la tolérance près). Une pièce sans volume reçoit `options.defaultVolume`. À utiliser pour poser un élément sur une pièce, afficher une cote d'épaisseur ou vérifier une épaisseur minimale sans mailler.

**Paramètres**

- `part` : pièce.
- `point` : point du repère de la pièce (mm).
- `options` : réglages du maillage.

**Retour** : les cotes (mm), ou `undefined` si le point est hors de la matière (hors du contour, dans un trou, hors du loft).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si un réglage est hors de son domaine, `INVALID_PATH` si le contour a une erreur, `INVALID_VOLUME` si le volume en a une.

**Exemple**

```ts
const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
  volume: createExtrusion(4),
});
surfaceHeightsAt(plate, vec2(30, 20)); // { top: 2, bottom: -2 }
surfaceHeightsAt(plate, vec2(80, 20)); // undefined
```

## mesh-data

### `IBox3`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `mesh-data`                                       |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                      |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/mesh-data/analyze-mesh/analyze-mesh.ts`      |
| Tests          | `src/mesh-data/analyze-mesh/analyze-mesh.test.ts` |

**Signature**

```ts
interface IBox3 {
  readonly min: IVec3;
  readonly max: IVec3;
}
```

**Description** : boîte englobante de l'espace (mm).

**Membres**

- `min` : coin minimal.
- `max` : coin maximal.

**Erreurs** : aucune.

**Exemple**

```ts
const height = bounds.max.z - bounds.min.z;
```

### `IMeshReport`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `mesh-data`                                       |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                      |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/mesh-data/analyze-mesh/analyze-mesh.ts`      |
| Tests          | `src/mesh-data/analyze-mesh/analyze-mesh.test.ts` |

**Signature**

```ts
interface IMeshReport {
  readonly watertight: boolean;
  readonly boundaryEdges: number;
  readonly nonManifoldEdges: number;
  readonly volume: number;
  readonly area: number;
  readonly bounds: IBox3;
}
```

**Description** : bilan d'un maillage : étanchéité, défauts de topologie, volume et aire.

**Membres**

- `watertight` : maillage fermé et orienté : chaque arête (sommets soudés par position) est partagée par exactement deux triangles qui la parcourent en sens opposés.
- `boundaryEdges` : arêtes portées par un seul triangle (bords ouverts).
- `nonManifoldEdges` : arêtes portées par plus de deux triangles, ou deux fois dans le même sens.
- `volume` : volume (mm³), positif si les triangles sont orientés vers l'extérieur.
- `area` : aire de la surface (mm²).
- `bounds` : boîte englobante des sommets.

**Erreurs** : aucune.

**Exemple**

```ts
if (!report.watertight) warn(`${report.boundaryEdges} arêtes ouvertes`);
```

### `analyzeMesh`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `mesh-data`                                       |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                      |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/mesh-data/analyze-mesh/analyze-mesh.ts`      |
| Tests          | `src/mesh-data/analyze-mesh/analyze-mesh.test.ts` |

**Signature**

```ts
function analyzeMesh(mesh: IMeshData, weldTolerance = 0): IMeshReport;
```

**Description** : analyse un maillage : étanchéité (arêtes soudées par position), défauts de topologie, volume, aire et boîte englobante. Sert aux tests, à l'estimation d'une masse (volume × masse volumique) et au contrôle d'un fichier avant impression 3D.

**Paramètres**

- `mesh` : maillage.
- `weldTolerance` : pas de soudure des sommets (mm, défaut 0 : positions identiques).

**Retour** : le bilan.

**Erreurs** : aucune.

**Exemple**

```ts
const { watertight, volume } = analyzeMesh(meshPart(plate));
const grams = (volume / 1000) * 7.85; // acier, g/cm³
```

### `mergeDocumentMesh`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `mesh-data`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                                    |
| Statut         | stable                                                          |
| Depuis         | 0.1.0                                                           |
| Source         | `src/mesh-data/merge-document-mesh/merge-document-mesh.ts`      |
| Tests          | `src/mesh-data/merge-document-mesh/merge-document-mesh.test.ts` |

**Signature**

```ts
function mergeDocumentMesh(documentMesh: IDocumentMesh): IMeshData;
```

**Description** : fusionne les pièces d'un maillage de document en un seul maillage, dans le repère du document : placements appliqués, zones conservées et rattachées à leur pièce (`partId`). Pour un export (STL), une analyse globale ou un rendu en une seule géométrie.

**Paramètres**

- `documentMesh` : maillage du document.

**Retour** : le maillage fusionné ; vide si aucune pièce n'est maillée.

**Erreurs** : aucune.

**Exemple**

```ts
const merged = mergeDocumentMesh(meshDocument(document));
analyzeMesh(merged).volume;
```

### `IVec3`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `mesh-data`                                 |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/mesh-data/mesh-data/mesh-data.ts`      |
| Tests          | `src/mesh-data/mesh-data/mesh-data.test.ts` |

**Signature**

```ts
interface IVec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
```

**Description** : point ou vecteur de l'espace (mm). Le plan de la pièce est le plan (x, y), l'épaisseur va selon z.

**Membres**

- `x` : abscisse (mm).
- `y` : ordonnée (mm).
- `z` : cote (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const up: IVec3 = { x: 0, y: 0, z: 1 };
```

### `IMeshGroup`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `mesh-data`                                 |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/mesh-data/mesh-data/mesh-data.ts`      |
| Tests          | `src/mesh-data/mesh-data/mesh-data.test.ts` |

**Signature**

```ts
interface IMeshGroup {
  readonly kind: ESurfaceZone;
  readonly start: number;
  readonly count: number;
  readonly treatmentId?: string;
  readonly patternId?: string;
  readonly coveredZone?: PatternZone;
  readonly partId?: string;
}
```

**Description** : zone d'un maillage : une plage contiguë de `indices`, d'une seule nature.

**Membres**

- `kind` : nature de la zone.
- `start` : premier indice de la zone dans `indices`.
- `count` : nombre d'indices (multiple de 3).
- `treatmentId` : traitement de bord de la zone (`PROFILE`).
- `patternId` : motif de surface de la zone (`PATTERN`), identifiant dans l'apparence de la pièce.
- `coveredZone` : zone recouverte par le motif (`PATTERN`) : son matériau sert sous la carte de normales du motif, sauf si le motif a le sien.
- `partId` : pièce de la zone, dans un maillage fusionné (`mergeDocumentMesh`).

**Erreurs** : aucune.

**Exemple**

```ts
const triangles = group.count / 3;
```

### `IMeshData`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `mesh-data`                                 |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/mesh-data/mesh-data/mesh-data.ts`      |
| Tests          | `src/mesh-data/mesh-data/mesh-data.test.ts` |

**Signature**

```ts
interface IMeshData {
  readonly positions: Float32Array;
  readonly normals: Float32Array;
  readonly uvs: Float32Array;
  readonly indices: Uint32Array;
  readonly groups: readonly IMeshGroup[];
}
```

**Description** : maillage indexé en tableaux typés, transférables d'un Web Worker sans copie. Les triangles sont orientés dans le sens trigonométrique vus de l'extérieur ; un sommet est dupliqué là où la normale ou les coordonnées de texture changent (arêtes vives, couture).

**Membres**

- `positions` : positions x, y, z (mm), trois valeurs par sommet.
- `normals` : normales unitaires vers l'extérieur, trois valeurs par sommet.
- `uvs` : coordonnées de texture en mm, deux valeurs par sommet : (x, y) sur les faces, (abscisse curviligne, z) sur les flancs, (abscisse curviligne, position sur l'axe) sur un loft. Une texture garde ainsi son échelle réelle.
- `indices` : indices des sommets, trois par triangle.
- `groups` : zones, contiguës, qui couvrent tous les indices.

**Erreurs** : aucune.

**Exemple**

```ts
const triangleCount = mesh.indices.length / 3;
```

### `IPartMesh`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `mesh-data`                                 |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/mesh-data/mesh-data/mesh-data.ts`      |
| Tests          | `src/mesh-data/mesh-data/mesh-data.test.ts` |

**Signature**

```ts
interface IPartMesh {
  readonly partId: string;
  readonly mesh: IMeshData;
  readonly matrix: IMatrix2D;
}
```

**Description** : maillage d'une pièce, dans son repère local, avec son placement dans le document.

**Membres**

- `partId` : identifiant de la pièce.
- `mesh` : maillage, repère local de la pièce.
- `matrix` : matrice locale → document (placement résolu).

**Erreurs** : aucune.

**Exemple**

```ts
const world = transformMesh(partMesh.mesh, partMesh.matrix);
```

### `IDocumentMesh`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `mesh-data`                                 |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/mesh-data/mesh-data/mesh-data.ts`      |
| Tests          | `src/mesh-data/mesh-data/mesh-data.test.ts` |

**Signature**

```ts
interface IDocumentMesh {
  readonly parts: readonly IPartMesh[];
  readonly issues: readonly IDocumentIssue[];
}
```

**Description** : maillage d'un document : une entrée par pièce maillée, et les problèmes des pièces écartées.

**Membres**

- `parts` : pièces maillées, dans l'ordre du document.
- `issues` : problèmes bloquants des pièces non maillées (contour ou volume invalide).

**Erreurs** : aucune.

**Exemple**

```ts
const { parts, issues } = meshDocument(document);
```

### `transformMesh`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mesh-data`                                           |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                          |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/mesh-data/transform-mesh/transform-mesh.ts`      |
| Tests          | `src/mesh-data/transform-mesh/transform-mesh.test.ts` |

**Signature**

```ts
function transformMesh(mesh: IMeshData, matrix: IMatrix2D): IMeshData;
```

**Description** : applique une transformation du plan (placement d'une pièce) à un maillage : positions et normales en x, y ; z et coordonnées de texture inchangés. Un miroir inverse le sens des triangles, pour que les normales restent sortantes.

**Paramètres**

- `mesh` : maillage, dans le repère local de la pièce.
- `matrix` : matrice locale → document, inversible.

**Retour** : le maillage transformé (nouveaux tableaux).

**Erreurs** : `ShapeError` `SINGULAR_MATRIX` si la matrice n'est pas inversible.

**Exemple**

```ts
const world = transformMesh(partMesh.mesh, partMesh.matrix);
```

## mesh-export

### `IExportGlbOptions`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `mesh-export`                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                    |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/mesh-export/export-glb/export-glb.ts`      |
| Tests          | `src/mesh-export/export-glb/export-glb.test.ts` |

**Signature**

```ts
interface IExportGlbOptions {
  readonly name?: string;
  readonly colors?: Partial<Readonly<Record<ESurfaceZone, string>>>;
}
```

**Description** : options de `exportGlb`.

**Membres**

- `name` : nom de la scène (défaut `adr-shape`).
- `colors` : couleur de base par zone, `#rgb` ou `#rrggbb` en sRGB (défaut : une couleur neutre par zone).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IExportGlbOptions = { name: "plaque", colors: { profile: "#f0c080" } };
```

### `exportGlb`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `mesh-export`                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                    |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/mesh-export/export-glb/export-glb.ts`      |
| Tests          | `src/mesh-export/export-glb/export-glb.test.ts` |

**Signature**

```ts
function exportGlb(mesh: IDocumentMesh, options: IExportGlbOptions = {}): Uint8Array;
```

**Description** : exporte un maillage de document au format GLB (glTF 2.0 binaire), pour un aperçu fidèle dans un visualiseur ou un logiciel 3D : un nœud par pièce (nommé d'après `partId`, avec la matrice de son placement), une primitive par zone avec son matériau PBR de base (une couleur par nature de zone), normales lissées et coordonnées de texture (mm) conservées. Les données restent en millimètres, z vers le haut ; le nœud racine les ramène aux conventions de glTF (mètres, y vers le haut) par une échelle de 0,001 et une rotation.

**Paramètres**

- `mesh` : maillage du document.
- `options` : nom de la scène (`adr-shape` par défaut) et couleurs des zones (`#rgb` ou `#rrggbb`, sRGB).

**Retour** : les octets du fichier.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si une couleur n'est pas hexadécimale.

**Exemple**

```ts
const bytes = exportGlb(meshDocument(document), { colors: { profile: "#f0c080" } });
const blob = new Blob([bytes], { type: "model/gltf-binary" });
```

### `IExportStlOptions`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `mesh-export`                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                    |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/mesh-export/export-stl/export-stl.ts`      |
| Tests          | `src/mesh-export/export-stl/export-stl.test.ts` |

**Signature**

```ts
interface IExportStlOptions {
  readonly format?: EStlFormat;
  readonly name?: string;
}
```

**Description** : options de `exportStl`.

**Membres**

- `format` : encodage (défaut : binaire).
- `name` : nom du solide (défaut `mesh`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IExportStlOptions = { format: EStlFormat.ASCII, name: "plaque" };
```

### `exportStl`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `mesh-export`                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                    |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/mesh-export/export-stl/export-stl.ts`      |
| Tests          | `src/mesh-export/export-stl/export-stl.test.ts` |

**Signature**

```ts
function exportStl(
  mesh: IMeshData | IDocumentMesh,
  options: IExportStlOptions = {},
): Uint8Array | string;
```

**Description** : exporte un maillage au format STL, en millimètres (l'unité attendue par les logiciels d'impression 3D et d'usinage). Un maillage de document est d'abord fusionné, placements appliqués. Les normales de facette sont recalculées depuis les sommets ; les zones, normales lissées et coordonnées de texture ne sont pas conservées (le format ne les connaît pas). À utiliser pour l'impression 3D ou la fabrication ; pour un aperçu fidèle, préférer GLB.

**Paramètres**

- `mesh` : maillage d'une pièce, ou d'un document.
- `options` : encodage (binaire par défaut) et nom du solide (`mesh` par défaut).

**Retour** : les octets du fichier en binaire, son texte en ASCII.

**Erreurs** : aucune.

**Exemple**

```ts
const bytes = exportStl(meshDocument(document)) as Uint8Array;
const blob = new Blob([bytes], { type: "model/stl" });
const text = exportStl(meshPart(part), { format: EStlFormat.ASCII, name: "plaque" });
```

### `EStlFormat`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `mesh-export`                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                    |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/mesh-export/stl-format/stl-format.ts`      |
| Tests          | `src/mesh-export/export-stl/export-stl.test.ts` |

**Signature**

```ts
const EStlFormat = {
  BINARY: "binary",
  ASCII: "ascii",
} as const;
```

**Description** : encodage d'un fichier STL : binaire (compact, le plus répandu) ou texte ASCII (lisible).

**Valeurs**

- `BINARY` (`"binary"`) : sTL binaire : 50 octets par triangle.
- `ASCII` (`"ascii"`) : sTL ASCII : `solid` … `endsolid`.

**Erreurs** : aucune.

**Exemple**

```ts
const text = exportStl(mesh, { format: EStlFormat.ASCII });
```

## mesh-worker

### `exposeMeshWorker`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `mesh-worker`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                                    |
| Statut         | stable                                                          |
| Depuis         | 0.1.0                                                           |
| Source         | `src/mesh-worker/expose-mesh-worker/expose-mesh-worker.ts`      |
| Tests          | `src/mesh-worker/mesh-worker-client/mesh-worker-client.test.ts` |

**Signature**

```ts
function exposeMeshWorker(port: IMeshWorkerPort): () => void;
```

**Description** : côté worker : répond aux requêtes de `createMeshWorkerClient` reçues sur le canal, en maillant le document hors du fil principal. Les tampons des maillages sont transférés (sans copie) ; une erreur est renvoyée à la page, qui la relève avec sa classe (`ShapeError` comprise). Les autres messages du canal sont ignorés. À appeler une fois dans le module du worker ; le maillage d'un document modifié se fait ainsi sans figer l'interface.

**Paramètres**

- `port` : canal : `self` dans un worker, ou un `MessagePort`.

**Retour** : la fonction qui cesse d'écouter le canal.

**Erreurs** : aucune.

**Exemple**

```ts
// mesh.worker.ts
import { exposeMeshWorker } from "@etiennea20/adr-shape/mesh";
exposeMeshWorker(self);
```

### `IMeshWorkerClient`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `mesh-worker`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                                    |
| Statut         | stable                                                          |
| Depuis         | 0.1.0                                                           |
| Source         | `src/mesh-worker/mesh-worker-client/mesh-worker-client.ts`      |
| Tests          | `src/mesh-worker/mesh-worker-client/mesh-worker-client.test.ts` |

**Signature**

```ts
interface IMeshWorkerClient {
  meshDocument(document: IShapeDocument, options?: IMeshOptions): Promise<IDocumentMesh>;
  dispose(): void;
}
```

**Description** : client d'un worker de maillage, créé par `createMeshWorkerClient`.

**Membres**

- `meshDocument` : maille un document dans le worker ; même résultat et mêmes erreurs que `meshDocument`. Rejetée si le client est fermé.
- `dispose` : cesse d'écouter le canal et rejette les requêtes en attente (le worker n'est pas arrêté).

**Erreurs** : aucune.

**Exemple**

```ts
const client: IMeshWorkerClient = createMeshWorkerClient(worker);
const mesh = await client.meshDocument(document);
client.dispose();
```

### `createMeshWorkerClient`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `mesh-worker`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                                    |
| Statut         | stable                                                          |
| Depuis         | 0.1.0                                                           |
| Source         | `src/mesh-worker/mesh-worker-client/mesh-worker-client.ts`      |
| Tests          | `src/mesh-worker/mesh-worker-client/mesh-worker-client.test.ts` |

**Signature**

```ts
function createMeshWorkerClient(port: IMeshWorkerPort): IMeshWorkerClient;
```

**Description** : côté page : client d'un worker qui appelle `exposeMeshWorker`. Chaque requête porte un identifiant, ce qui permet d'en avoir plusieurs en cours ; les maillages reçus sont transférés sans copie. À utiliser pour mailler un document en cours d'édition sans figer l'interface (aperçu 3D).

**Paramètres**

- `port` : canal : un `Worker`, ou un `MessagePort`.

**Retour** : le client.

**Erreurs** : aucune.

**Exemple**

```ts
const worker = new Worker(new URL("./mesh.worker.ts", import.meta.url), { type: "module" });
const client = createMeshWorkerClient(worker);
const { parts, issues } = await client.meshDocument(document, { tolerance: 0.2 });
```

### `IMeshWorkerPort`

| Champ          | Valeur                                                          |
| -------------- | --------------------------------------------------------------- |
| Catégorie      | `mesh-worker`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mesh`                                    |
| Statut         | stable                                                          |
| Depuis         | 0.1.0                                                           |
| Source         | `src/mesh-worker/mesh-worker-port/mesh-worker-port.ts`          |
| Tests          | `src/mesh-worker/mesh-worker-client/mesh-worker-client.test.ts` |

**Signature**

```ts
interface IMeshWorkerPort {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  addEventListener(type: "message", listener: (event: { data: unknown }) => void): void;
  removeEventListener(type: "message", listener: (event: { data: unknown }) => void): void;
  start?(): void;
}
```

**Description** : canal de messages commun à `Worker`, `MessagePort` et au `self` d'un worker : ce dont ont besoin `exposeMeshWorker` et `createMeshWorkerClient`, sans dépendre du DOM.

**Membres**

- `postMessage` : envoie un message, en transférant les tampons listés (sans copie).
- `addEventListener` : écoute les messages.
- `removeEventListener` : cesse d'écouter.
- `start` : démarre la réception (exigé par un `MessagePort` écouté par `addEventListener`).

**Erreurs** : aucune.

**Exemple**

```ts
const port: IMeshWorkerPort = new Worker(new URL("./mesh.worker.ts", import.meta.url), {
  type: "module",
});
```

## texture

### `IColorAdjustment`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `texture`                                       |
| Point d'entrée | `@etiennea20/adr-shape/texture`                 |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/texture/adjust-color/adjust-color.ts`      |
| Tests          | `src/texture/adjust-color/adjust-color.test.ts` |

**Signature**

```ts
interface IColorAdjustment {
  readonly brightness?: number;
  readonly contrast?: number;
  readonly saturation?: number;
  readonly gamma?: number;
}
```

**Description** : réglages de couleur d'une image (`adjustColor`). Chaque réglage absent est neutre.

**Membres**

- `brightness` : luminosité ajoutée, de −1 (noir) à 1 (blanc) ; 0 neutre.
- `contrast` : contraste, de −1 (gris uni) à 1 (presque binaire) ; 0 neutre.
- `saturation` : saturation, de −1 (niveaux de gris) à 1 (doublée) ; 0 neutre.
- `gamma` : gamma, strictement positif : au-dessus de 1, éclaircit les tons moyens ; 1 neutre.

**Erreurs** : aucune.

**Exemple**

```ts
const adjustment: IColorAdjustment = { brightness: 0.1, saturation: -0.3 };
```

### `adjustColor`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `texture`                                       |
| Point d'entrée | `@etiennea20/adr-shape/texture`                 |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/texture/adjust-color/adjust-color.ts`      |
| Tests          | `src/texture/adjust-color/adjust-color.test.ts` |

**Signature**

```ts
function adjustColor(image: IPixelBuffer, adjustment: IColorAdjustment): IPixelBuffer;
```

**Description** : applique des réglages de couleur, dans l'ordre : luminosité, contraste (autour du gris moyen), saturation (écart à la luminance), puis gamma. L'alpha n'est pas modifié.

**Paramètres**

- `image` : image.
- `adjustment` : réglages.

**Retour** : l'image réglée (nouveau tampon).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image invalide, un réglage hors de [−1, 1] ou un gamma qui n'est pas strictement positif.

**Exemple**

```ts
const warmer = adjustColor(texture, { brightness: 0.05, contrast: 0.2, gamma: 1.1 });
```

### `createPixelBuffer`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `texture`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/texture`                               |
| Statut         | stable                                                        |
| Depuis         | 0.1.0                                                         |
| Source         | `src/texture/create-pixel-buffer/create-pixel-buffer.ts`      |
| Tests          | `src/texture/create-pixel-buffer/create-pixel-buffer.test.ts` |

**Signature**

```ts
function createPixelBuffer(
  width: number,
  height: number,
  fill: readonly [number, number, number, number] = [0, 0, 0, 0],
): IPixelBuffer;
```

**Description** : crée une image d'une couleur unie (noir transparent par défaut).

**Paramètres**

- `width` : largeur (pixels, entier de 1 à 16 384).
- `height` : hauteur (pixels, entier de 1 à 16 384).
- `fill` : couleur RGBA, chaque composante de 0 à 255.

**Retour** : l'image.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une dimension ou une composante invalide.

**Exemple**

```ts
const white = createPixelBuffer(256, 256, [255, 255, 255, 255]);
```

### `createThumbnail`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `texture`                                               |
| Point d'entrée | `@etiennea20/adr-shape/texture`                         |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/texture/create-thumbnail/create-thumbnail.ts`      |
| Tests          | `src/texture/create-thumbnail/create-thumbnail.test.ts` |

**Signature**

```ts
function createThumbnail(image: IPixelBuffer, size: number): IPixelBuffer;
```

**Description** : crée une miniature carrée : le plus grand carré centré de l'image, redimensionné.

**Paramètres**

- `image` : image.
- `size` : côté de la miniature (pixels).

**Retour** : la miniature.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image ou une taille invalide.

**Exemple**

```ts
const thumbnail = createThumbnail(texture, 128);
```

### `IImageVariant`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `texture`                                             |
| Point d'entrée | `@etiennea20/adr-shape/texture`                       |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/texture/create-variants/create-variants.ts`      |
| Tests          | `src/texture/create-variants/create-variants.test.ts` |

**Signature**

```ts
interface IImageVariant {
  readonly size: number;
  readonly image: IPixelBuffer;
}
```

**Description** : variante de résolution d'une image.

**Membres**

- `size` : taille demandée : plus grand côté maximal (pixels).
- `image` : image réduite (ou l'originale si elle est déjà assez petite).

**Erreurs** : aucune.

**Exemple**

```ts
const [{ size, image }] = createVariants(texture, [512]);
```

### `createVariants`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `texture`                                             |
| Point d'entrée | `@etiennea20/adr-shape/texture`                       |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/texture/create-variants/create-variants.ts`      |
| Tests          | `src/texture/create-variants/create-variants.test.ts` |

**Signature**

```ts
function createVariants(image: IPixelBuffer, sizes: readonly number[]): IImageVariant[];
```

**Description** : crée des variantes de résolution d'une image (chargement progressif, appareils modestes) : pour chaque taille, l'image réduite par moyenne de zone pour que son plus grand côté ne la dépasse pas, proportions gardées. Une image n'est jamais agrandie.

**Paramètres**

- `image` : image.
- `sizes` : plus grands côtés voulus (pixels).

**Retour** : les variantes, dans l'ordre des tailles.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image ou une taille invalide.

**Exemple**

```ts
const variants = createVariants(texture, [2048, 1024, 512]);
```

### `cropPixels`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `texture`                                     |
| Point d'entrée | `@etiennea20/adr-shape/texture`               |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/texture/crop-pixels/crop-pixels.ts`      |
| Tests          | `src/texture/crop-pixels/crop-pixels.test.ts` |

**Signature**

```ts
function cropPixels(image: IPixelBuffer, rect: IPixelRect): IPixelBuffer;
```

**Description** : recadre une image.

**Paramètres**

- `image` : image.
- `rect` : rectangle gardé, entièrement dans l'image.

**Retour** : la partie recadrée (nouveau tampon).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image invalide ou un rectangle vide, non entier ou qui sort de l'image.

**Exemple**

```ts
const sample = cropPixels(photo, { x: 100, y: 50, width: 512, height: 512 });
```

### `IEqualizeLightingOptions`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `texture`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/texture`                           |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/texture/equalize-lighting/equalize-lighting.ts`      |
| Tests          | `src/texture/equalize-lighting/equalize-lighting.test.ts` |

**Signature**

```ts
interface IEqualizeLightingOptions {
  readonly radius?: number;
}
```

**Description** : options de `equalizeLighting`.

**Membres**

- `radius` : écart type du flou, en pixels, strictement positif (défaut : un huitième du plus petit côté).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IEqualizeLightingOptions = { radius: 64 };
```

### `equalizeLighting`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `texture`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/texture`                           |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/texture/equalize-lighting/equalize-lighting.ts`      |
| Tests          | `src/texture/equalize-lighting/equalize-lighting.test.ts` |

**Signature**

```ts
function equalizeLighting(
  image: IPixelBuffer,
  options: IEqualizeLightingOptions = {},
): IPixelBuffer;
```

**Description** : égalise l'éclairage d'une photo de matériau : supprime les variations lentes (vignetage, lumière rasante, ombre portée) en gardant le grain. Chaque pixel est divisé par la luminance moyenne de son voisinage (flou gaussien large, approché par trois flous de boîte, Wells 1986), puis ramené à la luminance moyenne de l'image. Les bords sont repliés : une image raccordable le reste. L'alpha n'est pas modifié.

**Paramètres**

- `image` : image.
- `options` : `radius` : écart type du flou (pixels, défaut un huitième du plus petit côté).

**Retour** : l'image égalisée (nouveau tampon).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image invalide ou un rayon qui n'est pas strictement positif.

**Exemple**

```ts
const even = equalizeLighting(photo, { radius: 64 });
```

### `IMakeSeamlessOptions`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `texture`                                         |
| Point d'entrée | `@etiennea20/adr-shape/texture`                   |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/texture/make-seamless/make-seamless.ts`      |
| Tests          | `src/texture/make-seamless/make-seamless.test.ts` |

**Signature**

```ts
interface IMakeSeamlessOptions {
  readonly blend?: number;
}
```

**Description** : options de `makeSeamless`.

**Membres**

- `blend` : largeur du fondu, fraction de la taille, dans ]0, 0,5] (défaut 0,25).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IMakeSeamlessOptions = { blend: 0.2 };
```

### `makeSeamless`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `texture`                                         |
| Point d'entrée | `@etiennea20/adr-shape/texture`                   |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/texture/make-seamless/make-seamless.ts`      |
| Tests          | `src/texture/make-seamless/make-seamless.test.ts` |

**Signature**

```ts
function makeSeamless(image: IPixelBuffer, options: IMakeSeamlessOptions = {}): IPixelBuffer;
```

**Description** : rend une image raccordable (répétable sans couture visible) par décalage et fondu (« offset and cross-fade ») : l'image décalée d'une demi-tuile, continue à travers les bords puisque ses bords viennent du centre de l'originale, remplace l'originale près des bords ; l'originale reste au centre, là où l'image décalée a ses coutures. Le passage de l'une à l'autre se fait sur `blend` de la taille, avec une courbe lisse.

**Paramètres**

- `image` : image.
- `options` : `blend` : largeur du fondu, fraction de la taille (dans ]0, 0,5], défaut 0,25).

**Retour** : l'image raccordable (nouveau tampon, mêmes dimensions).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image invalide ou un `blend` hors bornes.

**Exemple**

```ts
const tile = makeSeamless(photo, { blend: 0.2 });
```

### `INormalMapOptions`

| Champ          | Valeur                                                            |
| -------------- | ----------------------------------------------------------------- |
| Catégorie      | `texture`                                                         |
| Point d'entrée | `@etiennea20/adr-shape/texture`                                   |
| Statut         | stable                                                            |
| Depuis         | 0.1.0                                                             |
| Source         | `src/texture/normal-map-from-image/normal-map-from-image.ts`      |
| Tests          | `src/texture/normal-map-from-image/normal-map-from-image.test.ts` |

**Signature**

```ts
interface INormalMapOptions {
  readonly strength?: number;
  readonly invertY?: boolean;
}
```

**Description** : options de `normalMapFromImage`.

**Membres**

- `strength` : intensité du relief, strictement positive (défaut 1).
- `invertY` : convention DirectX : vert vers le bas de l'image (défaut : convention OpenGL).

**Erreurs** : aucune.

**Exemple**

```ts
const options: INormalMapOptions = { strength: 2, invertY: true };
```

### `normalMapFromImage`

| Champ          | Valeur                                                            |
| -------------- | ----------------------------------------------------------------- |
| Catégorie      | `texture`                                                         |
| Point d'entrée | `@etiennea20/adr-shape/texture`                                   |
| Statut         | stable                                                            |
| Depuis         | 0.1.0                                                             |
| Source         | `src/texture/normal-map-from-image/normal-map-from-image.ts`      |
| Tests          | `src/texture/normal-map-from-image/normal-map-from-image.test.ts` |

**Signature**

```ts
function normalMapFromImage(image: IPixelBuffer, options: INormalMapOptions = {}): IPixelBuffer;
```

**Description** : calcule une carte de normales en prenant la luminance pour une hauteur (clair : en relief), pentes par le filtre de Sobel. Convention OpenGL (celle de three.js et du glTF) : vert vers le haut de l'image ; `invertY` donne la convention DirectX. Les bords sont repliés : une image raccordable donne une carte raccordable.

**Paramètres**

- `image` : image.
- `options` : `strength` : intensité du relief (défaut 1) ; `invertY` : convention DirectX.

**Retour** : la carte de normales (RGB = normale × 0,5 + 0,5, alpha opaque).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image invalide ou une intensité qui n'est pas strictement positive.

**Exemple**

```ts
const normals = normalMapFromImage(texture, { strength: 2 });
```

### `IPixelBuffer`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `texture`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/texture`                               |
| Statut         | stable                                                        |
| Depuis         | 0.1.0                                                         |
| Source         | `src/texture/pixel-buffer/pixel-buffer.ts`                    |
| Tests          | `src/texture/create-pixel-buffer/create-pixel-buffer.test.ts` |

**Signature**

```ts
interface IPixelBuffer {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}
```

**Description** : image en mémoire : pixels RGBA de 8 bits (4 octets par pixel), lignes de haut en bas. C'est le format d'`ImageData` dans le navigateur et de la sortie brute de `sharp` sous Node : une image passe de l'un à l'autre sans conversion. Les fonctions de `/texture` ne modifient jamais un tampon reçu.

**Membres**

- `data` : pixels RGBA, `width × height × 4` octets.
- `width` : largeur (pixels).
- `height` : hauteur (pixels).

**Erreurs** : aucune.

**Exemple**

```ts
const context = canvas.getContext("2d");
const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
const image: IPixelBuffer = { data, width, height };
```

### `IPixelRect`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `texture`                                     |
| Point d'entrée | `@etiennea20/adr-shape/texture`               |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/texture/pixel-rect/pixel-rect.ts`        |
| Tests          | `src/texture/crop-pixels/crop-pixels.test.ts` |

**Signature**

```ts
interface IPixelRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
```

**Description** : rectangle de pixels : coin supérieur gauche et taille, en pixels entiers.

**Membres**

- `x` : colonne du coin supérieur gauche.
- `y` : rangée du coin supérieur gauche.
- `width` : largeur (pixels).
- `height` : hauteur (pixels).

**Erreurs** : aucune.

**Exemple**

```ts
const sample: IPixelRect = { x: 100, y: 50, width: 512, height: 512 };
```

### `resizePixels`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `texture`                                         |
| Point d'entrée | `@etiennea20/adr-shape/texture`                   |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/texture/resize-pixels/resize-pixels.ts`      |
| Tests          | `src/texture/resize-pixels/resize-pixels.test.ts` |

**Signature**

```ts
function resizePixels(image: IPixelBuffer, width: number, height: number): IPixelBuffer;
```

**Description** : redimensionne une image : réduction par moyenne de zone (sans crénelage), agrandissement bilinéaire, chaque axe traité séparément. Les composantes ne sont pas prémultipliées par l'alpha : prévu pour des textures opaques.

**Paramètres**

- `image` : image.
- `width` : nouvelle largeur (pixels).
- `height` : nouvelle hauteur (pixels).

**Retour** : l'image redimensionnée (nouveau tampon).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image ou une dimension invalide.

**Exemple**

```ts
const small = resizePixels(texture, 512, 512);
```

### `IRoughnessMapOptions`

| Champ          | Valeur                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Catégorie      | `texture`                                                               |
| Point d'entrée | `@etiennea20/adr-shape/texture`                                         |
| Statut         | stable                                                                  |
| Depuis         | 0.1.0                                                                   |
| Source         | `src/texture/roughness-map-from-image/roughness-map-from-image.ts`      |
| Tests          | `src/texture/roughness-map-from-image/roughness-map-from-image.test.ts` |

**Signature**

```ts
interface IRoughnessMapOptions {
  readonly min?: number;
  readonly max?: number;
  readonly invert?: boolean;
}
```

**Description** : options de `roughnessMapFromImage`.

**Membres**

- `min` : rugosité la plus faible, de 0 à 1 (défaut 0,2).
- `max` : rugosité la plus forte, de 0 à 1, au moins `min` (défaut 0,9).
- `invert` : prendre les zones claires pour les plus rugueuses (défaut : les sombres).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IRoughnessMapOptions = { min: 0.4, max: 0.8 };
```

### `roughnessMapFromImage`

| Champ          | Valeur                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Catégorie      | `texture`                                                               |
| Point d'entrée | `@etiennea20/adr-shape/texture`                                         |
| Statut         | stable                                                                  |
| Depuis         | 0.1.0                                                                   |
| Source         | `src/texture/roughness-map-from-image/roughness-map-from-image.ts`      |
| Tests          | `src/texture/roughness-map-from-image/roughness-map-from-image.test.ts` |

**Signature**

```ts
function roughnessMapFromImage(
  image: IPixelBuffer,
  options: IRoughnessMapOptions = {},
): IPixelBuffer;
```

**Description** : calcule une carte de rugosité (convention glTF : 0 lisse, 1 mat) : la luminance inversée (creux sombres plus rugueux), renforcée par le contraste local (grain), puis étirée de `min` à `max`. Les bords sont repliés.

**Paramètres**

- `image` : image.
- `options` : bornes de la rugosité et sens.

**Retour** : la carte en niveaux de gris (alpha opaque).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` pour une image invalide ou des bornes hors de [0, 1] ou inversées.

**Exemple**

```ts
const roughness = roughnessMapFromImage(texture, { min: 0.4, max: 0.85 });
```

## texture-node

### `EImageFormat`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `texture-node`                                       |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`                 |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/texture-node/image-format/image-format.ts`      |
| Tests          | `src/texture-node/image-format/image-format.test.ts` |

**Signature**

```ts
const EImageFormat = {
  PNG: "png",
  WEBP: "webp",
} as const;
```

**Description** : formats d'image écrits par `/texture-node`. La valeur sert aussi d'extension de fichier. PNG est sans perte ; WebP, plus compact, convient aux textures servies sur le web (avec ou sans perte selon l'option `lossless`).

**Valeurs**

- `PNG` (`"png"`) :
- `WEBP` (`"webp"`) :

**Erreurs** : aucune.

**Exemple**

```ts
await writeImage(texture, { format: EImageFormat.WEBP, quality: 85 });
```

### `IReadImageOptions`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `texture-node`                                   |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`             |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/texture-node/read-image/read-image.ts`      |
| Tests          | `src/texture-node/read-image/read-image.test.ts` |

**Signature**

```ts
interface IReadImageOptions {
  readonly maxPixels?: number;
}
```

**Description** : options de `readImage`.

**Membres**

- `maxPixels` : nombre maximal de pixels (largeur × hauteur) accepté, pour refuser une image démesurée avant de la décoder. Par défaut, la limite de `sharp` : 268 402 689 (16 383²).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IReadImageOptions = { maxPixels: 4096 * 4096 };
```

### `readImage`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `texture-node`                                   |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`             |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/texture-node/read-image/read-image.ts`      |
| Tests          | `src/texture-node/read-image/read-image.test.ts` |

**Signature**

```ts
async function readImage(
  input: string | Uint8Array,
  options: IReadImageOptions = {},
): Promise<IPixelBuffer>;
```

**Description** : lit un fichier image (PNG, JPEG, WebP, AVIF, TIFF, GIF, SVG…) et le décode en tampon de pixels RGBA 8 bits, prêt pour les algorithmes de `/texture`. L'image est redressée selon son orientation EXIF, convertie en sRGB, ramenée à 8 bits par canal et dotée d'un canal alpha opaque s'il manque. À utiliser sous Node (script de préparation des textures, serveur) ; dans le navigateur, passer par un `canvas` (`getImageData`).

**Paramètres**

- `input` : chemin du fichier, ou contenu du fichier en mémoire.
- `options` : limite de taille.

**Retour** : une promesse du tampon de pixels décodé.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (promesse rejetée) si `maxPixels` n'est pas un entier strictement positif, ou si le fichier est absent, illisible, d'un format inconnu ou plus grand que `maxPixels`.

**Exemple**

```ts
const photo = await readImage("textures/noyer.jpg", { maxPixels: 4096 * 4096 });
const tile = makeSeamless(equalizeLighting(photo));
```

### `IWriteImageFileOptions`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `texture-node`                                               |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`                         |
| Statut         | stable                                                       |
| Depuis         | 0.1.0                                                        |
| Source         | `src/texture-node/write-image-file/write-image-file.ts`      |
| Tests          | `src/texture-node/write-image-file/write-image-file.test.ts` |

**Signature**

```ts
interface IWriteImageFileOptions {
  readonly quality?: number;
  readonly lossless?: boolean;
}
```

**Description** : options de `writeImageFile`.

**Membres**

- `quality` : qualité WebP avec perte, entier de 1 à 100 (80 par défaut) ; ignorée pour PNG.
- `lossless` : webP sans perte (`false` par défaut) ; PNG est toujours sans perte.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IWriteImageFileOptions = { lossless: true };
```

### `writeImageFile`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `texture-node`                                               |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`                         |
| Statut         | stable                                                       |
| Depuis         | 0.1.0                                                        |
| Source         | `src/texture-node/write-image-file/write-image-file.ts`      |
| Tests          | `src/texture-node/write-image-file/write-image-file.test.ts` |

**Signature**

```ts
async function writeImageFile(
  image: IPixelBuffer,
  path: string,
  options: IWriteImageFileOptions = {},
): Promise<void>;
```

**Description** : encode un tampon de pixels et l'écrit dans un fichier, au format donné par l'extension (`.png` ou `.webp`, sans distinction de casse). Le dossier doit exister (voir `writeImageVariants`, qui le crée).

**Paramètres**

- `image` : tampon de pixels RGBA 8 bits.
- `path` : chemin du fichier écrit (remplacé s'il existe).
- `options` : compression.

**Retour** : une promesse résolue une fois le fichier écrit.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (promesse rejetée) pour une extension autre que `.png` ou `.webp`, et dans les cas de `writeImage`. Les erreurs du système de fichiers (dossier absent, droits) sont propagées telles quelles.

**Exemple**

```ts
await writeImageFile(normalMapFromImage(tile), "public/textures/noyer-normal.webp");
```

### `IWriteImageVariantsOptions`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `texture-node`                                                       |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`                                 |
| Statut         | stable                                                               |
| Depuis         | 0.1.0                                                                |
| Source         | `src/texture-node/write-image-variants/write-image-variants.ts`      |
| Tests          | `src/texture-node/write-image-variants/write-image-variants.test.ts` |

**Signature**

```ts
interface IWriteImageVariantsOptions {
  readonly directory: string;
  readonly name: string;
  readonly sizes: readonly number[];
  readonly format: EImageFormat;
  readonly quality?: number;
}
```

**Description** : options de `writeImageVariants`.

**Membres**

- `directory` : dossier de destination, créé s'il n'existe pas.
- `name` : début du nom des fichiers, sans séparateur de dossier : `<name>-<taille>.<format>`.
- `sizes` : plus grand côté de chaque variante, en pixels (voir `createVariants`).
- `format` : format des fichiers.
- `quality` : qualité WebP avec perte, entier de 1 à 100 (80 par défaut) ; ignorée pour PNG.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IWriteImageVariantsOptions = {
  directory: "public/textures",
  name: "noyer",
  sizes: [256, 1024],
  format: EImageFormat.WEBP,
};
```

### `IWrittenImageVariant`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `texture-node`                                                       |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`                                 |
| Statut         | stable                                                               |
| Depuis         | 0.1.0                                                                |
| Source         | `src/texture-node/write-image-variants/write-image-variants.ts`      |
| Tests          | `src/texture-node/write-image-variants/write-image-variants.test.ts` |

**Signature**

```ts
interface IWrittenImageVariant {
  readonly size: number;
  readonly path: string;
  readonly bytes: number;
}
```

**Description** : fichier écrit par `writeImageVariants`.

**Membres**

- `size` : taille demandée (plus grand côté maximal, en pixels).
- `path` : chemin du fichier écrit.
- `bytes` : taille du fichier, en octets.

**Erreurs** : aucune.

**Exemple**

```ts
const [small]: IWrittenImageVariant[] = await writeImageVariants(image, options);
console.log(`${small.path} : ${small.bytes} octets`);
```

### `writeImageVariants`

| Champ          | Valeur                                                               |
| -------------- | -------------------------------------------------------------------- |
| Catégorie      | `texture-node`                                                       |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`                                 |
| Statut         | stable                                                               |
| Depuis         | 0.1.0                                                                |
| Source         | `src/texture-node/write-image-variants/write-image-variants.ts`      |
| Tests          | `src/texture-node/write-image-variants/write-image-variants.test.ts` |

**Signature**

```ts
async function writeImageVariants(
  image: IPixelBuffer,
  options: IWriteImageVariantsOptions,
): Promise<readonly IWrittenImageVariant[]>;
```

**Description** : écrit une image en plusieurs résolutions (`<name>-<taille>.<format>`), par exemple pour servir une texture adaptée à l'écran ou au niveau de détail d'un configurateur 3D. Chaque variante garde les proportions de l'image, son plus grand côté valant au plus la taille demandée (`createVariants` de `/texture`).

**Paramètres**

- `image` : tampon de pixels RGBA 8 bits.
- `options` : dossier, nom, tailles, format et qualité.

**Retour** : une promesse des fichiers écrits, dans l'ordre de `sizes`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (promesse rejetée) pour un nom vide ou contenant un séparateur de dossier, une taille invalide, et dans les cas de `writeImage`. Les erreurs du système de fichiers sont propagées telles quelles.

**Exemple**

```ts
const files = await writeImageVariants(tile, {
  directory: "public/textures",
  name: "noyer",
  sizes: [2048, 1024, 512],
  format: EImageFormat.WEBP,
});
// [{ size: 2048, path: "public/textures/noyer-2048.webp", bytes: 412337 }, …]
```

### `IWriteImageOptions`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `texture-node`                                     |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`               |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/texture-node/write-image/write-image.ts`      |
| Tests          | `src/texture-node/write-image/write-image.test.ts` |

**Signature**

```ts
interface IWriteImageOptions {
  readonly format: EImageFormat;
  readonly quality?: number;
  readonly lossless?: boolean;
}
```

**Description** : options de `writeImage`.

**Membres**

- `format` : format du fichier produit.
- `quality` : qualité WebP avec perte, entier de 1 à 100 (80 par défaut) ; ignorée pour PNG.
- `lossless` : webP sans perte (`false` par défaut) ; PNG est toujours sans perte.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IWriteImageOptions = { format: EImageFormat.WEBP, quality: 85 };
```

### `writeImage`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `texture-node`                                     |
| Point d'entrée | `@etiennea20/adr-shape/texture-node`               |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/texture-node/write-image/write-image.ts`      |
| Tests          | `src/texture-node/write-image/write-image.test.ts` |

**Signature**

```ts
async function writeImage(image: IPixelBuffer, options: IWriteImageOptions): Promise<Uint8Array>;
```

**Description** : encode un tampon de pixels en PNG ou en WebP, en mémoire. À utiliser pour servir une texture produite par `/texture` sans passer par le disque (réponse HTTP, stockage objet) ; `writeImageFile` écrit directement un fichier.

**Paramètres**

- `image` : tampon de pixels RGBA 8 bits.
- `options` : format et compression.

**Retour** : une promesse du contenu du fichier encodé.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (promesse rejetée) pour un tampon incohérent, un format inconnu, une qualité hors des entiers de 1 à 100, ou si l'encodage échoue (WebP est limité à 16 383 pixels de côté).

**Exemple**

```ts
const bytes = await writeImage(texture, { format: EImageFormat.WEBP, quality: 85 });
```

## three

### `disposeObject`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `three`                                           |
| Point d'entrée | `@etiennea20/adr-shape/three`                     |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/three/dispose-object/dispose-object.ts`      |
| Tests          | `src/three/dispose-object/dispose-object.test.ts` |

**Signature**

```ts
function disposeObject(object: Object3D): void;
```

**Description** : libère les géométries et les matériaux des `Mesh` d'un objet et de ses descendants. Les textures ne sont pas libérées directement, car elles peuvent être partagées ; celles que crée `toThreeMaterial` appartiennent à leur matériau et sont libérées avec lui. À utiliser avant de remplacer ou de retirer l'objet d'un document (`createDocumentObject`).

**Paramètres**

- `object` : objet racine.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
scene.remove(object);
disposeObject(object);
```

### `IDocumentMaterials`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `three`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/three`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/three/document-materials/document-materials.ts`      |
| Tests          | `src/three/document-materials/document-materials.test.ts` |

**Signature**

```ts
interface IDocumentMaterials {
  readonly materialFor: (group: IMeshGroup, partId: string) => Material;
  dispose(): void;
}
```

**Description** : matériaux three.js d'un document, créés à la demande et partagés : un par matériau du document, un par motif de pièce, et les matériaux d'aperçu pour les zones sans matériau.

**Membres**

- `materialFor` : matériau d'une zone du maillage d'une pièce (forme attendue par `createDocumentObject`).
- `dispose` : libère les matériaux créés et leurs textures (et le cache, s'il a été créé ici).

**Erreurs** : aucune.

**Exemple**

```ts
const materials = createDocumentMaterials(document);
const object = createDocumentObject(mesh, { materialFor: materials.materialFor });
// …
disposeObject(object);
materials.dispose();
```

### `ICreateDocumentMaterialsOptions`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `three`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/three`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/three/document-materials/document-materials.ts`      |
| Tests          | `src/three/document-materials/document-materials.test.ts` |

**Signature**

```ts
interface ICreateDocumentMaterialsOptions {
  readonly textures?: ITextureCache;
  readonly previewColors?: Partial<IPreviewColors>;
}
```

**Description** : options de `createDocumentMaterials`.

**Membres**

- `textures` : cache de textures partagé (défaut : un cache propre, libéré avec les matériaux).
- `previewColors` : couleurs des zones sans matériau (défaut : couleurs d'aperçu).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateDocumentMaterialsOptions = { textures: createTextureCache() };
```

### `createDocumentMaterials`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `three`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/three`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/three/document-materials/document-materials.ts`      |
| Tests          | `src/three/document-materials/document-materials.test.ts` |

**Signature**

```ts
function createDocumentMaterials(
  document: IShapeDocument,
  options: ICreateDocumentMaterialsOptions = {},
): IDocumentMaterials;
```

**Description** : crée les matériaux three.js d'un document : chaque zone du maillage d'une pièce reçoit le matériau que lui donne l'apparence de la pièce (`partZoneMaterial`, `toThreeMaterial`), sinon le matériau d'aperçu de sa nature. Une zone de motif reçoit le matériau du motif, sinon celui de la zone recouverte, avec la carte de normales du motif. Les matériaux sont créés à la demande et partagés entre les pièces. À utiliser avec `createDocumentObject` pour rendre un document avec ses matériaux. Ils reflètent le document reçu : en créer de nouveaux quand il change, et libérer les anciens.

**Paramètres**

- `document` : document, qui contient les matériaux.
- `options` : `textures` : cache partagé (sinon un cache propre, libéré avec les matériaux) ; `previewColors` : couleurs des zones sans matériau.

**Retour** : les matériaux du document.

**Erreurs** : aucune.

**Exemple**

```ts
const textures = createTextureCache();
const materials = createDocumentMaterials(document, { textures });
scene.add(createDocumentObject(meshDocument(document), materials));
```

### `ICreateDocumentObjectOptions`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `three`                                             |
| Point d'entrée | `@etiennea20/adr-shape/three`                       |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/three/document-object/document-object.ts`      |
| Tests          | `src/three/document-object/document-object.test.ts` |

**Signature**

```ts
interface ICreateDocumentObjectOptions {
  readonly materialFor?: (group: IMeshGroup, partId: string) => Material;
}
```

**Description** : options de `createDocumentObject`. Les matériaux d'un document (`createDocumentMaterials`) en sont une.

**Membres**

- `materialFor` : matériau d'une zone d'une pièce (défaut : matériaux d'aperçu, partagés par toutes les pièces).

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateDocumentObjectOptions = { materialFor: () => new MeshStandardMaterial() };
```

### `createDocumentObject`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `three`                                             |
| Point d'entrée | `@etiennea20/adr-shape/three`                       |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/three/document-object/document-object.ts`      |
| Tests          | `src/three/document-object/document-object.test.ts` |

**Signature**

```ts
function createDocumentObject(
  mesh: IDocumentMesh,
  options: ICreateDocumentObjectOptions = {},
): Group;
```

**Description** : crée l'objet three.js d'un document maillé : un `Mesh` par pièce (nommé d'après `partId`, aussi dans `userData.partId`), placé par la matrice de son placement, avec un matériau par zone. Le groupe racine est tourné pour que le z du document (millimètres) devienne le y de three.js ; les unités restent des millimètres. À utiliser pour afficher un document hors de `ShapeViewer` ; libérer l'objet par `disposeObject` quand il ne sert plus.

**Paramètres**

- `mesh` : maillage du document.
- `options` : `materialFor` : matériau d'une zone d'une pièce (défaut : matériaux d'aperçu, partagés par toutes les pièces).

**Retour** : le groupe racine.

**Erreurs** : aucune.

**Exemple**

```ts
const object = createDocumentObject(meshDocument(document));
scene.add(object);
```

### `placementMatrix`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `three`                                               |
| Point d'entrée | `@etiennea20/adr-shape/three`                         |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/three/placement-matrix/placement-matrix.ts`      |
| Tests          | `src/three/placement-matrix/placement-matrix.test.ts` |

**Signature**

```ts
function placementMatrix(partMesh: IPartMesh, offset = 0): Matrix4;
```

**Description** : matrice three.js du placement d'une pièce maillée (repère local → document), z inchangé, éventuellement décalée selon z. À utiliser pour poser la géométrie d'une pièce dans la scène (`object.matrix`), avec `matrixAutoUpdate` à `false`.

**Paramètres**

- `partMesh` : pièce maillée.
- `offset` : décalage selon z (mm, 0 par défaut), par exemple pour éclater un assemblage.

**Retour** : la matrice.

**Erreurs** : aucune.

**Exemple**

```ts
mesh.matrixAutoUpdate = false;
mesh.matrix.copy(placementMatrix(partMesh));
```

### `IPreviewColors`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `three`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/three`                           |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/three/preview-materials/preview-materials.ts`      |
| Tests          | `src/three/preview-materials/preview-materials.test.ts` |

**Signature**

```ts
interface IPreviewColors {
  readonly top: string;
  readonly bottom: string;
  readonly side: string;
  readonly profile: string;
  readonly cap: string;
  readonly pattern: string;
}
```

**Description** : couleurs des matériaux d'aperçu, une par nature de zone (couleurs CSS).

**Membres**

- `top` : face haute.
- `bottom` : face basse.
- `side` : flancs, surface latérale d'un loft.
- `profile` : zones profilées par un traitement de bord.
- `cap` : extrémités d'un loft.
- `pattern` : bandes couvertes par un motif de surface.

**Erreurs** : aucune.

**Exemple**

```ts
const colors: Partial<IPreviewColors> = { profile: "#e0b070" };
```

### `createPreviewMaterials`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `three`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/three`                           |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/three/preview-materials/preview-materials.ts`      |
| Tests          | `src/three/preview-materials/preview-materials.test.ts` |

**Signature**

```ts
function createPreviewMaterials(
  colors: Partial<IPreviewColors> = {},
): Record<ESurfaceZone, MeshStandardMaterial>;
```

**Description** : crée les matériaux d'aperçu d'un maillage : un `MeshStandardMaterial` mat par nature de zone (face haute, face basse, flancs, profils, extrémités, motifs), en attendant les matériaux réels de la pièce. À utiliser pour un aperçu 3D ; libérer les matériaux (`dispose()`) quand ils ne servent plus.

**Paramètres**

- `colors` : couleurs à remplacer.

**Retour** : les matériaux, par nature de zone.

**Erreurs** : aucune.

**Exemple**

```ts
const materials = createPreviewMaterials({ profile: "#e0b070" });
const object = new Mesh(
  geometry,
  mesh.groups.map(({ kind }) => materials[kind]),
);
```

### `ITextureCache`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `three`                                         |
| Point d'entrée | `@etiennea20/adr-shape/three`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/three/texture-cache/texture-cache.ts`      |
| Tests          | `src/three/texture-cache/texture-cache.test.ts` |

**Signature**

```ts
interface ITextureCache {
  load(url: string): Texture;
  dispose(): void;
}
```

**Description** : cache de textures : chaque image n'est chargée qu'une fois par URL, et chaque appel à `load` renvoie une texture propre qui partage cette image (une seule copie en mémoire graphique). Chaque matériau règle ainsi sa répétition, sa rotation et son espace colorimétrique sans toucher aux autres. Partager un cache entre plusieurs documents évite de recharger les textures d'un catalogue.

**Membres**

- `load` : texture d'une URL (ou data URL), répétée sur les deux axes. Elle appartient à l'appelant, qui la libère (`dispose()`) ; l'image reste dans le cache.
- `dispose` : oublie les images chargées. Les textures déjà renvoyées restent utilisables.

**Erreurs** : aucune.

**Exemple**

```ts
const textures = createTextureCache();
const material = toThreeMaterial(walnut, { textures });
// …
material.dispose();
textures.dispose();
```

### `ITextureLoader`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `three`                                         |
| Point d'entrée | `@etiennea20/adr-shape/three`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/three/texture-cache/texture-cache.ts`      |
| Tests          | `src/three/texture-cache/texture-cache.test.ts` |

**Signature**

```ts
interface ITextureLoader {
  load(url: string, onLoad: () => void): Texture;
}
```

**Description** : chargeur d'images : la forme de `TextureLoader.load` dont le cache se sert.

**Membres**

- `load` : lance le chargement et renvoie la texture tout de suite ; `onLoad` à l'arrivée de l'image.

**Erreurs** : aucune.

**Exemple**

```ts
const loader: ITextureLoader = new TextureLoader().setPath("/textures/");
```

### `createTextureCache`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `three`                                         |
| Point d'entrée | `@etiennea20/adr-shape/three`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/three/texture-cache/texture-cache.ts`      |
| Tests          | `src/three/texture-cache/texture-cache.test.ts` |

**Signature**

```ts
function createTextureCache(loader: ITextureLoader = new TextureLoader()): ITextureCache;
```

**Description** : crée un cache de textures (voir `ITextureCache`). À utiliser pour partager les images des matériaux entre plusieurs matériaux ou documents (`toThreeMaterial`, `createDocumentMaterials`).

**Paramètres**

- `loader` : chargeur d'images (`load(url, onLoad)`, comme `TextureLoader`) ; par défaut un `TextureLoader` de three.js (navigateur).

**Retour** : le cache.

**Erreurs** : aucune.

**Exemple**

```ts
const textures = createTextureCache(new TextureLoader().setPath("/textures/"));
const map = textures.load("noyer.webp");
```

### `toBufferGeometry`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `three`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/three`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/three/to-buffer-geometry/to-buffer-geometry.ts`      |
| Tests          | `src/three/to-buffer-geometry/to-buffer-geometry.test.ts` |

**Signature**

```ts
function toBufferGeometry(mesh: IMeshData): BufferGeometry;
```

**Description** : convertit un maillage en `BufferGeometry` de three.js : positions, normales, coordonnées de texture (`uv`), indices, et un groupe par zone (`materialIndex` = rang de la zone dans `mesh.groups`), pour un matériau par zone. Les tableaux typés sont repris sans copie. À utiliser pour afficher une pièce avec three.js ; `createDocumentObject` le fait pour tout un document.

**Paramètres**

- `mesh` : maillage (mm, z vers le haut).

**Retour** : la géométrie (à libérer par `dispose()` quand elle ne sert plus).

**Erreurs** : aucune.

**Exemple**

```ts
const geometry = toBufferGeometry(meshPart(part));
const object = new Mesh(geometry, Object.values(createPreviewMaterials()));
```

### `toThreeMaterial`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `three`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/three`                           |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/three/to-three-material/to-three-material.ts`      |
| Tests          | `src/three/to-three-material/to-three-material.test.ts` |

**Signature**

```ts
function toThreeMaterial(
  material: IMaterial,
  options: {
    readonly textures?: ITextureCache;
  } = {},
): MeshPhysicalMaterial;
```

**Description** : crée le `MeshPhysicalMaterial` d'un matériau, à partir de ses paramètres effectifs (`resolveMaterial` : couleur teintée, rugosité, vernis de la finition en `clearcoat`). Les cartes se répètent tous les `textureSize` mm, tournées de `textureRotation` : les coordonnées de texture du maillage étant en mm, la texture garde son échelle réelle. Rugosité et métallicité sont lues dans les canaux vert et bleu de leurs cartes (convention glTF). À utiliser pour rendre un matériau avec three.js seul ; `createDocumentMaterials` s'en sert pour un document entier. `dispose()` libère aussi les textures du matériau (pas les images du cache).

**Paramètres**

- `material` : matériau.
- `options` : `textures` : cache partagé ; sans lui, un cache propre à l'appel charge les images (dans un navigateur).

**Retour** : le matériau three.js, nommé comme le matériau, son identifiant dans `userData.materialId`.

**Erreurs** : aucune.

**Exemple**

```ts
const textures = createTextureCache();
const material = toThreeMaterial(walnut, { textures });
const object = new Mesh(geometry, material);
```

## react

### `IDraftStorage`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/draft-storage/draft-storage.ts`      |
| Tests          | `src/react/draft-storage/draft-storage.test.ts` |

**Signature**

```ts
interface IDraftStorage {
  readonly load: () => Promise<string | undefined>;
  readonly save: (text: string) => Promise<void>;
  readonly clear: () => Promise<void>;
}
```

**Description** : stockage du brouillon d'un configurateur, fourni par l'application (stockage local, base de données, API) : du texte opaque, lu et écrit de façon asynchrone.

**Membres**

- `load` : lit le brouillon enregistré, `undefined` s'il n'y en a pas.
- `save` : enregistre le brouillon.
- `clear` : efface le brouillon (configuration terminée ou abandonnée).

**Erreurs** : aucune.

**Exemple**

```ts
const storage: IDraftStorage = {
  load: async () => (await fetch("/api/brouillon")).text(),
  save: async (text) => {
    await fetch("/api/brouillon", { method: "PUT", body: text });
  },
  clear: async () => {
    await fetch("/api/brouillon", { method: "DELETE" });
  },
};
```

### `createLocalStorageDraft`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/draft-storage/draft-storage.ts`      |
| Tests          | `src/react/draft-storage/draft-storage.test.ts` |

**Signature**

```ts
function createLocalStorageDraft(key: string): IDraftStorage;
```

**Description** : stockage de brouillon dans le `localStorage` du navigateur, sous une clé. Un stockage indisponible (navigation privée, quota dépassé, rendu serveur) n'interrompt pas la configuration : la lecture ne rend rien et l'écriture est ignorée.

**Paramètres**

- `key` : clé du brouillon (une par configurateur).

**Retour** : le stockage.

**Erreurs** : aucune.

**Exemple**

```tsx
const storage = useMemo(() => createLocalStorageDraft("configurateur-plaque"), []);
const configurator = useConfigurator(steps, { storage, parseDocument: parseShapeDocument });
```

### `IEditorLocale`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/editor-locale/editor-locale.ts`      |
| Tests          | `src/react/editor-locale/editor-locale.test.ts` |

**Signature**

```ts
interface IEditorLocale {
  readonly canvasLabel: string;
  readonly decimalSeparator: string;
  readonly tools: Readonly<Record<EEditorTool, string>>;
  readonly hints: Partial<Readonly<Record<EEditorTool, string>>>;
  readonly calibrateEmpty: string;
  readonly activationHint: string;
  readonly shapes: Readonly<Record<DrawingTool, string>>;
  readonly actions: {
    readonly move: string;
    readonly delete: string;
    readonly duplicate: string;
    readonly cut: string;
    readonly paste: string;
    readonly addPart: string;
    readonly addAnchor: string;
    readonly deleteAnchor: string;
    readonly convertAnchor: string;
    readonly addDimension: string;
    readonly setDimension: string;
    readonly calibrate: string;
  };
  readonly announce: {
    readonly tool: string;
    readonly selectionNone: string;
    readonly selectionOne: string;
    readonly selectionMany: string;
    readonly anchor: string;
    readonly undo: string;
    readonly undoUnlabeled: string;
    readonly redo: string;
    readonly redoUnlabeled: string;
    readonly nothing: string;
    readonly dimension: string;
    readonly error: string;
    readonly calibration: string;
    readonly anchorLocked: string;
    readonly deleted: string;
    readonly added: string;
    readonly copied: string;
    readonly moved: string;
    readonly drawn: string;
    readonly drawTooSmall: string;
    readonly penTooShort: string;
    readonly measure: string;
  };
}
```

**Description** : textes affichés et annoncés par l'éditeur (région `aria-live`, libellés d'historique, noms des outils). Objet complet et surchargeable : `{ ...EDITOR_LOCALE_FR, canvasLabel: "…" }`.

**Membres**

- `canvasLabel` : nom accessible du canevas.
- `decimalSeparator` : séparateur décimal des valeurs annoncées.
- `tools` : nom de chaque outil.
- `hints` : mode d'emploi de chaque outil qui en a besoin, affiché en bas du canevas.
- `calibrateEmpty` : mode d'emploi de l'outil Calibrer quand le document n'a aucun calque de référence.
- `activationHint` : indication d'un canevas inactif, au-dessus duquel la page défile.
- `shapes` : nom donné à une pièce dessinée, par outil (la plume donne le sien à `PEN`).
- `actions` : libellés des entrées d'historique produites par l'éditeur.
- `move` : déplacement de la sélection.
- `delete` : suppression de la sélection.
- `duplicate` : duplication de la sélection.
- `cut` : suppression après copie (couper).
- `paste` : collage de pièces.
- `addPart` : ajout d'une pièce dessinée.
- `addAnchor` : insertion d'une ancre.
- `deleteAnchor` : retrait d'une ancre.
- `convertAnchor` : conversion d'une ancre (coin, lisse) ou tirage de ses poignées.
- `addDimension` : ajout d'une cote.
- `setDimension` : saisie de la valeur d'une cote.
- `calibrate` : calibration d'un calque de référence.
- `announce` : messages annoncés aux lecteurs d'écran. Gabarits : `{nom}` est remplacé par la valeur du même nom.
- `tool` : outil choisi : `{tool}`.
- `selectionNone` : sélection vidée.
- `selectionOne` : un élément sélectionné.
- `selectionMany` : plusieurs éléments sélectionnés : `{count}`.
- `anchor` : ancre atteinte au clavier : `{rank}` (à partir de 1), `{x}`, `{y}` (avec l'unité).
- `undo` : annulation : `{label}` (libellé de l'entrée).
- `undoUnlabeled` : annulation d'une entrée sans libellé.
- `redo` : rétablissement : `{label}`.
- `redoUnlabeled` : rétablissement d'une entrée sans libellé.
- `nothing` : rien à annuler ou à rétablir.
- `dimension` : valeur d'une cote : `{text}` (« Longueur : 210 mm »).
- `error` : opération refusée : `{message}` (message de l'erreur).
- `calibration` : calibration : deux points choisis, distance réelle attendue.
- `anchorLocked` : action refusée sur une ancre verrouillée.
- `deleted` : sélection supprimée.
- `added` : pièces dupliquées ou collées : `{count}`.
- `copied` : pièces copiées : `{count}`.
- `moved` : sélection déplacée au clavier : `{x}`, `{y}` (avec l'unité).
- `drawn` : pièce dessinée : `{name}`, `{size}`.
- `drawTooSmall` : forme trop petite : il faut glisser.
- `penTooShort` : tracé à la plume terminé trop tôt.
- `measure` : mesure : `{length}`, `{angle}`, `{dx}`, `{dy}`.

**Erreurs** : aucune.

**Exemple**

```ts
const store = createShapeEditorStore(document, { locale: EDITOR_LOCALE_EN });
```

### `EDITOR_LOCALE_FR`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/editor-locale/editor-locale.ts`      |
| Tests          | `src/react/editor-locale/editor-locale.test.ts` |

**Signature**

```ts
const EDITOR_LOCALE_FR: IEditorLocale = {
  canvasLabel: "Éditeur de formes",
  decimalSeparator: ",",
  tools: {
    select: "Sélection",
    "add-anchor": "Ajouter une ancre",
    "delete-anchor": "Supprimer une ancre",
    "convert-anchor": "Convertir une ancre",
    pan: "Main",
    dimension: "Cote",
    calibrate: "Calibrer un calque",
  },
  actions: {
    move: "Déplacer",
    delete: "Supprimer",
    duplicate: "Dupliquer",
    addAnchor: "Ajouter une ancre",
    deleteAnchor: "Supprimer une ancre",
    convertAnchor: "Convertir une ancre",
    addDimension: "Ajouter une cote",
    setDimension: "Modifier une cote",
    calibrate: "Calibrer un calque",
  },
  announce: ANNOUNCE_FR,
};
```

**Description** : locale française de l'éditeur (défaut).

**Valeurs**

- `canvasLabel` (`"Éditeur de formes"`) :
- `decimalSeparator` (`","`) :
- `tools` (`{
select: "Sélection",
"add-anchor": "Ajouter une ancre",
"delete-anchor": "Supprimer une ancre",
"convert-anchor": "Convertir une ancre",
pan: "Main",
dimension: "Cote",
calibrate: "Calibrer un calque",
}`) :
- `actions` (`{
move: "Déplacer",
delete: "Supprimer",
duplicate: "Dupliquer",
addAnchor: "Ajouter une ancre",
deleteAnchor: "Supprimer une ancre",
convertAnchor: "Convertir une ancre",
addDimension: "Ajouter une cote",
setDimension: "Modifier une cote",
calibrate: "Calibrer un calque",
}`) :
- `announce` (`ANNOUNCE_FR`) :

**Erreurs** : aucune.

**Exemple**

```ts
EDITOR_LOCALE_FR.announce.selectionMany; // "{count} éléments sélectionnés"
```

### `EDITOR_LOCALE_EN`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/editor-locale/editor-locale.ts`      |
| Tests          | `src/react/editor-locale/editor-locale.test.ts` |

**Signature**

```ts
const EDITOR_LOCALE_EN: IEditorLocale = {
  canvasLabel: "Shape editor",
  decimalSeparator: ".",
  tools: {
    select: "Select",
    "add-anchor": "Add anchor",
    "delete-anchor": "Delete anchor",
    "convert-anchor": "Convert anchor",
    pan: "Hand",
    dimension: "Dimension",
    calibrate: "Calibrate image",
  },
  actions: {
    move: "Move",
    delete: "Delete",
    duplicate: "Duplicate",
    addAnchor: "Add anchor",
    deleteAnchor: "Delete anchor",
    convertAnchor: "Convert anchor",
    addDimension: "Add dimension",
    setDimension: "Edit dimension",
    calibrate: "Calibrate image",
  },
  announce: ANNOUNCE_EN,
};
```

**Description** : locale anglaise de l'éditeur.

**Valeurs**

- `canvasLabel` (`"Shape editor"`) :
- `decimalSeparator` (`"."`) :
- `tools` (`{
select: "Select",
"add-anchor": "Add anchor",
"delete-anchor": "Delete anchor",
"convert-anchor": "Convert anchor",
pan: "Hand",
dimension: "Dimension",
calibrate: "Calibrate image",
}`) :
- `actions` (`{
move: "Move",
delete: "Delete",
duplicate: "Duplicate",
addAnchor: "Add anchor",
deleteAnchor: "Delete anchor",
convertAnchor: "Convert anchor",
addDimension: "Add dimension",
setDimension: "Edit dimension",
calibrate: "Calibrate image",
}`) :
- `announce` (`ANNOUNCE_EN`) :

**Erreurs** : aucune.

**Exemple**

```ts
EDITOR_LOCALE_EN.announce.selectionOne; // "1 item selected"
```

### `EEditorPreviewKind`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `react`                                           |
| Point d'entrée | `@etiennea20/adr-shape/react`                     |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/react/editor-preview/editor-preview.ts`      |
| Tests          | `src/react/editor-preview/editor-preview.test.ts` |

**Signature**

```ts
const EEditorPreviewKind = {
  MARQUEE: "marquee",
  DIMENSION: "dimension",
  CALIBRATE: "calibrate",
  SHAPE: "shape",
  PEN: "pen",
  MEASURE: "measure",
} as const;
```

**Description** : types d'aperçu dessinés pendant un geste.

**Valeurs**

- `MARQUEE` (`"marquee"`) : rectangle de sélection.
- `DIMENSION` (`"dimension"`) : cote en cours de création (premier point posé).
- `CALIBRATE` (`"calibrate"`) : mesure de calibration en cours (premier point posé).
- `SHAPE` (`"shape"`) : forme dessinée (rectangle, cercle, polygone) : `path`.
- `PEN` (`"pen"`) : tracé à la plume en cours : `path`, ouvert, jusqu'au pointeur `to`.
- `MEASURE` (`"measure"`) : mesure entre deux points, affichée jusqu'au geste suivant.

**Erreurs** : aucune.

**Exemple**

```ts
if (state.preview?.kind === EEditorPreviewKind.MARQUEE) drawRect(state.preview);
```

### `IEditorPreview`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `react`                                           |
| Point d'entrée | `@etiennea20/adr-shape/react`                     |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/react/editor-preview/editor-preview.ts`      |
| Tests          | `src/react/editor-preview/editor-preview.test.ts` |

**Signature**

```ts
interface IEditorPreview {
  readonly kind: EEditorPreviewKind;
  readonly from: IVec2;
  readonly to: IVec2;
  readonly path?: IPath;
  readonly text?: string;
}
```

**Description** : aperçu d'un geste en cours, dans le repère du document : le canevas le dessine, rien n'est encore dans le document.

**Membres**

- `kind` : type d'aperçu.
- `from` : point de départ (mm).
- `to` : point courant (mm).
- `path` : tracé de la forme ou de la plume (mm).
- `text` : dimensions à afficher près du point courant (« 40 mm × 20 mm »).

**Erreurs** : aucune.

**Exemple**

```ts
const preview: IEditorPreview = { kind: EEditorPreviewKind.MARQUEE, from, to };
```

### `ICalibrationRequest`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `react`                                           |
| Point d'entrée | `@etiennea20/adr-shape/react`                     |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/react/editor-preview/editor-preview.ts`      |
| Tests          | `src/react/editor-preview/editor-preview.test.ts` |

**Signature**

```ts
interface ICalibrationRequest {
  readonly referenceId: string;
  readonly a: IVec2;
  readonly b: IVec2;
}
```

**Description** : calibration en attente : deux points choisis sur un calque, la distance réelle reste à saisir par l'application (`useReferenceImages().calibrate`).

**Membres**

- `referenceId` : identifiant du calque.
- `a` : premier point (pixels de l'image).
- `b` : second point (pixels de l'image).

**Erreurs** : aucune.

**Exemple**

```ts
const { calibration } = store.getState();
if (calibration) openDistanceDialog(calibration);
```

### `EEditorTool`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `react`                                     |
| Point d'entrée | `@etiennea20/adr-shape/react`               |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/react/editor-tool/editor-tool.ts`      |
| Tests          | `src/react/editor-tool/editor-tool.test.ts` |

**Signature**

```ts
const EEditorTool = {
  SELECT: "select",
  ADD_ANCHOR: "add-anchor",
  DELETE_ANCHOR: "delete-anchor",
  CONVERT_ANCHOR: "convert-anchor",
  PAN: "pan",
  DIMENSION: "dimension",
  CALIBRATE: "calibrate",
  RECTANGLE: "rectangle",
  CIRCLE: "circle",
  POLYGON: "polygon",
  PEN: "pen",
  MEASURE: "measure",
} as const;
```

**Description** : outils de l'éditeur : chacun donne un sens aux gestes du pointeur sur le canevas.

**Valeurs**

- `SELECT` (`"select"`) : sélectionner, déplacer (pièces, ancres, segments, poignées), rectangle de sélection.
- `ADD_ANCHOR` (`"add-anchor"`) : clic sur un segment : insère une ancre.
- `DELETE_ANCHOR` (`"delete-anchor"`) : clic sur une ancre : la retire.
- `CONVERT_ANCHOR` (`"convert-anchor"`) : clic : coin ↔ lisse ; glisser depuis une ancre : tire des poignées symétriques.
- `PAN` (`"pan"`) : glisser : fait défiler la vue.
- `DIMENSION` (`"dimension"`) : deux clics sur des pièces : ajoute une cote de distance (aimantée).
- `CALIBRATE` (`"calibrate"`) : deux clics sur un calque de référence, puis saisie de la distance réelle.
- `RECTANGLE` (`"rectangle"`) : glisser d'un coin à l'autre : ajoute une pièce rectangulaire (Maj : carrée).
- `CIRCLE` (`"circle"`) : glisser depuis le centre : ajoute une pièce ronde.
- `POLYGON` (`"polygon"`) : glisser depuis le centre vers un sommet : ajoute un polygone régulier.
- `PEN` (`"pen"`) : clics : ancres d'une nouvelle pièce ; glisser tire ses poignées, la première ferme.
- `MEASURE` (`"measure"`) : glisser entre deux points : mesure, sans rien ajouter au document.

**Erreurs** : aucune.

**Exemple**

```ts
store.setTool(EEditorTool.ADD_ANCHOR);
```

### `fitViewport`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `react`                                       |
| Point d'entrée | `@etiennea20/adr-shape/react`                 |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/react/fit-viewport/fit-viewport.ts`      |
| Tests          | `src/react/fit-viewport/fit-viewport.test.ts` |

**Signature**

```ts
function fitViewport(
  bounds: IBounds,
  size: {
    readonly width: number;
    readonly height: number;
  },
  margin = 24,
): IViewport;
```

**Description** : vue qui montre `bounds` en entier, centré, dans une zone de `size` pixels avec une marge (bouton « Ajuster », touche 0, ouverture d'un document).

**Paramètres**

- `bounds` : zone du document à montrer (mm), par exemple `documentBounds(document)`.
- `size` : taille de la zone d'affichage (pixels), strictement positive.
- `margin` : marge de chaque côté (pixels, défaut 24), inférieure à la moitié de la taille.

**Retour** : la vue. Une zone vide (un point) est montrée au zoom 1, centrée.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la taille n'est pas strictement positive ou si la marge ne laisse aucune place.

**Exemple**

```ts
setViewport(fitViewport(documentBounds(document), { width: 800, height: 600 }));
```

### `IPointerControllerOptions`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/pointer-controller/pointer-controller.ts`      |
| Tests          | `src/react/pointer-controller/pointer-controller.test.ts` |

**Signature**

```ts
interface IPointerControllerOptions {
  readonly hitRadius?: number;
  readonly rulerSize?: number;
  readonly onHover?: (hit: IHit | undefined) => void;
}
```

**Description** : options du contrôleur pointeur.

**Membres**

- `hitRadius` : rayon d'atteinte des ancres, poignées et segments (pixels, défaut 8).
- `rulerSize` : épaisseur des règles affichées en haut et à gauche (pixels, défaut 0 : aucune). Un glisser depuis une règle en tire un repère, l'y ramener le retire.
- `onHover` : appelé quand l'élément survolé change (survol d'une souris ou d'un stylet).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IPointerControllerOptions = { hitRadius: 12 }; // écran tactile
```

### `IPointerController`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/pointer-controller/pointer-controller.ts`      |
| Tests          | `src/react/pointer-controller/pointer-controller.test.ts` |

**Signature**

```ts
interface IPointerController {
  readonly down: (input: IPointerInput) => void;
  readonly move: (input: IPointerInput) => void;
  readonly up: (input: IPointerInput) => void;
  readonly cancel: () => void;
}
```

**Description** : contrôleur pointeur de l'outil actif (D-025) : reçoit les événements en coordonnées du document, aimante, prévisualise et exécute les commandes (un glisser = une entrée d'historique). Deux pointeurs pincent (zoom) et font défiler ; le bouton du milieu fait défiler avec tout outil ; le bouton droit est ignoré.

**Membres**

- `down` : appui d'un pointeur (`pointerdown`).
- `move` : mouvement d'un pointeur, appuyé ou non (`pointermove`).
- `up` : relâchement d'un pointeur (`pointerup`).
- `cancel` : interruption (`pointercancel`, perte de capture) : le geste en cours est annulé.

**Erreurs** : aucune.

**Exemple**

```ts
const controller = createPointerController(store);
canvas.addEventListener("pointerdown", (event) => controller.down(toInput(event)));
```

### `createPointerController`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/pointer-controller/pointer-controller.ts`      |
| Tests          | `src/react/pointer-controller/pointer-controller.test.ts` |

**Signature**

```ts
function createPointerController(
  store: IShapeEditorStore,
  options: IPointerControllerOptions = {},
): IPointerController;
```

**Description** : crée le contrôleur pointeur d'un store, sans React : pour un rendu maison (SVG, Canvas 2D, WebGL) ou des tests. `usePointerController` l'enveloppe pour un composant.

**Paramètres**

- `store` : store de l'éditeur.
- `options` : rayon d'atteinte et suivi du survol.

**Retour** : le contrôleur.

**Erreurs** : aucune.

**Exemple**

```ts
const controller = createPointerController(store, { onHover: setHover });
controller.down(input);
controller.move({ ...input, point: vec2(12, 4) });
controller.up({ ...input, point: vec2(12, 4) });
```

### `IPointerInput`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/pointer-input/pointer-input.ts`      |
| Tests          | `src/react/pointer-input/pointer-input.test.ts` |

**Signature**

```ts
interface IPointerInput {
  readonly point: IVec2;
  readonly screen: IVec2;
  readonly pointerId: number;
  readonly button: number;
  readonly shift: boolean;
  readonly alt: boolean;
  readonly mod: boolean;
}
```

**Description** : événement pointeur (souris, stylet, tactile) transmis au contrôleur de l'outil actif (`usePointerController`), déjà converti en coordonnées du document par le rendu.

**Membres**

- `point` : position dans le document (mm, y vers le haut).
- `screen` : position à l'écran (pixels, relative au canevas), pour les seuils et le défilement.
- `pointerId` : identifiant du pointeur (`PointerEvent.pointerId`) : deux pointeurs = pincement.
- `button` : bouton (`PointerEvent.button`) : 0 principal, 1 milieu (défilement), 2 ignoré.
- `shift` : maj : ajoute à la sélection (ou en retire).
- `alt` : alt : désactive l'aimantation pendant le geste.
- `mod` : ctrl ou Cmd : le rectangle de sélection prend les ancres au lieu des pièces.

**Erreurs** : aucune.

**Exemple**

```ts
const input: IPointerInput = {
  point: screenToWorld(viewport, screen),
  screen,
  pointerId: event.pointerId,
  button: event.button,
  shift: event.shiftKey,
  alt: event.altKey,
  mod: event.ctrlKey || event.metaKey,
};
```

### `IShapeEditorProviderProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `react`                                                          |
| Point d'entrée | `@etiennea20/adr-shape/react`                                    |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/react/shape-editor-provider/shape-editor-provider.tsx`      |
| Tests          | `src/react/shape-editor-provider/shape-editor-provider.test.tsx` |

**Signature**

```ts
interface IShapeEditorProviderProps {
  readonly store?: IShapeEditorStore;
  readonly document?: IShapeDocument;
  readonly options?: ICreateShapeEditorStoreOptions;
  readonly children?: ReactNode;
}
```

**Description** : props du composant `ShapeEditorProvider`.

**Membres**

- `store` : store créé par l'application (`createShapeEditorStore`) : prioritaire sur `document`.
- `document` : document initial du store créé par le fournisseur (défaut : document vide).
- `options` : options du store créé par le fournisseur (lues au premier rendu seulement).
- `children` : hooks de l'éditeur, canevas et barres d'outils.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShapeEditorProviderProps = { document, options: { historyLimit: 200 } };
```

### `ShapeEditorProvider`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `react`                                                          |
| Point d'entrée | `@etiennea20/adr-shape/react`                                    |
| Statut         | stable                                                           |
| Depuis         | 0.1.0                                                            |
| Source         | `src/react/shape-editor-provider/shape-editor-provider.tsx`      |
| Tests          | `src/react/shape-editor-provider/shape-editor-provider.test.tsx` |

**Signature**

```ts
function ShapeEditorProvider({
  store,
  document,
  options,
  children,
}: IShapeEditorProviderProps): ReactElement;
```

**Description** : fournit le store de l'éditeur aux hooks (`useShapeEditor`, `useSelection`…) et au canevas. Sans `store`, le fournisseur en crée un au premier rendu à partir de `document` : pour lire ou piloter l'éditeur hors de l'arbre (sauvegarde, tests), créer le store soi-même.

**Paramètres**

- `props` : props du composant, voir `IShapeEditorProviderProps`.

**Retour** : le fournisseur de contexte.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeEditorProvider document={document} options={{ onDocumentChange: save }}>
  <ShapeCanvas />
</ShapeEditorProvider>
```

### `IShapeEditorState`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/shape-editor-state/shape-editor-state.ts`      |
| Tests          | `src/react/shape-editor-state/shape-editor-state.test.ts` |

**Signature**

```ts
interface IShapeEditorState {
  readonly editor: IEditorState;
  readonly selection: Selection;
  readonly tool: EEditorTool;
  readonly viewport: IViewport;
  readonly snapping: ISnapSettings;
  readonly drawing: IDrawSettings;
  readonly rulerGuides: readonly IRulerGuide[];
  readonly clipboard?: IShapeClipboard;
  readonly helpOpen: boolean;
  readonly guides: readonly ISnapGuide[];
  readonly preview?: IEditorPreview;
  readonly calibration?: ICalibrationRequest;
  readonly symmetry?: ISymmetryAxis;
  readonly announcement: string;
}
```

**Description** : état complet de l'éditeur, lu par les hooks (`useShapeEditor`) et le canevas. Immuable : chaque changement produit un nouvel objet, les parties inchangées sont partagées.

**Membres**

- `editor` : document et historique (voir `execute`, `undo`, `redo`).
- `selection` : sélection courante.
- `tool` : outil actif.
- `viewport` : vue (zoom et défilement).
- `snapping` : réglages d'aimantation.
- `drawing` : réglages des outils de dessin.
- `rulerGuides` : repères tirés des règles (état de la session, hors du document).
- `clipboard` : pièces copiées, prêtes à coller.
- `helpOpen` : vrai quand l'aide des raccourcis est demandée (touche « ? »).
- `guides` : aides d'aimantation du geste en cours.
- `preview` : aperçu du geste en cours (rectangle de sélection, cote, forme dessinée, mesure…).
- `calibration` : calibration en attente de sa distance réelle.
- `symmetry` : axe de symétrie actif : chaque modification d'ancre est reportée sur sa partenaire.
- `announcement` : dernier message pour la région `aria-live`.

**Erreurs** : aucune.

**Exemple**

```ts
const zoom = useShapeEditor((state) => state.viewport.zoom);
```

### `IShapeEditorStore`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/shape-editor-store/shape-editor-store.ts`      |
| Tests          | `src/react/shape-editor-store/shape-editor-store.test.ts` |

**Signature**

```ts
interface IShapeEditorStore {
  readonly locale: IEditorLocale;
  readonly createId: () => string;
  readonly getState: () => IShapeEditorState;
  readonly subscribe: (listener: () => void) => () => void;
  readonly execute: (command: ShapeCommand, options?: IExecuteOptions) => void;
  readonly undo: () => void;
  readonly redo: () => void;
  readonly setSelection: (selection: Selection) => void;
  readonly setTool: (tool: EEditorTool) => void;
  readonly setViewport: (viewport: IViewport) => void;
  readonly setSnapping: (settings: Partial<ISnapSettings>) => void;
  readonly setDrawing: (settings: Partial<IDrawSettings>) => void;
  readonly setRulerGuides: (guides: readonly IRulerGuide[]) => void;
  readonly setClipboard: (clipboard: IShapeClipboard | undefined) => void;
  readonly setHelpOpen: (open: boolean) => void;
  readonly setGuides: (guides: readonly ISnapGuide[]) => void;
  readonly setPreview: (preview: IEditorPreview | undefined) => void;
  readonly requestCalibration: (request: ICalibrationRequest | undefined) => void;
  readonly announce: (message: string) => void;
  readonly setSymmetry: (symmetry: ISymmetryAxis | undefined) => void;
  readonly replaceDocument: (document: IShapeDocument) => void;
}
```

**Description** : store de l'éditeur : état externe à React (D-023), lu par sélecteurs (`useSyncExternalStore`) pour qu'un mouvement de pointeur ne rende que ce qui change.

**Membres**

- `locale` : locale des textes annoncés.
- `createId` : générateur d'identifiants des éléments créés (ancres, cotes, copies).
- `getState` : état courant.
- `subscribe` : abonne un écouteur, appelé après chaque changement ; renvoie le désabonnement.
- `execute` : applique une commande et l'enregistre dans l'historique ; la sélection est nettoyée de ce qui a disparu. Lève l'erreur de la commande (`ShapeError`) sans changer l'état.
- `undo` : annule la dernière entrée d'historique (et l'annonce).
- `redo` : rétablit la dernière entrée annulée (et l'annonce).
- `setSelection` : remplace la sélection (et annonce le nombre d'éléments).
- `setTool` : change d'outil : l'aperçu et les aides en cours sont effacés. La Main garde l'aperçu, pour faire défiler la vue au milieu d'un tracé.
- `setViewport` : remplace la vue.
- `setSnapping` : modifie les réglages d'aimantation.
- `setDrawing` : modifie les réglages des outils de dessin.
- `setRulerGuides` : remplace les repères tirés des règles.
- `setClipboard` : remplace les pièces copiées (Ctrl+C) : les mêmes peuvent servir à un autre éditeur.
- `setHelpOpen` : ouvre ou ferme l'aide des raccourcis.
- `setGuides` : remplace les aides d'aimantation affichées (contrôleurs de gestes).
- `setPreview` : remplace l'aperçu du geste en cours (contrôleurs de gestes).
- `requestCalibration` : ouvre (et annonce) ou ferme une calibration en attente de sa distance.
- `announce` : annonce un message dans la région `aria-live`.
- `setSymmetry` : active (ou coupe, avec `undefined`) l'édition symétrique : `execute` complète alors chaque commande par `symmetricCommand`.
- `replaceDocument` : ouvre un autre document : historique, sélection, aperçu et calibration sont vidés.

**Erreurs** : aucune.

**Exemple**

```ts
const store = createShapeEditorStore(document);
store.execute(command, { label: "Déplacer" });
store.undo();
```

### `ICreateShapeEditorStoreOptions`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/shape-editor-store/shape-editor-store.ts`      |
| Tests          | `src/react/shape-editor-store/shape-editor-store.test.ts` |

**Signature**

```ts
interface ICreateShapeEditorStoreOptions extends IIdOptions {
  readonly historyLimit?: number;
  readonly locale?: IEditorLocale;
  readonly viewport?: IViewport;
  readonly tool?: EEditorTool;
  readonly snapping?: Partial<ISnapSettings>;
  readonly drawing?: Partial<IDrawSettings>;
  readonly rulerGuides?: readonly IRulerGuide[];
  readonly onDocumentChange?: (document: IShapeDocument) => void;
  readonly symmetry?: ISymmetryAxis;
}
```

**Description** : options de `createShapeEditorStore`.

**Membres**

- `historyLimit` : nombre maximal d'entrées d'historique (défaut 100).
- `locale` : textes affichés et annoncés (défaut `EDITOR_LOCALE_FR`).
- `viewport` : vue initiale (défaut : 4 px par mm, origine en haut à gauche ; `ShapeCanvas` ajuste).
- `tool` : outil initial (défaut `SELECT`).
- `snapping` : réglages d'aimantation initiaux (complètent `DEFAULT_SNAP_SETTINGS`).
- `drawing` : réglages de dessin initiaux (complètent `DEFAULT_DRAW_SETTINGS`).
- `rulerGuides` : repères affichés au départ.
- `onDocumentChange` : appelé après chaque changement du document (sauvegarde, synchronisation).
- `symmetry` : axe de symétrie actif au départ.

**Erreurs** : aucune.

**Exemple**

```ts
const options: ICreateShapeEditorStoreOptions = { historyLimit: 200, onDocumentChange: save };
```

### `createShapeEditorStore`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/shape-editor-store/shape-editor-store.ts`      |
| Tests          | `src/react/shape-editor-store/shape-editor-store.test.ts` |

**Signature**

```ts
function createShapeEditorStore(
  document: IShapeDocument,
  options: ICreateShapeEditorStoreOptions = {},
): IShapeEditorStore;
```

**Description** : crée le store d'un éditeur pour un document. À créer une fois (hors rendu, ou dans `useState`) et à passer à `ShapeEditorProvider`, ou laisser le fournisseur le créer.

**Paramètres**

- `document` : document initial.
- `options` : historique, locale, état initial et rappel de changement.

**Retour** : le store.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la limite d'historique n'est pas un entier supérieur ou égal à 1.

**Exemple**

```ts
const store = createShapeEditorStore(document, { onDocumentChange: (next) => save(next) });
```

### `EShortcutAction`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `react`                                             |
| Point d'entrée | `@etiennea20/adr-shape/react`                       |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/react/shortcut-action/shortcut-action.ts`      |
| Tests          | `src/react/shortcut-action/shortcut-action.test.ts` |

**Signature**

```ts
const EShortcutAction = {
  UNDO: "undo",
  REDO: "redo",
  DELETE: "delete",
  DUPLICATE: "duplicate",
  COPY: "copy",
  CUT: "cut",
  PASTE: "paste",
  SELECT_ALL: "select-all",
  CANCEL: "cancel",
  CONFIRM: "confirm",
  HELP: "help",
  TOOL_SELECT: "tool-select",
  TOOL_ADD_ANCHOR: "tool-add-anchor",
  TOOL_DELETE_ANCHOR: "tool-delete-anchor",
  TOOL_CONVERT_ANCHOR: "tool-convert-anchor",
  TOOL_PAN: "tool-pan",
  TOOL_DIMENSION: "tool-dimension",
  TOOL_CALIBRATE: "tool-calibrate",
  TOOL_RECTANGLE: "tool-rectangle",
  TOOL_CIRCLE: "tool-circle",
  TOOL_POLYGON: "tool-polygon",
  TOOL_PEN: "tool-pen",
  TOOL_MEASURE: "tool-measure",
  ZOOM_IN: "zoom-in",
  ZOOM_OUT: "zoom-out",
  ZOOM_FIT: "zoom-fit",
  NUDGE_UP: "nudge-up",
  NUDGE_DOWN: "nudge-down",
  NUDGE_LEFT: "nudge-left",
  NUDGE_RIGHT: "nudge-right",
  NEXT_ANCHOR: "next-anchor",
  PREVIOUS_ANCHOR: "previous-anchor",
} as const;
```

**Description** : actions de l'éditeur déclenchables au clavier (`useShortcuts`), chacune liée à des combinaisons de touches par `IShortcutBindings`.

**Valeurs**

- `UNDO` (`"undo"`) : annuler.
- `REDO` (`"redo"`) : rétablir.
- `DELETE` (`"delete"`) : supprimer la sélection.
- `DUPLICATE` (`"duplicate"`) : dupliquer les pièces sélectionnées (les copies sont sélectionnées).
- `COPY` (`"copy"`) : copier les pièces sélectionnées.
- `CUT` (`"cut"`) : copier puis supprimer les pièces sélectionnées.
- `PASTE` (`"paste"`) : coller les pièces copiées (les copies sont sélectionnées).
- `SELECT_ALL` (`"select-all"`) : sélectionner toutes les pièces non verrouillées.
- `CANCEL` (`"cancel"`) : abandonner le geste en cours (aperçu, calibration), sinon vider la sélection.
- `CONFIRM` (`"confirm"`) : terminer le tracé à la plume.
- `HELP` (`"help"`) : ouvrir l'aide des raccourcis.
- `TOOL_SELECT` (`"tool-select"`) : outil Sélection.
- `TOOL_ADD_ANCHOR` (`"tool-add-anchor"`) : outil Ajouter une ancre.
- `TOOL_DELETE_ANCHOR` (`"tool-delete-anchor"`) : outil Supprimer une ancre.
- `TOOL_CONVERT_ANCHOR` (`"tool-convert-anchor"`) : outil Convertir une ancre.
- `TOOL_PAN` (`"tool-pan"`) : outil Main (défilement).
- `TOOL_DIMENSION` (`"tool-dimension"`) : outil Cote.
- `TOOL_CALIBRATE` (`"tool-calibrate"`) : outil Calibrer un calque.
- `TOOL_RECTANGLE` (`"tool-rectangle"`) : outil Rectangle.
- `TOOL_CIRCLE` (`"tool-circle"`) : outil Cercle.
- `TOOL_POLYGON` (`"tool-polygon"`) : outil Polygone.
- `TOOL_PEN` (`"tool-pen"`) : outil Plume.
- `TOOL_MEASURE` (`"tool-measure"`) : outil Mesure.
- `ZOOM_IN` (`"zoom-in"`) : zoomer autour du centre de l'élément.
- `ZOOM_OUT` (`"zoom-out"`) : dézoomer autour du centre de l'élément.
- `ZOOM_FIT` (`"zoom-fit"`) : ajuster la vue au document.
- `NUDGE_UP` (`"nudge-up"`) : déplacer la sélection vers le haut (0,1 mm ; Maj : 1 mm ; Alt : 10 mm).
- `NUDGE_DOWN` (`"nudge-down"`) : déplacer la sélection vers le bas.
- `NUDGE_LEFT` (`"nudge-left"`) : déplacer la sélection vers la gauche.
- `NUDGE_RIGHT` (`"nudge-right"`) : déplacer la sélection vers la droite.
- `NEXT_ANCHOR` (`"next-anchor"`) : sélectionner l'ancre suivante de la pièce ; après la dernière, rend la main à la page.
- `PREVIOUS_ANCHOR` (`"previous-anchor"`) : sélectionner l'ancre précédente de la pièce ; avant la première, rend la main.

**Erreurs** : aucune.

**Exemple**

```ts
const bindings = { [EShortcutAction.DUPLICATE]: ["mod+j"] };
```

### `IShortcutBindings`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `react`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/react`                           |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/react/shortcut-bindings/shortcut-bindings.ts`      |
| Tests          | `src/react/shortcut-bindings/shortcut-bindings.test.ts` |

**Signature**

```ts
type IShortcutBindings = Readonly<Record<EShortcutAction, readonly string[]>>;
```

**Description** : combinaisons de touches de chaque action. Une combinaison s'écrit en minuscules, modificateurs d'abord, séparés par `+` : `mod` (Ctrl, ou Cmd sur macOS), `shift`, `alt`, puis la touche (`KeyboardEvent.key` : `z`, `delete`, `arrowup`, `tab`, `escape`, `+`…). Maj n'est pas comparée pour un caractère qui n'est pas une lettre (`+` s'obtient avec Maj sur certains claviers). Une liste vide désactive l'action.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const bindings: Partial<IShortcutBindings> = { [EShortcutAction.TOOL_CALIBRATE]: ["k"] };
```

### `DEFAULT_SHORTCUTS`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `react`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/react`                           |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/react/shortcut-bindings/shortcut-bindings.ts`      |
| Tests          | `src/react/shortcut-bindings/shortcut-bindings.test.ts` |

**Signature**

```ts
const DEFAULT_SHORTCUTS: IShortcutBindings = Object.freeze({
  [EShortcutAction.UNDO]: ["mod+z"],
  [EShortcutAction.REDO]: ["mod+shift+z", "mod+y"],
  [EShortcutAction.DELETE]: ["delete", "backspace"],
  [EShortcutAction.DUPLICATE]: ["mod+d"],
  [EShortcutAction.SELECT_ALL]: ["mod+a"],
  [EShortcutAction.CANCEL]: ["escape"],
  [EShortcutAction.TOOL_SELECT]: ["v"],
  [EShortcutAction.TOOL_ADD_ANCHOR]: ["a"],
  [EShortcutAction.TOOL_DELETE_ANCHOR]: ["d"],
  [EShortcutAction.TOOL_CONVERT_ANCHOR]: ["c"],
  [EShortcutAction.TOOL_PAN]: ["h"],
  [EShortcutAction.TOOL_DIMENSION]: ["m"],
  [EShortcutAction.TOOL_CALIBRATE]: [],
  [EShortcutAction.ZOOM_IN]: ["+", "="],
  [EShortcutAction.ZOOM_OUT]: ["-"],
  [EShortcutAction.ZOOM_FIT]: ["0"],
  [EShortcutAction.NUDGE_UP]: ["arrowup", "shift+arrowup", "alt+arrowup"],
  [EShortcutAction.NUDGE_DOWN]: ["arrowdown", "shift+arrowdown", "alt+arrowdown"],
  [EShortcutAction.NUDGE_LEFT]: ["arrowleft", "shift+arrowleft", "alt+arrowleft"],
  [EShortcutAction.NUDGE_RIGHT]: ["arrowright", "shift+arrowright", "alt+arrowright"],
  [EShortcutAction.NEXT_ANCHOR]: ["tab"],
  [EShortcutAction.PREVIOUS_ANCHOR]: ["shift+tab"],
});
```

**Description** : raccourcis par défaut : Ctrl/Cmd+Z (annuler), Ctrl/Cmd+Maj+Z et Ctrl/Cmd+Y (rétablir), Suppr et Retour arrière, Ctrl/Cmd+D (dupliquer), Ctrl/Cmd+A (tout sélectionner), Échap, V / A / D / C / H / M (outils Sélection, Ajouter, Supprimer, Convertir, Main, Cote ; aucun pour Calibrer), + / = / − / 0 (zoom, ajuster), flèches (Maj et Alt changent le pas) et Tab / Maj+Tab (ancre suivante / précédente).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
useShortcuts(ref, { ...DEFAULT_SHORTCUTS, [EShortcutAction.DELETE]: ["delete"] });
```

### `ISnapSettings`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/snap-settings/snap-settings.ts`      |
| Tests          | `src/react/snap-settings/snap-settings.test.ts` |

**Signature**

```ts
interface ISnapSettings extends Omit<ISnapOptions, "radius" | "origin"> {
  readonly enabled: boolean;
  readonly radius: number;
}
```

**Description** : réglages d'aimantation de l'éditeur : ceux de `snapPoint`, avec un rayon en pixels (converti en millimètres selon le zoom) et un interrupteur. La grille vient du document si `grid` n'est pas fourni ; l'origine est le début de chaque geste.

**Membres**

- `enabled` : aimantation active (Alt la suspend pendant un geste).
- `radius` : rayon d'attraction (pixels).

**Erreurs** : aucune.

**Exemple**

```ts
store.setSnapping({ kinds: [ESnapKind.ANCHOR, ESnapKind.GRID] });
```

### `DEFAULT_SNAP_SETTINGS`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `react`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react`                   |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/react/snap-settings/snap-settings.ts`      |
| Tests          | `src/react/snap-settings/snap-settings.test.ts` |

**Signature**

```ts
const DEFAULT_SNAP_SETTINGS: ISnapSettings = { enabled: true, radius: 8 };
```

**Description** : réglages d'aimantation par défaut : active, rayon de 8 pixels, tous les types.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const store = createShapeEditorStore(document, { snapping: DEFAULT_SNAP_SETTINGS });
```

### `IConfiguratorDraftOptions`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `react`                                                |
| Point d'entrée | `@etiennea20/adr-shape/react`                          |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/react/use-configurator/use-configurator.ts`       |
| Tests          | `src/react/use-configurator/use-configurator.test.tsx` |

**Signature**

```ts
interface IConfiguratorDraftOptions {
  readonly storage: IDraftStorage;
  readonly parseDocument: (input: unknown) => IShapeDocument;
  readonly saveDelayMs?: number;
}
```

**Description** : brouillon d'un configurateur : où l'enregistrer et comment relire son document.

**Membres**

- `storage` : stockage fourni par l'application.
- `parseDocument` : lecture validée du document relu (`parseShapeDocument` de `@etiennea20/adr-shape/schema`) : le texte stocké n'est pas fiable.
- `saveDelayMs` : délai entre la dernière modification et l'enregistrement (ms). Par défaut 500.

**Erreurs** : aucune.

**Exemple**

```ts
const draft: IConfiguratorDraftOptions = {
  storage: createLocalStorageDraft("configurateur"),
  parseDocument: parseShapeDocument,
};
```

### `IUseConfiguratorOptions`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `react`                                                |
| Point d'entrée | `@etiennea20/adr-shape/react`                          |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/react/use-configurator/use-configurator.ts`       |
| Tests          | `src/react/use-configurator/use-configurator.test.tsx` |

**Signature**

```ts
interface IUseConfiguratorOptions {
  readonly draft?: IConfiguratorDraftOptions;
  readonly onComplete?: (document: IShapeDocument) => void;
}
```

**Description** : options de `useConfigurator`.

**Membres**

- `draft` : brouillon : relu au montage, puis enregistré après chaque modification.
- `onComplete` : appelé quand la dernière étape est validée et que toutes les étapes sont valides.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IUseConfiguratorOptions = { onComplete: (document) => order(document) };
```

### `IUseConfiguratorResult`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `react`                                                |
| Point d'entrée | `@etiennea20/adr-shape/react`                          |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/react/use-configurator/use-configurator.ts`       |
| Tests          | `src/react/use-configurator/use-configurator.test.tsx` |

**Signature**

```ts
interface IUseConfiguratorResult {
  readonly statuses: readonly IStepStatus[];
  readonly active: IStepStatus | undefined;
  readonly activeIndex: number;
  readonly complete: boolean;
  readonly showIssues: boolean;
  readonly restoring: boolean;
  readonly restored: boolean;
  readonly state: IConfiguratorState;
  readonly next: () => boolean;
  readonly previous: () => void;
  readonly goTo: (stepId: string) => boolean;
  readonly discardDraft: () => Promise<void>;
}
```

**Description** : résultat de `useConfigurator`.

**Membres**

- `statuses` : statut des étapes affichées, dans l'ordre.
- `active` : étape courante (absente seulement si aucune étape n'est affichée).
- `activeIndex` : position de l'étape courante dans `statuses` (-1 sans étape affichée).
- `complete` : toutes les étapes affichées sont validées et inchangées depuis.
- `showIssues` : les problèmes de l'étape courante sont à afficher : un passage à la suite a été refusé.
- `restoring` : le brouillon est en cours de lecture : l'interface peut attendre avant d'afficher.
- `restored` : un brouillon a été repris.
- `state` : état sérialisable du configurateur.
- `next` : valide l'étape courante et ouvre la suivante ; `false` si elle a des problèmes.
- `previous` : revient à l'étape précédente, sans validation.
- `goTo` : ouvre une étape atteignable ; `false` si elle ne l'est pas.
- `discardDraft` : efface le brouillon enregistré (configuration terminée ou abandonnée).

**Erreurs** : aucune.

**Exemple**

```tsx
const { statuses, active, next, previous }: IUseConfiguratorResult = useConfigurator(steps);
```

### `useConfigurator`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `react`                                                |
| Point d'entrée | `@etiennea20/adr-shape/react`                          |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/react/use-configurator/use-configurator.ts`       |
| Tests          | `src/react/use-configurator/use-configurator.test.tsx` |

**Signature**

```ts
function useConfigurator(
  steps: readonly IConfiguratorStep[],
  options: IUseConfiguratorOptions = {},
): IUseConfiguratorResult;
```

**Description** : moteur headless d'un configurateur par étapes, au-dessus de l'éditeur : statut de chaque étape (suivi du document, annulation comprise), navigation libre vers les étapes validées, validation au passage à l'étape suivante et brouillon repris au retour de l'utilisateur. L'interface (stepper, boutons) est libre ; `ConfiguratorStepper` de `@etiennea20/adr-shape/mui` en fournit une.

**Paramètres**

- `steps` : étapes, dans l'ordre (référence stable : `useMemo` ou constante).
- `options` : brouillon et fin de configuration.

**Retour** : les statuts, l'étape courante et la navigation.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider` ; erreurs de `createConfiguratorState` pour des étapes invalides.

**Exemple**

```tsx
const draft = useMemo(
  () => ({ storage: createLocalStorageDraft("plaque"), parseDocument: parseShapeDocument }),
  [],
);
const { active, next, previous, showIssues } = useConfigurator(STEPS, { draft });
```

### `IUseDimensionsResult`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `react`                                            |
| Point d'entrée | `@etiennea20/adr-shape/react`                      |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/react/use-dimensions/use-dimensions.ts`       |
| Tests          | `src/react/use-dimensions/use-dimensions.test.tsx` |

**Signature**

```ts
interface IUseDimensionsResult {
  readonly dimensions: readonly Dimension[];
  readonly valueOf: (dimensionId: string) => number;
  readonly textOf: (dimensionId: string) => string;
  readonly setValue: (dimensionId: string, value: number) => void;
  readonly add: (dimension: Dimension) => void;
  readonly remove: (dimensionId: string) => void;
}
```

**Description** : résultat de `useDimensions`.

**Membres**

- `dimensions` : cotes du document.
- `valueOf` : valeur actuelle d'une cote (mm).
- `textOf` : texte affiché d'une cote, dans l'unité d'affichage du document.
- `setValue` : saisit la valeur d'une cote pilotante (mm), puis annonce la nouvelle valeur.
- `add` : ajoute une cote, ou remplace celle qui porte le même identifiant.
- `remove` : retire une cote.

**Erreurs** : aucune.

**Exemple**

```tsx
const { dimensions, setValue }: IUseDimensionsResult = useDimensions();
```

### `useDimensions`

| Champ          | Valeur                                             |
| -------------- | -------------------------------------------------- |
| Catégorie      | `react`                                            |
| Point d'entrée | `@etiennea20/adr-shape/react`                      |
| Statut         | stable                                             |
| Depuis         | 0.1.0                                              |
| Source         | `src/react/use-dimensions/use-dimensions.ts`       |
| Tests          | `src/react/use-dimensions/use-dimensions.test.tsx` |

**Signature**

```ts
function useDimensions(): IUseDimensionsResult;
```

**Description** : cotes du document : lecture des valeurs et cotes pilotantes (panneau des cotes, champ de saisie au double-clic). Chaque action est une entrée d'historique.

**Paramètres** : aucun.

**Retour** : les cotes et les actions. Les actions lèvent les erreurs de `measureDimension`, `dimensionCommand` et `applyCommand` (`DIMENSION_NOT_FOUND`, `NOT_DRIVABLE`…).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { textOf, setValue } = useDimensions();
<input
  defaultValue={textOf("longueur")}
  onBlur={(e) => setValue("longueur", Number(e.target.value))}
/>;
```

### `IUseHistoryResult`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `react`                                      |
| Point d'entrée | `@etiennea20/adr-shape/react`                |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/react/use-history/use-history.ts`       |
| Tests          | `src/react/use-history/use-history.test.tsx` |

**Signature**

```ts
interface IUseHistoryResult {
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly undo: () => void;
  readonly redo: () => void;
  readonly undoLabel?: string;
  readonly redoLabel?: string;
}
```

**Description** : résultat de `useHistory`.

**Membres**

- `canUndo` : une entrée peut être annulée.
- `canRedo` : une entrée peut être rétablie.
- `undo` : annule la dernière entrée.
- `redo` : rétablit la dernière entrée annulée.
- `undoLabel` : libellé de l'entrée qu'`undo` annulerait (infobulle « Annuler Déplacer »).
- `redoLabel` : libellé de l'entrée que `redo` rétablirait.

**Erreurs** : aucune.

**Exemple**

```tsx
const { canUndo, undo }: IUseHistoryResult = useHistory();
```

### `useHistory`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `react`                                      |
| Point d'entrée | `@etiennea20/adr-shape/react`                |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/react/use-history/use-history.ts`       |
| Tests          | `src/react/use-history/use-history.test.tsx` |

**Signature**

```ts
function useHistory(): IUseHistoryResult;
```

**Description** : historique de l'éditeur : état des boutons Annuler / Rétablir et leurs actions.

**Paramètres** : aucun.

**Retour** : l'état et les actions.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { canUndo, undo, undoLabel } = useHistory();
<button type="button" disabled={!canUndo} onClick={undo} title={undoLabel}>
  Annuler
</button>;
```

### `IUseMaterialCatalogOptions`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                                  |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react/use-material-catalog/use-material-catalog.ts`       |
| Tests          | `src/react/use-material-catalog/use-material-catalog.test.tsx` |

**Signature**

```ts
interface IUseMaterialCatalogOptions {
  readonly debounceMs?: number;
}
```

**Description** : options de `useMaterialCatalog`.

**Membres**

- `debounceMs` : délai avant d'envoyer une requête modifiée, en ms (défaut 250).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IUseMaterialCatalogOptions = { debounceMs: 400 };
```

### `IUseMaterialCatalogResult`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                                  |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react/use-material-catalog/use-material-catalog.ts`       |
| Tests          | `src/react/use-material-catalog/use-material-catalog.test.tsx` |

**Signature**

```ts
interface IUseMaterialCatalogResult {
  readonly items: readonly IMaterialSummary[];
  readonly total: number;
  readonly loading: boolean;
  readonly error?: Error;
  reload(): void;
}
```

**Description** : état d'un catalogue de matériaux interrogé par `useMaterialCatalog`.

**Membres**

- `items` : matériaux de la dernière page reçue (gardés pendant le chargement suivant).
- `total` : nombre total de matériaux qui répondent à la requête.
- `loading` : une requête est en attente ou en cours.
- `error` : erreur de la dernière requête, absente pendant un chargement.
- `reload` : interroge de nouveau le catalogue avec la même requête.

**Erreurs** : aucune.

**Exemple**

```ts
const { items, total, loading, error, reload }: IUseMaterialCatalogResult = useMaterialCatalog(
  catalog,
  { text: "noyer" },
);
```

### `useMaterialCatalog`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                                  |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react/use-material-catalog/use-material-catalog.ts`       |
| Tests          | `src/react/use-material-catalog/use-material-catalog.test.tsx` |

**Signature**

```ts
function useMaterialCatalog(
  catalog: IMaterialCatalog,
  query: IMaterialQuery = {},
  options: IUseMaterialCatalogOptions = {},
): IUseMaterialCatalogResult;
```

**Description** : interroge un catalogue de matériaux (`IMaterialCatalog.list`) et suit la réponse. Le premier chargement part tout de suite ; ensuite, une requête modifiée (saisie d'une recherche) n'est envoyée qu'après `debounceMs` sans autre changement, et la réponse d'une requête dépassée est ignorée. La requête est comparée par sa valeur : un objet recréé à chaque rendu ne relance rien. À utiliser pour afficher un catalogue (grille de vignettes, recherche, pagination) ; charger ensuite le matériau choisi par `catalog.load(id)`.

**Paramètres**

- `catalog` : catalogue (mémoïsé par l'application : un nouveau catalogue relance la requête).
- `query` : recherche, étiquettes et pagination.
- `options` : `debounceMs` : délai avant d'envoyer une requête modifiée (défaut 250).

**Retour** : l'état du catalogue.

**Erreurs** : aucune.

**Exemple**

```tsx
const [text, setText] = useState("");
const { items, loading } = useMaterialCatalog(catalog, { text, limit: 24 });
```

### `IUsePointerControllerOptions`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `react`                                                            |
| Point d'entrée | `@etiennea20/adr-shape/react`                                      |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/react/use-pointer-controller/use-pointer-controller.ts`       |
| Tests          | `src/react/use-pointer-controller/use-pointer-controller.test.tsx` |

**Signature**

```ts
interface IUsePointerControllerOptions {
  readonly hitRadius?: number;
}
```

**Description** : options de `usePointerController`.

**Membres**

- `hitRadius` : rayon d'atteinte des ancres, poignées et segments (pixels, défaut 8).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IUsePointerControllerOptions = { hitRadius: 12 };
```

### `IUsePointerControllerResult`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `react`                                                            |
| Point d'entrée | `@etiennea20/adr-shape/react`                                      |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/react/use-pointer-controller/use-pointer-controller.ts`       |
| Tests          | `src/react/use-pointer-controller/use-pointer-controller.test.tsx` |

**Signature**

```ts
interface IUsePointerControllerResult extends IPointerController {
  readonly hover: IHit | undefined;
}
```

**Description** : résultat de `usePointerController`.

**Membres**

- `hover` : élément survolé (pour le surligner), ou `undefined`.

**Erreurs** : aucune.

**Exemple**

```tsx
const { down, move, up, cancel, hover }: IUsePointerControllerResult = usePointerController();
```

### `usePointerController`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `react`                                                            |
| Point d'entrée | `@etiennea20/adr-shape/react`                                      |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/react/use-pointer-controller/use-pointer-controller.ts`       |
| Tests          | `src/react/use-pointer-controller/use-pointer-controller.test.tsx` |

**Signature**

```ts
function usePointerController(
  options: IUsePointerControllerOptions = {},
): IUsePointerControllerResult;
```

**Description** : contrôleur pointeur de l'outil actif pour un rendu React (`ShapeCanvas`, ou un rendu maison) : transmet les Pointer Events convertis en `IPointerInput` et expose l'élément survolé. Voir `createPointerController`.

**Paramètres**

- `options` : rayon d'atteinte.

**Retour** : les gestionnaires d'événements et l'élément survolé.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { down, move, up, cancel, hover } = usePointerController();
<svg onPointerDown={(event) => down(toInput(event))} onPointerCancel={cancel} />;
```

### `IUseReferenceImagesResult`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                                  |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react/use-reference-images/use-reference-images.ts`       |
| Tests          | `src/react/use-reference-images/use-reference-images.test.tsx` |

**Signature**

```ts
interface IUseReferenceImagesResult {
  readonly references: readonly IReferenceImage[];
  readonly calibration?: ICalibrationRequest;
  readonly add: (reference: IReferenceImage) => void;
  readonly update: (referenceId: string, changes: Partial<Omit<IReferenceImage, "id">>) => void;
  readonly remove: (referenceId: string) => void;
  readonly calibrate: (referenceId: string, a: IVec2, b: IVec2, distance: number) => void;
  readonly cancelCalibration: () => void;
}
```

**Description** : résultat de `useReferenceImages`.

**Membres**

- `references` : calques de référence, du dessous vers le dessus.
- `calibration` : calibration en attente de sa distance (outil `CALIBRATE`).
- `add` : ajoute un calque, ou remplace celui qui porte le même identifiant.
- `update` : modifie des réglages d'un calque (opacité, visibilité, verrou, position…).
- `remove` : retire un calque.
- `calibrate` : calibre un calque (voir `calibrateReference`) et ferme la calibration en attente.
- `cancelCalibration` : abandonne la calibration en attente.

**Erreurs** : aucune.

**Exemple**

```tsx
const { references, add }: IUseReferenceImagesResult = useReferenceImages();
```

### `useReferenceImages`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                                  |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react/use-reference-images/use-reference-images.ts`       |
| Tests          | `src/react/use-reference-images/use-reference-images.test.tsx` |

**Signature**

```ts
function useReferenceImages(): IUseReferenceImagesResult;
```

**Description** : calques d'images de référence du document (photo, croquis) : ajout, réglages, calibration. Chaque action est une entrée d'historique.

**Paramètres** : aucun.

**Retour** : les calques et les actions. `update` et `calibrate` lèvent `REFERENCE_NOT_FOUND` pour un calque absent, `calibrate` aussi les erreurs de `calibrateReference`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { calibration, calibrate } = useReferenceImages();
if (calibration) calibrate(calibration.referenceId, calibration.a, calibration.b, 300);
```

### `IUseSelectionResult`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `react`                                          |
| Point d'entrée | `@etiennea20/adr-shape/react`                    |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/react/use-selection/use-selection.ts`       |
| Tests          | `src/react/use-selection/use-selection.test.tsx` |

**Signature**

```ts
interface IUseSelectionResult {
  readonly selection: Selection;
  readonly setSelection: (selection: Selection) => void;
  readonly select: (item: SelectionItem, options?: { readonly additive?: boolean }) => void;
  readonly clear: () => void;
  readonly selectAll: () => void;
  readonly duplicate: () => void;
  readonly copy: () => void;
  readonly cut: () => void;
  readonly paste: () => void;
  readonly canPaste: boolean;
}
```

**Description** : résultat de `useSelection`.

**Membres**

- `selection` : sélection courante.
- `setSelection` : remplace la sélection.
- `select` : sélectionne un élément seul, ou l'ajoute / le retire (`additive`, clic avec Maj).
- `clear` : vide la sélection.
- `selectAll` : sélectionne toutes les pièces non verrouillées.
- `duplicate` : duplique les pièces sélectionnées et sélectionne les copies.
- `copy` : copie les pièces sélectionnées.
- `cut` : copie les pièces sélectionnées puis les supprime.
- `paste` : colle les pièces copiées et les sélectionne.
- `canPaste` : vrai si des pièces sont copiées, prêtes à coller.

**Erreurs** : aucune.

**Exemple**

```tsx
const { selection, select }: IUseSelectionResult = useSelection();
```

### `useSelection`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `react`                                          |
| Point d'entrée | `@etiennea20/adr-shape/react`                    |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/react/use-selection/use-selection.ts`       |
| Tests          | `src/react/use-selection/use-selection.test.tsx` |

**Signature**

```ts
function useSelection(): IUseSelectionResult;
```

**Description** : sélection de l'éditeur et ses actions (liste des pièces, panneau de propriétés).

**Paramètres** : aucun.

**Retour** : la sélection et les actions.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { select } = useSelection();
<li
  onClick={(event) => select({ kind: ESelectionKind.PART, partId }, { additive: event.shiftKey })}
/>;
```

### `IUseShapeDocumentResult`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `react`                                                    |
| Point d'entrée | `@etiennea20/adr-shape/react`                              |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/react/use-shape-document/use-shape-document.ts`       |
| Tests          | `src/react/use-shape-document/use-shape-document.test.tsx` |

**Signature**

```ts
interface IUseShapeDocumentResult {
  readonly document: IShapeDocument;
  readonly execute: (command: ShapeCommand, options?: IExecuteOptions) => void;
  readonly findPart: (partId: string) => IPart;
}
```

**Description** : résultat de `useShapeDocument`.

**Membres**

- `document` : document courant.
- `execute` : applique une commande (voir `IShapeEditorStore.execute`).
- `findPart` : pièce du document courant, par identifiant (lève `PART_NOT_FOUND`).

**Erreurs** : aucune.

**Exemple**

```tsx
const { document, execute }: IUseShapeDocumentResult = useShapeDocument();
```

### `useShapeDocument`

| Champ          | Valeur                                                     |
| -------------- | ---------------------------------------------------------- |
| Catégorie      | `react`                                                    |
| Point d'entrée | `@etiennea20/adr-shape/react`                              |
| Statut         | stable                                                     |
| Depuis         | 0.1.0                                                      |
| Source         | `src/react/use-shape-document/use-shape-document.ts`       |
| Tests          | `src/react/use-shape-document/use-shape-document.test.tsx` |

**Signature**

```ts
function useShapeDocument(): IUseShapeDocumentResult;
```

**Description** : document courant de l'éditeur et application de commandes.

**Paramètres** : aucun.

**Retour** : le document, `execute` et `findPart`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { document, execute } = useShapeDocument();
execute({ type: EShapeCommandType.RENAME_PART, partId, name: "Lame" });
```

### `useShapeEditorStore`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `react`                                                            |
| Point d'entrée | `@etiennea20/adr-shape/react`                                      |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/react/use-shape-editor-store/use-shape-editor-store.ts`       |
| Tests          | `src/react/use-shape-editor-store/use-shape-editor-store.test.tsx` |

**Signature**

```ts
function useShapeEditorStore(): IShapeEditorStore;
```

**Description** : store de l'éditeur le plus proche : pour lire l'état à la demande (gestionnaire d'événement) ou appeler ses actions sans s'abonner aux changements.

**Paramètres** : aucun.

**Retour** : le store.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const store = useShapeEditorStore();
const onSave = () => save(store.getState().editor.document);
```

### `useShapeEditor`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `react`                                                |
| Point d'entrée | `@etiennea20/adr-shape/react`                          |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/react/use-shape-editor/use-shape-editor.ts`       |
| Tests          | `src/react/use-shape-editor/use-shape-editor.test.tsx` |

**Signature**

```ts
function useShapeEditor<T>(
  selector: (state: IShapeEditorState) => T,
  equals: (a: T, b: T) => boolean = Object.is,
): T;
```

**Description** : lit une partie de l'état de l'éditeur : le composant ne se rend à nouveau que si la valeur choisie change (`Object.is`, ou `equals` pour une valeur dérivée recréée à chaque lecture).

**Paramètres**

- `T` : type de la valeur choisie.
- `selector` : choisit la valeur dans l'état.
- `equals` : égalité de deux valeurs (défaut `Object.is`).

**Retour** : la valeur choisie.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const zoom = useShapeEditor((state) => state.viewport.zoom);
const count = useShapeEditor((state) => state.selection.length);
```

### `useShortcuts`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `react`                                          |
| Point d'entrée | `@etiennea20/adr-shape/react`                    |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/react/use-shortcuts/use-shortcuts.ts`       |
| Tests          | `src/react/use-shortcuts/use-shortcuts.test.tsx` |

**Signature**

```ts
function useShortcuts(
  target: RefObject<HTMLElement | null>,
  bindings?: Partial<IShortcutBindings>,
): void;
```

**Description** : raccourcis clavier de l'éditeur sur un élément (le canevas, ou un conteneur de toute l'interface) : annuler / rétablir, supprimer, dupliquer, tout sélectionner, Échap, outils, zoom, flèches et Tab (voir `DEFAULT_SHORTCUTS`). Une touche consommée n'a plus son effet par défaut ; la frappe dans un champ de saisie est ignorée. Le zoom au clavier est centré sur l'élément, et l'ajustement utilise sa taille.

**Paramètres**

- `target` : élément qui reçoit les touches (il doit pouvoir prendre le focus).
- `bindings` : liaisons qui remplacent celles de `DEFAULT_SHORTCUTS`, action par action.

**Retour** : sans objet.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const ref = useRef<HTMLDivElement>(null);
useShortcuts(ref, { [EShortcutAction.TOOL_CALIBRATE]: ["k"] });
return (
  <div ref={ref} tabIndex={0}>
    …
  </div>
);
```

### `IUseSnappingResult`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `react`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                  |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/react/use-snapping/use-snapping.ts`       |
| Tests          | `src/react/use-snapping/use-snapping.test.tsx` |

**Signature**

```ts
interface IUseSnappingResult {
  readonly settings: ISnapSettings;
  readonly setSettings: (settings: Partial<ISnapSettings>) => void;
  readonly guides: readonly ISnapGuide[];
}
```

**Description** : résultat de `useSnapping`.

**Membres**

- `settings` : réglages d'aimantation.
- `setSettings` : modifie les réglages (fusion avec les réglages courants).
- `guides` : aides d'aimantation du geste en cours.

**Erreurs** : aucune.

**Exemple**

```tsx
const { settings, setSettings }: IUseSnappingResult = useSnapping();
```

### `useSnapping`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `react`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                  |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/react/use-snapping/use-snapping.ts`       |
| Tests          | `src/react/use-snapping/use-snapping.test.tsx` |

**Signature**

```ts
function useSnapping(): IUseSnappingResult;
```

**Description** : aimantation de l'éditeur : réglages (bouton « Aimanter », types de cibles) et aides du geste en cours.

**Paramètres** : aucun.

**Retour** : les réglages, leur modification et les aides.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { settings, setSettings } = useSnapping();
<input
  type="checkbox"
  checked={settings.enabled}
  onChange={(e) => setSettings({ enabled: e.target.checked })}
/>;
```

### `IUseSymmetryResult`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `react`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                  |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/react/use-symmetry/use-symmetry.ts`       |
| Tests          | `src/react/use-symmetry/use-symmetry.test.tsx` |

**Signature**

```ts
interface IUseSymmetryResult {
  readonly symmetry: ISymmetryAxis | undefined;
  readonly setSymmetry: (symmetry: ISymmetryAxis | undefined) => void;
}
```

**Description** : résultat de `useSymmetry`.

**Membres**

- `symmetry` : axe actif, ou `undefined` si l'édition n'est pas symétrique.
- `setSymmetry` : active un axe, ou coupe l'édition symétrique avec `undefined`.

**Erreurs** : aucune.

**Exemple**

```tsx
const { symmetry, setSymmetry }: IUseSymmetryResult = useSymmetry();
```

### `useSymmetry`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `react`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                  |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/react/use-symmetry/use-symmetry.ts`       |
| Tests          | `src/react/use-symmetry/use-symmetry.test.tsx` |

**Signature**

```ts
function useSymmetry(): IUseSymmetryResult;
```

**Description** : édition symétrique : tant qu'un axe est actif, chaque déplacement d'ancre, poignée, changement de type ou suppression d'ancre de la pièce est reporté sur l'ancre partenaire (`symmetricCommand`), dans la même entrée d'historique. Pour dessiner une pièce symétrique (corps d'instrument, gabarit) en n'éditant qu'une moitié.

**Paramètres** : aucun.

**Retour** : l'axe actif et son changement.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { symmetry, setSymmetry } = useSymmetry();
const axis = { point: vec2(0, 0), direction: vec2(0, 1) };
<button
  type="button"
  aria-pressed={symmetry !== undefined}
  onClick={() => setSymmetry(symmetry ? undefined : { partId, axis })}
>
  Symétrie
</button>;
```

### `IUseToolResult`

| Champ          | Valeur                                 |
| -------------- | -------------------------------------- |
| Catégorie      | `react`                                |
| Point d'entrée | `@etiennea20/adr-shape/react`          |
| Statut         | stable                                 |
| Depuis         | 0.1.0                                  |
| Source         | `src/react/use-tool/use-tool.ts`       |
| Tests          | `src/react/use-tool/use-tool.test.tsx` |

**Signature**

```ts
interface IUseToolResult {
  readonly tool: EEditorTool;
  readonly setTool: (tool: EEditorTool) => void;
}
```

**Description** : résultat de `useTool`.

**Membres**

- `tool` : outil actif.
- `setTool` : change d'outil (annoncé).

**Erreurs** : aucune.

**Exemple**

```tsx
const { tool, setTool }: IUseToolResult = useTool();
```

### `useTool`

| Champ          | Valeur                                 |
| -------------- | -------------------------------------- |
| Catégorie      | `react`                                |
| Point d'entrée | `@etiennea20/adr-shape/react`          |
| Statut         | stable                                 |
| Depuis         | 0.1.0                                  |
| Source         | `src/react/use-tool/use-tool.ts`       |
| Tests          | `src/react/use-tool/use-tool.test.tsx` |

**Signature**

```ts
function useTool(): IUseToolResult;
```

**Description** : outil actif de l'éditeur (barre d'outils).

**Paramètres** : aucun.

**Retour** : l'outil et son changement.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { tool, setTool } = useTool();
<button
  type="button"
  aria-pressed={tool === EEditorTool.PAN}
  onClick={() => setTool(EEditorTool.PAN)}
>
  Main
</button>;
```

### `IUseViewportResult`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `react`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                  |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/react/use-viewport/use-viewport.ts`       |
| Tests          | `src/react/use-viewport/use-viewport.test.tsx` |

**Signature**

```ts
interface IUseViewportResult {
  readonly viewport: IViewport;
  readonly setViewport: (viewport: IViewport) => void;
  readonly zoomAt: (anchor: IVec2, factor: number, limits?: IZoomLimits) => void;
  readonly panBy: (delta: IVec2) => void;
  readonly fitToDocument: (
    size: {
      readonly width: number;
      readonly height: number;
    },
    margin?: number,
  ) => void;
  readonly worldToScreen: (point: IVec2) => IVec2;
  readonly screenToWorld: (point: IVec2) => IVec2;
}
```

**Description** : résultat de `useViewport`.

**Membres**

- `viewport` : vue courante.
- `setViewport` : remplace la vue.
- `zoomAt` : zoome de `factor` autour d'un point de l'écran (voir `zoomViewportAt`).
- `panBy` : fait défiler la vue de `delta` pixels.
- `fitToDocument` : montre tout le document dans une zone de `size` pixels (voir `fitViewport`).
- `worldToScreen` : position à l'écran d'un point du document, dans la vue courante.
- `screenToWorld` : point du document sous une position de l'écran, dans la vue courante.

**Erreurs** : aucune.

**Exemple**

```tsx
const { zoomAt, fitToDocument }: IUseViewportResult = useViewport();
```

### `useViewport`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `react`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react`                  |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/react/use-viewport/use-viewport.ts`       |
| Tests          | `src/react/use-viewport/use-viewport.test.tsx` |

**Signature**

```ts
function useViewport(): IUseViewportResult;
```

**Description** : vue de l'éditeur (zoom, défilement) et ses conversions entre écran et document.

**Paramètres** : aucun.

**Retour** : la vue et les actions.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const { zoomAt } = useViewport();
<button type="button" onClick={() => zoomAt(vec2(400, 300), 1.25)}>
  Zoom +
</button>;
```

### `worldToScreen`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/viewport-transform/viewport-transform.ts`      |
| Tests          | `src/react/viewport-transform/viewport-transform.test.ts` |

**Signature**

```ts
function worldToScreen(viewport: IViewport, point: IVec2): IVec2;
```

**Description** : position à l'écran (pixels, y vers le bas) d'un point du document.

**Paramètres**

- `viewport` : vue.
- `point` : point du document (mm, y vers le haut).

**Retour** : le point à l'écran.

**Erreurs** : aucune.

**Exemple**

```ts
worldToScreen({ zoom: 2, offset: vec2(10, 100) }, vec2(5, 5)); // { x: 20, y: 90 }
```

### `screenToWorld`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/react/viewport-transform/viewport-transform.ts`      |
| Tests          | `src/react/viewport-transform/viewport-transform.test.ts` |

**Signature**

```ts
function screenToWorld(viewport: IViewport, point: IVec2): IVec2;
```

**Description** : point du document sous une position de l'écran (inverse de `worldToScreen`).

**Paramètres**

- `viewport` : vue.
- `point` : point à l'écran (pixels, y vers le bas).

**Retour** : le point du document (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const pointer = screenToWorld(viewport, vec2(event.offsetX, event.offsetY));
```

### `IViewport`

| Champ          | Valeur                                |
| -------------- | ------------------------------------- |
| Catégorie      | `react`                               |
| Point d'entrée | `@etiennea20/adr-shape/react`         |
| Statut         | stable                                |
| Depuis         | 0.1.0                                 |
| Source         | `src/react/viewport/viewport.ts`      |
| Tests          | `src/react/viewport/viewport.test.ts` |

**Signature**

```ts
interface IViewport {
  readonly zoom: number;
  readonly offset: IVec2;
}
```

**Description** : vue de l'éditeur : passage du document (mm, y vers le haut) à l'écran (pixels, y vers le bas). Un point du document `p` s'affiche en `(offset.x + zoom · p.x, offset.y − zoom · p.y)`.

**Membres**

- `zoom` : échelle (pixels par millimètre), strictement positive.
- `offset` : position à l'écran (pixels) de l'origine du document.

**Erreurs** : aucune.

**Exemple**

```ts
const viewport: IViewport = { zoom: 4, offset: vec2(20, 300) }; // 4 px par mm
```

### `IZoomLimits`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `react`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react`                         |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/react/zoom-viewport-at/zoom-viewport-at.ts`      |
| Tests          | `src/react/zoom-viewport-at/zoom-viewport-at.test.ts` |

**Signature**

```ts
interface IZoomLimits {
  readonly min?: number;
  readonly max?: number;
}
```

**Description** : limites du zoom (pixels par millimètre).

**Membres**

- `min` : zoom minimal (défaut 0,01 : 1 m tient dans 10 px).
- `max` : zoom maximal (défaut 1 000 : 1 µm par pixel).

**Erreurs** : aucune.

**Exemple**

```ts
const limits: IZoomLimits = { min: 0.05, max: 200 };
```

### `zoomViewportAt`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `react`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react`                         |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/react/zoom-viewport-at/zoom-viewport-at.ts`      |
| Tests          | `src/react/zoom-viewport-at/zoom-viewport-at.test.ts` |

**Signature**

```ts
function zoomViewportAt(
  viewport: IViewport,
  anchor: IVec2,
  factor: number,
  limits: IZoomLimits = {},
): IViewport;
```

**Description** : zoome de `factor` en gardant fixe le point de l'écran `anchor` (molette, pincement, boutons « + » et « − » autour du centre).

**Paramètres**

- `viewport` : vue.
- `anchor` : point de l'écran qui reste immobile (pixels).
- `factor` : facteur de zoom, strictement positif (2 : deux fois plus gros).
- `limits` : zoom minimal et maximal.

**Retour** : la nouvelle vue (zoom ramené dans les limites).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si le facteur ou une limite n'est pas strictement positif, ou si `min` dépasse `max`.

**Exemple**

```ts
setViewport(zoomViewportAt(viewport, vec2(event.offsetX, event.offsetY), 1.1));
```

### `IDrawSettings`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.2.0                                                     |
| Source         | `src/react/draw-settings/draw-settings.ts`                |
| Tests          | `src/react/shape-editor-store/shape-editor-store.test.ts` |

**Signature**

```ts
interface IDrawSettings {
  readonly polygonSides: number;
}
```

**Description** : réglages des outils de dessin.

**Membres**

- `polygonSides` : nombre de côtés de l'outil Polygone (entier d'au moins 3).

**Erreurs** : aucune.

**Exemple**

```ts
store.setDrawing({ polygonSides: 8 });
```

### `DEFAULT_DRAW_SETTINGS`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/react`                             |
| Statut         | stable                                                    |
| Depuis         | 0.2.0                                                     |
| Source         | `src/react/draw-settings/draw-settings.ts`                |
| Tests          | `src/react/shape-editor-store/shape-editor-store.test.ts` |

**Signature**

```ts
const DEFAULT_DRAW_SETTINGS: IDrawSettings;
```

**Description** : réglages de dessin par défaut : un hexagone.

**Erreurs** : aucune.

**Exemple**

```ts
DEFAULT_DRAW_SETTINGS.polygonSides; // 6
```

### `IRulerGuide`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react`                                              |
| Point d'entrée | `@etiennea20/adr-shape/react`                        |
| Statut         | stable                                               |
| Depuis         | 0.2.0                                                |
| Source         | `src/react/ruler-guide/ruler-guide.ts`               |
| Tests          | `src/react/pointer-controller/drawing-tools.test.ts` |

**Signature**

```ts
interface IRulerGuide {
  readonly id: string;
  readonly axis: EAxis;
  readonly position: number;
}
```

**Description** : repère de l'éditeur, tiré d'une règle : une ligne qui traverse la vue, et sur laquelle les gestes s'aimantent. Il appartient à la session, pas au document.

**Membres**

- `id` : identifiant.
- `axis` : coordonnée fixée : `X` pour une ligne verticale, `Y` pour une horizontale.
- `position` : valeur de cette coordonnée (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const guide: IRulerGuide = { id: "g1", axis: EAxis.X, position: 40 }; // verticale x = 40
```

## react-konva

### `IPartFill`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface IPartFill {
  readonly color: string;
  readonly image?: HTMLImageElement;
  readonly textureSize: number;
  readonly textureRotation: number;
}
```

**Description** : remplissage d'une pièce par le matériau de sa face haute (`resolveMaterial`) : couleur effective et, une fois chargée, carte de couleur à l'échelle réelle. Le rendu par défaut multiplie la carte par la couleur, comme la 3D.

**Membres**

- `color` : couleur effective du matériau, `#rrggbb` (teinte appliquée).
- `image` : carte de couleur, présente une fois l'image chargée.
- `textureSize` : côté d'une répétition de la carte (mm).
- `textureRotation` : rotation de la carte dans le repère de la pièce (radians).

**Erreurs** : aucune.

**Exemple**

```tsx
const fillOf = ({ fill, theme }: IPartRenderProps) => fill?.color ?? theme.colors.partFill;
```

### `IPartRenderProps`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface IPartRenderProps {
  readonly part: IPart;
  readonly matrix: IMatrix2D;
  readonly selected: boolean;
  readonly hovered: boolean;
  readonly theme: ICanvasTheme;
  readonly fill?: IPartFill;
}
```

**Description** : données du rendu d'une pièce. Le rendu est placé dans un groupe en **coordonnées du document** (mm, y vers le haut) : il ne se refait pas quand la vue défile ou zoome. Les épaisseurs de trait se donnent en pixels avec `strokeScaleEnabled={false}`.

**Membres**

- `part` : pièce.
- `matrix` : placement de la pièce (repère de la pièce → document).
- `selected` : vrai si la pièce entière est sélectionnée.
- `hovered` : vrai si la pièce est survolée.
- `theme` : thème.
- `fill` : remplissage par le matériau de la pièce ; absent : sans matériau ou matériaux masqués.

**Erreurs** : aucune.

**Exemple**

```tsx
const part = ({ part, matrix, theme }: IPartRenderProps) => (
  <MyPart key={part.id} part={part} matrix={matrix} />
);
```

### `IAnchorRenderProps`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface IAnchorRenderProps {
  readonly partId: string;
  readonly anchor: IAnchor;
  readonly position: IVec2;
  readonly selected: boolean;
  readonly hovered: boolean;
  readonly theme: ICanvasTheme;
}
```

**Description** : données du rendu d'une ancre (pixels de l'écran).

**Membres**

- `partId` : pièce de l'ancre.
- `anchor` : ancre (coordonnées de la pièce).
- `position` : position à l'écran (pixels).
- `selected` : vrai si l'ancre est sélectionnée.
- `hovered` : vrai si l'ancre est survolée.
- `theme` : thème.

**Erreurs** : aucune.

**Exemple**

```tsx
const anchor = ({ position, selected }: IAnchorRenderProps) => (
  <Circle x={position.x} y={position.y} radius={selected ? 5 : 3} />
);
```

### `IHandleRenderProps`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface IHandleRenderProps {
  readonly partId: string;
  readonly anchorId: string;
  readonly side: EHandleSide;
  readonly from: IVec2;
  readonly to: IVec2;
  readonly selected: boolean;
  readonly hovered: boolean;
  readonly theme: ICanvasTheme;
}
```

**Description** : données du rendu d'une poignée (pixels de l'écran).

**Membres**

- `partId` : pièce de l'ancre.
- `anchorId` : ancre de la poignée.
- `side` : côté de la poignée.
- `from` : position de l'ancre à l'écran.
- `to` : extrémité de la poignée à l'écran.
- `selected` : vrai si la poignée est sélectionnée.
- `hovered` : vrai si la poignée est survolée.
- `theme` : thème.

**Erreurs** : aucune.

**Exemple**

```tsx
const handle = ({ from, to }: IHandleRenderProps) => (
  <Line points={[from.x, from.y, to.x, to.y]} stroke="gray" />
);
```

### `IDimensionRenderProps`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface IDimensionRenderProps {
  readonly dimension: Dimension;
  readonly geometry: IDimensionGeometry;
  readonly text: string;
  readonly theme: ICanvasTheme;
}
```

**Description** : données du rendu d'une cote : sa géométrie déjà convertie en pixels de l'écran (y vers le bas, `textAngle` en radians dans le sens de l'écran, toujours lisible) et son texte.

**Membres**

- `dimension` : cote.
- `geometry` : géométrie à l'écran ; `value` reste en mm.
- `text` : texte affiché (« Largeur : 120 mm »).
- `theme` : thème.

**Erreurs** : aucune.

**Exemple**

```tsx
const dimension = ({ geometry, text }: IDimensionRenderProps) => (
  <Text x={geometry.textPosition.x} y={geometry.textPosition.y} text={text} />
);
```

### `IGuideRenderProps`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface IGuideRenderProps {
  readonly guide: ISnapGuide;
  readonly from: IVec2;
  readonly to: IVec2;
  readonly theme: ICanvasTheme;
}
```

**Description** : données du rendu d'une aide d'aimantation (pixels de l'écran).

**Membres**

- `guide` : aide (coordonnées du document).
- `from` : début à l'écran.
- `to` : fin à l'écran (égale au début pour une cible ponctuelle).
- `theme` : thème.

**Erreurs** : aucune.

**Exemple**

```tsx
const guide = ({ from, to }: IGuideRenderProps) => (
  <Line points={[from.x, from.y, to.x, to.y]} dash={[4, 4]} stroke="orange" />
);
```

### `IIssueRenderProps`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface IIssueRenderProps {
  readonly issue: IDocumentIssue;
  readonly position: IVec2;
  readonly theme: ICanvasTheme;
}
```

**Description** : données du rendu d'un problème de validation localisé.

**Membres**

- `issue` : problème.
- `position` : position à l'écran.
- `theme` : thème.

**Erreurs** : aucune.

**Exemple**

```tsx
const issue = ({ position, issue }: IIssueRenderProps) => (
  <Circle
    x={position.x}
    y={position.y}
    radius={6}
    stroke={issue.severity === "error" ? "red" : "orange"}
  />
);
```

### `ICanvasRenderers`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `react-konva`                                               |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                         |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/react-konva/canvas-renderers/canvas-renderers.ts`      |
| Tests          | `src/react-konva/canvas-renderers/canvas-renderers.test.ts` |

**Signature**

```ts
interface ICanvasRenderers {
  readonly part?: (props: IPartRenderProps) => ReactNode;
  readonly anchor?: (props: IAnchorRenderProps) => ReactNode;
  readonly handle?: (props: IHandleRenderProps) => ReactNode;
  readonly dimension?: (props: IDimensionRenderProps) => ReactNode;
  readonly guide?: (props: IGuideRenderProps) => ReactNode;
  readonly issue?: (props: IIssueRenderProps) => ReactNode;
}
```

**Description** : rendus substituables du canevas : chaque fonction reçoit l'élément, son état et le thème, et renvoie des nœuds react-konva (avec une `key`). Un rendu absent garde celui par défaut.

**Membres**

- `part` : pièce (coordonnées du document).
- `anchor` : ancre.
- `handle` : poignée.
- `dimension` : cote.
- `guide` : aide d'aimantation.
- `issue` : problème de validation.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeCanvas
  renderers={{
    anchor: ({ position, partId, anchor }) => (
      <Star
        key={`${partId}/${anchor.id}`}
        x={position.x}
        y={position.y}
        numPoints={5}
        innerRadius={2}
        outerRadius={5}
        fill="gold"
      />
    ),
  }}
/>
```

### `ICanvasTheme`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `react-konva`                                       |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                 |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/react-konva/canvas-theme/canvas-theme.ts`      |
| Tests          | `src/react-konva/canvas-theme/canvas-theme.test.ts` |

**Signature**

```ts
interface ICanvasTheme {
  readonly colors: {
    readonly background: string;
    readonly grid: string;
    readonly gridMajor: string;
    readonly part: string;
    readonly partFill: string;
    readonly partLocked: string;
    readonly selection: string;
    readonly hover: string;
    readonly anchor: string;
    readonly anchorFill: string;
    readonly handle: string;
    readonly guide: string;
    readonly dimension: string;
    readonly ruler: string;
    readonly rulerText: string;
    readonly error: string;
    readonly warning: string;
    readonly referenceFrame: string;
    readonly symmetryAxis: string;
  };
  readonly sizes: {
    readonly anchor: number;
    readonly handle: number;
    readonly strokeWidth: number;
    readonly selectionWidth: number;
    readonly hitRadius: number;
    readonly fontSize: number;
    readonly rulerSize: number;
  };
  readonly fontFamily: string;
}
```

**Description** : apparence du canevas de l'éditeur (`ShapeCanvas`) : couleurs CSS, tailles en pixels et police. Aucune couleur n'est écrite en dur dans les rendus ; `/mui` dérive ce thème de celui de MUI.

**Membres**

- `colors` : couleurs (toute valeur CSS acceptée par le canevas).
- `sizes` : tailles (pixels).
- `fontFamily` : police des textes.

**Erreurs** : aucune.

**Exemple**

```tsx
const theme: ICanvasTheme = {
  ...DEFAULT_CANVAS_THEME,
  colors: { ...DEFAULT_CANVAS_THEME.colors, selection: "#0b7285" },
};
<ShapeCanvas theme={theme} />;
```

### `DEFAULT_CANVAS_THEME`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `react-konva`                                       |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                 |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/react-konva/canvas-theme/canvas-theme.ts`      |
| Tests          | `src/react-konva/canvas-theme/canvas-theme.test.ts` |

**Signature**

```ts
const DEFAULT_CANVAS_THEME: ICanvasTheme = Object.freeze({
  colors: Object.freeze({
    background: "#faf9f7",
    grid: "#ece9e4",
    gridMajor: "#d8d3cc",
    part: "#2e2a26",
    partFill: "rgba(46, 42, 38, 0.06)",
    partLocked: "#9b948c",
    selection: "#6b4fbb",
    hover: "#9d86e0",
    anchor: "#2e2a26",
    anchorFill: "#ffffff",
    handle: "#6b4fbb",
    guide: "#d9480f",
    dimension: "#1c6e8c",
    ruler: "#f1eee9",
    rulerText: "#5c554e",
    error: "#c92a2a",
    warning: "#e67700",
    referenceFrame: "#a39b92",
    symmetryAxis: "#1c6e8c",
  }),
  sizes: SIZES,
  fontFamily: FONT_FAMILY,
});
```

**Description** : thème clair et neutre du canevas, utilisé par défaut.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeCanvas theme={DEFAULT_CANVAS_THEME} />
```

### `DARK_CANVAS_THEME`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `react-konva`                                       |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                 |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/react-konva/canvas-theme/canvas-theme.ts`      |
| Tests          | `src/react-konva/canvas-theme/canvas-theme.test.ts` |

**Signature**

```ts
const DARK_CANVAS_THEME: ICanvasTheme = Object.freeze({
  colors: Object.freeze({
    background: "#1c1a18",
    grid: "#2a2724",
    gridMajor: "#3a3632",
    part: "#ece8e3",
    partFill: "rgba(236, 232, 227, 0.07)",
    partLocked: "#7d766e",
    selection: "#a78bfa",
    hover: "#c4b5fd",
    anchor: "#ece8e3",
    anchorFill: "#1c1a18",
    handle: "#a78bfa",
    guide: "#ff8a4c",
    dimension: "#66c2e0",
    ruler: "#24211f",
    rulerText: "#b8b0a7",
    error: "#ff6b6b",
    warning: "#ffa94d",
    referenceFrame: "#6f6861",
    symmetryAxis: "#66c2e0",
  }),
  sizes: SIZES,
  fontFamily: FONT_FAMILY,
});
```

**Description** : thème sombre du canevas.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeCanvas theme={dark ? DARK_CANVAS_THEME : DEFAULT_CANVAS_THEME} />
```

### `ISectionViewProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-konva`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/react-konva/section-view/section-view.tsx`      |
| Tests          | `src/react-konva/section-view/section-view.test.tsx` |

**Signature**

```ts
interface ISectionViewProps {
  readonly part: IPart;
  readonly line: ILineSegment;
  readonly width: number;
  readonly height: number;
  readonly theme?: ICanvasTheme;
  readonly meshOptions?: IMeshOptions;
  readonly showThickness?: boolean;
  readonly formatLength?: (value: number) => string;
  readonly label?: string;
  readonly material?: IMaterial;
}
```

**Description** : propriétés de `SectionView`.

**Membres**

- `part` : pièce coupée.
- `line` : droite de coupe, dans le repère de la pièce (mm), de longueur non nulle.
- `width` : largeur (px).
- `height` : hauteur (px).
- `theme` : apparence (défaut : `DEFAULT_CANVAS_THEME`).
- `meshOptions` : réglages du maillage coupé.
- `showThickness` : affiche les cotes de l'épaisseur maximale et au bord (défaut `true`).
- `formatLength` : texte d'une épaisseur (mm) ; défaut : « 4,5 mm ».
- `label` : nom accessible (défaut « Coupe de la pièce ») ; les épaisseurs y sont ajoutées.
- `material` : matériau de la pièce : sa couleur effective remplit la coupe (par exemple `partZoneMaterial(document, part, ESurfaceZone.TOP)`) ; défaut `theme.colors.partFill`.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: ISectionViewProps = { part, line, width: 480, height: 160 };
```

### `SectionView`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-konva`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/react-konva/section-view/section-view.tsx`      |
| Tests          | `src/react-konva/section-view/section-view.test.tsx` |

**Signature**

```ts
function SectionView(props: ISectionViewProps): ReactElement;
```

**Description** : vue en coupe d'une pièce : section par le plan vertical qui contient `line` (épaisseur, profils de bord, loft), cadrée et à la même échelle sur les deux axes, avec les cotes de l'épaisseur au premier bord rencontré et de l'épaisseur maximale. La coupe vient du maillage de la pièce (`sectionPart`) ; une pièce invalide n'affiche rien. À utiliser à côté de l'éditeur ou du configurateur pour contrôler un profil de bord.

**Paramètres**

- `props` : pièce, droite de coupe, taille, apparence et accessibilité.

**Retour** : la vue en coupe.

**Erreurs** : aucune.

**Exemple**

```tsx
<SectionView
  part={blade}
  line={{ from: vec2(40, -20), to: vec2(40, 30) }}
  width={480}
  height={160}
/>
```

### `IShapeCanvasProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-konva`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/react-konva/shape-canvas/shape-canvas.tsx`      |
| Tests          | `src/react-konva/shape-canvas/shape-canvas.test.tsx` |

**Signature**

```ts
interface IShapeCanvasProps {
  readonly width?: number;
  readonly height?: number;
  readonly theme?: ICanvasTheme;
  readonly renderers?: ICanvasRenderers;
  readonly show?: {
    readonly grid?: boolean;
    readonly rulers?: boolean;
    readonly issues?: boolean;
    readonly dimensions?: boolean;
    readonly references?: boolean;
    readonly materials?: boolean;
    readonly hints?: boolean;
  };
  readonly activation?: "click" | "always";
  readonly fitOnMount?: boolean;
  readonly "aria-label"?: string;
  readonly className?: string;
}
```

**Description** : propriétés de `ShapeCanvas`.

**Membres**

- `width` : largeur (pixels) ; défaut : celle du parent, suivie par `ResizeObserver`.
- `height` : hauteur (pixels) ; défaut : celle du parent.
- `theme` : apparence (défaut `DEFAULT_CANVAS_THEME`).
- `renderers` : rendus qui remplacent ceux par défaut, élément par élément.
- `show` : éléments affichés (tous vrais par défaut) ; `hints` : mode d'emploi de l'outil choisi, en bas du canevas.
- `activation` : quand la molette zoome et qu'un doigt agit sur le canevas : après un clic ou un appui (`"click"`, défaut : la page défile normalement au-dessus de lui), ou toujours (`"always"`, pour un éditeur qui occupe la page).
- `fitOnMount` : ajuste la vue au document dès que la taille est connue (défaut vrai).
- `"aria-label"` : nom accessible (défaut : `canvasLabel` de la locale, « Éditeur de formes »).
- `className` : classe CSS du conteneur.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShapeCanvasProps = { height: 480, show: { rulers: false } };
```

### `ShapeCanvas`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-konva`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-konva`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/react-konva/shape-canvas/shape-canvas.tsx`      |
| Tests          | `src/react-konva/shape-canvas/shape-canvas.test.tsx` |

**Signature**

```ts
function ShapeCanvas(props: IShapeCanvasProps): ReactElement;
```

**Description** : canevas 2D de l'éditeur (Konva) : calques de la scène (fond, grille, calques de référence, pièces), des annotations (cotes, problèmes), de l'édition (ancres, poignées, aides, aperçus) et des règles graduées, avec une région `aria-live`. Il reçoit les gestes (Pointer Events : souris, stylet, tactile ; molette = zoom ; espace maintenu ou bouton du milieu = défilement) et les raccourcis clavier une fois focalisé. Doit être sous `ShapeEditorProvider`.

**Paramètres**

- `props` : taille, thème, rendus, éléments affichés et nom accessible.

**Retour** : le canevas.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <div style={{ height: 480 }}>
    <ShapeCanvas />
  </div>
</ShapeEditorProvider>
```

## react-three

### `IShapeViewerHandle`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-three`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/react-three/shape-viewer/shape-viewer.tsx`      |
| Tests          | `src/react-three/shape-viewer/shape-viewer.test.tsx` |

**Signature**

```ts
interface IShapeViewerHandle {
  setView(view: EViewPreset): void;
  recenter(): void;
  toggleFullscreen(): Promise<void>;
  capture(options?: IShapeViewerCaptureOptions): Promise<Blob>;
}
```

**Description** : actions de `ShapeViewer`, par sa `ref`.

**Membres**

- `setView` : cadre la scène depuis une vue prédéfinie (et l'annonce par `onViewChange`).
- `recenter` : recadre la scène sans changer l'angle de vue (objet perdu de vue après un déplacement).
- `toggleFullscreen` : affiche la visionneuse en plein écran, ou en sort (Échap aussi). À appeler dans un clic ; sans effet si le navigateur le refuse.
- `capture` : capture la vue en image (PNG par défaut) ; rejetée si la scène n'est pas encore prête.

**Erreurs** : aucune.

**Exemple**

```tsx
const viewer = useRef<IShapeViewerHandle>(null);
const png = await viewer.current?.capture({ width: 1200, height: 800 });
```

### `IShapeViewerProps`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-three`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/react-three/shape-viewer/shape-viewer.tsx`      |
| Tests          | `src/react-three/shape-viewer/shape-viewer.test.tsx` |

**Signature**

```ts
interface IShapeViewerProps {
  readonly document: IShapeDocument;
  readonly meshOptions?: IMeshOptions;
  readonly worker?: IMeshWorkerClient;
  readonly debounceMs?: number;
  readonly view?: EViewPreset;
  readonly defaultView?: EViewPreset;
  readonly onViewChange?: (view: EViewPreset | undefined) => void;
  readonly onOrientationChange?: (orientation: IViewOrientation) => void;
  readonly projection?: EViewProjection;
  readonly edges?: boolean;
  readonly activation?: "click" | "always";
  readonly activationHint?: string;
  readonly onFullscreenChange?: (fullscreen: boolean) => void;
  readonly materials?: "document" | "preview";
  readonly textures?: ITextureCache;
  readonly materialFor?: (group: IMeshGroup, partId: string) => Material;
  readonly environment?: { readonly files?: string; readonly intensity?: number };
  readonly background?: string;
  readonly shadows?: boolean;
  readonly height?: number | string;
  readonly label?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly children?: ReactNode;
  readonly ref?: Ref<IShapeViewerHandle>;
}
```

**Description** : propriétés de `ShapeViewer`.

**Membres**

- `document` : document à afficher, remaillé à chaque changement (après `debounceMs`).
- `meshOptions` : réglages du maillage.
- `worker` : client d'un worker de maillage ; sans lui, le maillage se fait sur le fil principal.
- `debounceMs` : délai avant de remailler un document modifié (ms, défaut 150).
- `view` : vue imposée (contrôlée) ; une nouvelle valeur recadre la scène.
- `defaultView` : vue initiale (non contrôlée, défaut `THREE_QUARTER`).
- `onViewChange` : appelée quand la vue change : vue choisie, ou `undefined` après une rotation libre.
- `onOrientationChange` : appelée à chaque mouvement de la caméra, avec son orientation (cube de vue, boussole). Les appels se suivent à chaque image : éviter d'y changer l'état d'un gros composant.
- `projection` : projection (défaut `PERSPECTIVE`) ; la changer garde l'angle de vue.
- `edges` : dessine les arêtes vives des pièces (défaut `false`).
- `activation` : quand la molette zoome et qu'un doigt fait tourner la vue : après un clic ou un appui dans la visionneuse (`"click"`, défaut : la page défile normalement au-dessus d'elle), ou toujours (`"always"`, pour une visionneuse qui occupe la page).
- `activationHint` : indication affichée quand la page défile au-dessus de la visionneuse inactive.
- `onFullscreenChange` : appelée à l'entrée et à la sortie du plein écran.
- `materials` : matériaux : ceux du document (`"document"`, défaut : apparence des pièces, motifs compris, aperçu pour les zones sans matériau) ou les matériaux d'aperçu neutres (`"preview"`).
- `textures` : cache de textures partagé (`createTextureCache`), par exemple entre plusieurs visionneuses ; sans lui, la visionneuse en crée un et le libère au démontage.
- `materialFor` : matériau d'une zone d'une pièce, à la place de `materials`.
- `environment` : environnement : HDRI par URL (sinon studio procédural, sans réseau) et intensité.
- `background` : fond (couleur CSS) ; transparent par défaut.
- `shadows` : ombre de contact sous les pièces (défaut `true`).
- `height` : hauteur de la visionneuse (px ou valeur CSS, défaut 400) ; la largeur suit le conteneur.
- `label` : nom accessible du canevas (rôle `img`, défaut « Aperçu 3D du document »).
- `className` : classe CSS du cadre.
- `style` : style du cadre (il l'emporte sur `height`).
- `children` : éléments react-three-fiber ajoutés à la scène.
- `ref` : actions de la visionneuse (`setView`, `capture`).

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShapeViewerProps = { document, height: 480, label: "Aperçu de la lame" };
```

### `ShapeViewer`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-three`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/react-three/shape-viewer/shape-viewer.tsx`      |
| Tests          | `src/react-three/shape-viewer/shape-viewer.test.tsx` |

**Signature**

```ts
function ShapeViewer({ ref, ...props }: IShapeViewerProps): ReactElement;
```

**Description** : visionneuse 3D d'un document : maillage (fil principal ou Web Worker, différé pendant l'édition), matériaux du document (textures à l'échelle réelle, motifs), d'aperçu ou fournis, contrôles orbitaux, cadrage sur les pièces, vues prédéfinies, éclairage de studio sans réseau, ombre de contact et capture en image. La scène est à l'échelle du mètre, z du document vers le haut. Le canevas porte le rôle `img` et son nom accessible (`label`) ; les vues se choisissent par des boutons de l'application (`view` ou `ref.setView`). Charger ce sous-chemin à la demande (`React.lazy`) : three.js est volumineux.

**Paramètres**

- `props` : document, maillage, vue, apparence et accessibilité.

**Retour** : la visionneuse.

**Erreurs** : aucune.

**Exemple**

```tsx
const viewer = useRef<IShapeViewerHandle>(null);
<ShapeViewer ref={viewer} document={document} worker={client} height={480} />;
<button onClick={() => viewer.current?.setView(EViewPreset.TOP)}>Dessus</button>;
```

### `IUseDocumentMeshOptions`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react-three`                                                  |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                            |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react-three/use-document-mesh/use-document-mesh.ts`       |
| Tests          | `src/react-three/use-document-mesh/use-document-mesh.test.tsx` |

**Signature**

```ts
interface IUseDocumentMeshOptions {
  readonly meshOptions?: IMeshOptions;
  readonly worker?: IMeshWorkerClient;
  readonly debounceMs?: number;
}
```

**Description** : options de `useDocumentMesh`.

**Membres**

- `meshOptions` : réglages du maillage (comparés par valeur : un objet recréé à chaque rendu convient).
- `worker` : client d'un worker de maillage ; sans lui, le maillage se fait sur le fil principal.
- `debounceMs` : délai avant de remailler un document modifié (ms, défaut 150).

**Erreurs** : aucune.

**Exemple**

```tsx
const options: IUseDocumentMeshOptions = { meshOptions: { tolerance: 0.2 }, debounceMs: 300 };
```

### `IUseDocumentMeshResult`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react-three`                                                  |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                            |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react-three/use-document-mesh/use-document-mesh.ts`       |
| Tests          | `src/react-three/use-document-mesh/use-document-mesh.test.tsx` |

**Signature**

```ts
interface IUseDocumentMeshResult {
  readonly mesh?: IDocumentMesh;
  readonly pending: boolean;
  readonly error?: Error;
}
```

**Description** : résultat de `useDocumentMesh`.

**Membres**

- `mesh` : dernier maillage obtenu (gardé pendant le calcul suivant ou après une erreur).
- `pending` : un maillage est en attente ou en cours.
- `error` : erreur du dernier calcul (réglage invalide…) ; absente pendant le calcul suivant.

**Erreurs** : aucune.

**Exemple**

```tsx
const { mesh, pending, error }: IUseDocumentMeshResult = useDocumentMesh(document);
```

### `useDocumentMesh`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `react-three`                                                  |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                            |
| Statut         | stable                                                         |
| Depuis         | 0.1.0                                                          |
| Source         | `src/react-three/use-document-mesh/use-document-mesh.ts`       |
| Tests          | `src/react-three/use-document-mesh/use-document-mesh.test.tsx` |

**Signature**

```ts
function useDocumentMesh(
  document: IShapeDocument,
  options: IUseDocumentMeshOptions = {},
): IUseDocumentMeshResult;
```

**Description** : maille un document et le remaille quand il change, après un délai (les gestes d'édition rapides ne déclenchent qu'un calcul) : dans un Web Worker si un client est fourni, sinon sur le fil principal. Un résultat devenu obsolète (document modifié entre-temps) est ignoré. À utiliser pour un aperçu 3D personnalisé ; `ShapeViewer` s'en sert.

**Paramètres**

- `document` : document à mailler.
- `options` : réglages, worker et délai.

**Retour** : le dernier maillage, l'état du calcul et sa dernière erreur.

**Erreurs** : aucune.

**Exemple**

```tsx
const { mesh, pending } = useDocumentMesh(document, { worker: client });
const volume = mesh ? analyzeMesh(mergeDocumentMesh(mesh)).volume : undefined;
```

### `EViewPreset`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `react-three`                                        |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                  |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/view-options/view-preset/view-preset.ts`        |
| Tests          | `src/react-three/shape-viewer/shape-viewer.test.tsx` |

**Signature**

```ts
const EViewPreset = {
  FRONT: "front",
  TOP: "top",
  SIDE: "side",
  BACK: "back",
  LEFT: "left",
  BOTTOM: "bottom",
  THREE_QUARTER: "three-quarter",
} as const;
```

**Description** : vues prédéfinies de `ShapeViewer`, nommées dans le repère du document (x à droite, y en profondeur, z = épaisseur vers le haut).

**Valeurs**

- `FRONT` (`"front"`) : de face : depuis les y négatifs.
- `TOP` (`"top"`) : de dessus : depuis les z positifs (vue en plan).
- `SIDE` (`"side"`) : de côté : depuis les x positifs (à droite).
- `BACK` (`"back"`) : de derrière : depuis les y positifs.
- `LEFT` (`"left"`) : de gauche : depuis les x négatifs.
- `BOTTOM` (`"bottom"`) : de dessous : depuis les z négatifs.
- `THREE_QUARTER` (`"three-quarter"`) : trois quarts : de face, de droite et de dessus.

**Erreurs** : aucune.

**Exemple**

```ts
viewerRef.current?.setView(EViewPreset.TOP);
```

### `IShapeViewerCaptureOptions`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `react-three`                                           |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                     |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/react-three/viewer-capture/viewer-capture.ts`      |
| Tests          | `src/react-three/viewer-capture/viewer-capture.test.ts` |

**Signature**

```ts
interface IShapeViewerCaptureOptions {
  readonly width?: number;
  readonly height?: number;
  readonly background?: string;
  readonly type?: string;
  readonly view?: EViewPreset;
}
```

**Description** : options d'une capture de `ShapeViewer`.

**Membres**

- `width` : largeur de l'image (px, défaut : celle du canevas).
- `height` : hauteur de l'image (px, défaut : celle du canevas).
- `background` : fond (couleur CSS, défaut : celui de la scène).
- `type` : type MIME (défaut `image/png`).
- `view` : vue prédéfinie à capturer, sans changer celle de l'écran (défaut : la vue courante).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IShapeViewerCaptureOptions = { width: 1200, height: 800, background: "#fff" };
```

### `EViewProjection`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `react-three`                                         |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                   |
| Statut         | stable                                                |
| Depuis         | 0.2.0                                                 |
| Source         | `src/view-options/view-projection/view-projection.ts` |
| Tests          | `src/react-three/shape-viewer/shape-viewer.test.tsx`  |

**Signature**

```ts
const EViewProjection = {
  PERSPECTIVE: "perspective",
  ORTHOGRAPHIC: "orthographic",
} as const;
```

**Description** : projections de `ShapeViewer`.

**Valeurs**

- `PERSPECTIVE` (`"perspective"`) : perspective : ce que voit l'œil, les parties lointaines paraissent plus petites.
- `ORTHOGRAPHIC` (`"orthographic"`) : orthographique : parallèles conservées, comme sur un plan (comparer des dimensions).

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeViewer document={document} projection={EViewProjection.ORTHOGRAPHIC} />
```

### `IViewOrientation`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `react-three`                                             |
| Point d'entrée | `@etiennea20/adr-shape/react-three`                       |
| Statut         | stable                                                    |
| Depuis         | 0.3.0                                                     |
| Source         | `src/view-options/view-orientation/view-orientation.ts`   |
| Tests          | `src/react-three/view-transition/view-transition.test.ts` |

**Signature**

```ts
interface IViewOrientation {
  readonly azimuth: number;
  readonly elevation: number;
}
```

**Description** : orientation d'une vue 3D : d'où la caméra regarde la scène.

**Membres**

- `azimuth` : angle autour de la verticale (degrés) : 0 de face, 90 à droite, -90 à gauche.
- `elevation` : hauteur (degrés) : 0 à l'horizontale, 90 au-dessus, -90 au-dessous.

**Erreurs** : aucune.

**Exemple**

```ts
const front: IViewOrientation = { azimuth: 0, elevation: 0 };
const above: IViewOrientation = { azimuth: 0, elevation: 90 };
```

## mui-theme

### `ICanvasPalette`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mui-theme`                                           |
| Point d'entrée | `@etiennea20/adr-shape/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/mui-theme/canvas-palette/canvas-palette.ts`      |
| Tests          | `src/mui-theme/canvas-palette/canvas-palette.test.ts` |

**Signature**

```ts
type ICanvasPalette = Pick<
  Palette,
  | "mode"
  | "primary"
  | "secondary"
  | "error"
  | "warning"
  | "info"
  | "text"
  | "background"
  | "divider"
>;
```

**Description** : couleurs d'une palette MUI dont le thème du canevas est dérivé : une palette MUI (`theme.palette`, ou celle d'un schéma de couleurs) convient telle quelle. Les couleurs doivent être résolues (`#rrggbb`, `rgb()`, `hsl()`) : Konva dessine dans un `<canvas>` et ne lit pas les variables CSS.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const palette: ICanvasPalette = theme.colorSchemes.dark?.palette ?? theme.palette;
```

### `canvasThemeFromPalette`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mui-theme`                                           |
| Point d'entrée | `@etiennea20/adr-shape/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/mui-theme/canvas-palette/canvas-palette.ts`      |
| Tests          | `src/mui-theme/canvas-palette/canvas-palette.test.ts` |

**Signature**

```ts
function canvasThemeFromPalette(palette: ICanvasPalette, fontFamily?: string): ICanvasTheme;
```

**Description** : dérive le thème du canevas (`ICanvasTheme` de `/react-konva`) d'une palette MUI : fond et traits depuis `background` et `text`, sélection et poignées en couleur principale, guides d'aimantation en couleur secondaire, cotes et axe de symétrie en `info`, problèmes en `error` / `warning`. Les tailles viennent du thème de base. À utiliser pour accorder un `ShapeCanvas` à un thème MUI sans `ShapeEditor` (qui le fait lui-même).

**Paramètres**

- `palette` : palette MUI résolue.
- `fontFamily` : police des textes du canevas (cotes, règles) ; celle du thème de base par défaut.

**Retour** : le thème du canevas.

**Erreurs** : aucune.

**Exemple**

```tsx
const theme = useTheme();
<ShapeCanvas theme={canvasThemeFromPalette(theme.palette, theme.typography.fontFamily)} />;
```

### `ShapeUiLocaleOverrides`

| Champ          | Valeur                                                              |
| -------------- | ------------------------------------------------------------------- |
| Catégorie      | `mui-theme`                                                         |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                         |
| Statut         | stable                                                              |
| Depuis         | 0.1.0                                                               |
| Source         | `src/mui-theme/merge-shape-ui-locale/merge-shape-ui-locale.ts`      |
| Tests          | `src/mui-theme/merge-shape-ui-locale/merge-shape-ui-locale.test.ts` |

**Signature**

```ts
type ShapeUiLocaleOverrides = DeepPartial<IShapeUiLocale>;
```

**Description** : surcharge partielle de `IShapeUiLocale`, à toute profondeur : seuls les textes donnés remplacent ceux de la locale de départ.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
const overrides: ShapeUiLocaleOverrides = { anchor: { kinds: { sharp: "Pointe" } } };
```

### `mergeShapeUiLocale`

| Champ          | Valeur                                                              |
| -------------- | ------------------------------------------------------------------- |
| Catégorie      | `mui-theme`                                                         |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                         |
| Statut         | stable                                                              |
| Depuis         | 0.1.0                                                               |
| Source         | `src/mui-theme/merge-shape-ui-locale/merge-shape-ui-locale.ts`      |
| Tests          | `src/mui-theme/merge-shape-ui-locale/merge-shape-ui-locale.test.ts` |

**Signature**

```ts
function mergeShapeUiLocale(
  base: IShapeUiLocale,
  overrides: ShapeUiLocaleOverrides,
): IShapeUiLocale;
```

**Description** : complète une locale par des textes surchargés, à toute profondeur (`{ anchor: { kinds: { sharp: "Pointe" } } }` ne remplace que ce texte).

**Paramètres**

- `base` : locale de départ.
- `overrides` : textes remplacés.

**Retour** : la locale complète (nouvel objet ; `base` n'est pas modifiée).

**Erreurs** : aucune.

**Exemple**

```tsx
const locale = mergeShapeUiLocale(SHAPE_UI_LOCALE_FR, { export: { button: "Télécharger" } });
<ShapeEditor document={document} locale={locale} />;
```

### `SHAPE_UI_LOCALE_EN`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `mui-theme`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                   |
| Statut         | stable                                                        |
| Depuis         | 0.1.0                                                         |
| Source         | `src/mui-theme/shape-ui-locale-en/shape-ui-locale-en.ts`      |
| Tests          | `src/mui-theme/shape-ui-locale-en/shape-ui-locale-en.test.ts` |

**Signature**

```ts
const SHAPE_UI_LOCALE_EN: IShapeUiLocale;
```

**Description** : textes anglais de l'interface.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeEditor document={document} locale={SHAPE_UI_LOCALE_EN} />
```

### `SHAPE_UI_LOCALE_FR`

| Champ          | Valeur                                                        |
| -------------- | ------------------------------------------------------------- |
| Catégorie      | `mui-theme`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                   |
| Statut         | stable                                                        |
| Depuis         | 0.1.0                                                         |
| Source         | `src/mui-theme/shape-ui-locale-fr/shape-ui-locale-fr.ts`      |
| Tests          | `src/mui-theme/shape-ui-locale-fr/shape-ui-locale-fr.test.ts` |

**Signature**

```ts
const SHAPE_UI_LOCALE_FR: IShapeUiLocale;
```

**Description** : textes français de l'interface (par défaut).

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeEditor document={document} locale={SHAPE_UI_LOCALE_FR} />
```

### `IShapeUiLocaleProviderProps`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `mui-theme`                                                                |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                                |
| Statut         | stable                                                                     |
| Depuis         | 0.1.0                                                                      |
| Source         | `src/mui-theme/shape-ui-locale-provider/shape-ui-locale-provider.tsx`      |
| Tests          | `src/mui-theme/shape-ui-locale-provider/shape-ui-locale-provider.test.tsx` |

**Signature**

```ts
interface IShapeUiLocaleProviderProps {
  readonly locale: IShapeUiLocale;
  readonly children?: ReactNode;
}
```

**Description** : props de `ShapeUiLocaleProvider`.

**Membres**

- `locale` : textes de l'interface (voir `mergeShapeUiLocale` pour une surcharge partielle).
- `children` : composants de `/mui` qui affichent ces textes.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShapeUiLocaleProviderProps = { locale: SHAPE_UI_LOCALE_EN, children: null };
```

### `ShapeUiLocaleProvider`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `mui-theme`                                                                |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                                |
| Statut         | stable                                                                     |
| Depuis         | 0.1.0                                                                      |
| Source         | `src/mui-theme/shape-ui-locale-provider/shape-ui-locale-provider.tsx`      |
| Tests          | `src/mui-theme/shape-ui-locale-provider/shape-ui-locale-provider.test.tsx` |

**Signature**

```ts
function ShapeUiLocaleProvider({ locale, children }: IShapeUiLocaleProviderProps): ReactElement;
```

**Description** : fournit la locale des composants de `/mui` (panneaux, barre d'outils, configurateur) placés hors d'un `ShapeEditor`, qui la fournit lui-même. Sans fournisseur, les textes sont en français.

**Paramètres**

- `props` : locale et contenu.

**Retour** : le contenu, sous la locale donnée.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeUiLocaleProvider locale={SHAPE_UI_LOCALE_EN}>
  <DimensionPanel />
</ShapeUiLocaleProvider>
```

### `useShapeUiLocale`

| Champ          | Valeur                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Catégorie      | `mui-theme`                                                                |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                                |
| Statut         | stable                                                                     |
| Depuis         | 0.1.0                                                                      |
| Source         | `src/mui-theme/shape-ui-locale-provider/shape-ui-locale-provider.tsx`      |
| Tests          | `src/mui-theme/shape-ui-locale-provider/shape-ui-locale-provider.test.tsx` |

**Signature**

```ts
function useShapeUiLocale(): IShapeUiLocale;
```

**Description** : lit la locale des composants de `/mui`, pour un composant de l'application qui s'affiche avec eux (un panneau maison dans la même langue).

**Paramètres** : aucun.

**Retour** : la locale du `ShapeUiLocaleProvider` (ou du `ShapeEditor`) le plus proche, sinon `SHAPE_UI_LOCALE_FR`.

**Erreurs** : aucune.

**Exemple**

```tsx
const locale = useShapeUiLocale();
return <h2>{locale.parts.title}</h2>;
```

### `IShapeUiLocale`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `mui-theme`                                             |
| Point d'entrée | `@etiennea20/adr-shape/mui`                             |
| Statut         | stable                                                  |
| Depuis         | 0.1.0                                                   |
| Source         | `src/mui-theme/shape-ui-locale/shape-ui-locale.ts`      |
| Tests          | `src/mui-theme/shape-ui-locale/shape-ui-locale.test.ts` |

**Signature**

```ts
interface IShapeUiLocale {
  readonly editor: IEditorLocale;
  readonly common: {
    readonly invalidNumber: string;
    readonly cancel: string;
  };
  readonly toolbar: {
    readonly label: string;
    readonly undo: string;
    readonly redo: string;
    readonly zoomIn: string;
    readonly zoomOut: string;
    readonly fit: string;
    readonly snapping: string;
    readonly symmetry: string;
    readonly symmetryShort: string;
    readonly polygonSides: string;
    readonly groups: {
      readonly shapes: string;
      readonly points: string;
      readonly measures: string;
    };
  };
  readonly layout: {
    readonly workspace: string;
    readonly workspaces: Readonly<Record<EEditorWorkspace, string>>;
    readonly settings: string;
    readonly selectionTab: string;
    readonly documentTab: string;
    readonly issues: string;
    readonly pick: string;
  };
  readonly anchor: {
    readonly title: string;
    readonly empty: string;
    readonly x: string;
    readonly y: string;
    readonly kind: string;
    readonly kinds: Readonly<Record<EAnchorKind, string>>;
    readonly handleIn: string;
    readonly handleOut: string;
    readonly length: string;
    readonly angle: string;
    readonly locked: string;
    readonly corner: string;
    readonly cornerSize: string;
    readonly fillet: string;
    readonly chamfer: string;
  };
  readonly holes: {
    readonly title: string;
    readonly kind: string;
    readonly kinds: Readonly<Record<EHoleRepeatKind, string>>;
    readonly columns: string;
    readonly rows: string;
    readonly stepX: string;
    readonly stepY: string;
    readonly count: string;
    readonly centerX: string;
    readonly centerY: string;
    readonly apply: string;
  };
  readonly arrange: {
    readonly title: string;
    readonly empty: string;
    readonly align: string;
    readonly alignments: Readonly<Record<EAlignment, string>>;
    readonly distributions: Readonly<Record<EDistribution, string>>;
    readonly transform: string;
    readonly rotateLeft: string;
    readonly rotateRight: string;
    readonly mirrorX: string;
    readonly mirrorY: string;
    readonly angle: string;
    readonly rotate: string;
    readonly scale: string;
    readonly resize: string;
    readonly combine: string;
    readonly operations: Readonly<Record<EBooleanOperation, string>>;
    readonly combineHelp: string;
  };
  readonly selection: {
    readonly title: string;
    readonly empty: string;
    readonly countOne: string;
    readonly count: string;
    readonly dx: string;
    readonly dy: string;
    readonly move: string;
    readonly duplicate: string;
    readonly copy: string;
    readonly cut: string;
    readonly paste: string;
    readonly remove: string;
  };
  readonly dimensions: {
    readonly title: string;
    readonly empty: string;
    readonly drive: string;
    readonly drives: Readonly<Record<EDimensionDrive, string>>;
    readonly remove: string;
    readonly defaultName: string;
    readonly positive: string;
  };
  readonly parts: {
    readonly title: string;
    readonly empty: string;
    readonly name: string;
    readonly select: string;
    readonly lock: string;
    readonly unlock: string;
    readonly up: string;
    readonly down: string;
    readonly remove: string;
    readonly confirmTitle: string;
    readonly confirmMessage: string;
    readonly add: string;
  };
  readonly grid: {
    readonly title: string;
    readonly spacing: string;
    readonly subdivisions: string;
    readonly unit: string;
    readonly units: Readonly<Record<ELengthUnit, string>>;
    readonly snapping: string;
    readonly radius: string;
    readonly angleStep: string;
    readonly guides: string;
    readonly addVertical: string;
    readonly addHorizontal: string;
    readonly guideX: string;
    readonly guideY: string;
    readonly removeGuide: string;
  };
  readonly help: {
    readonly button: string;
    readonly title: string;
    readonly close: string;
    readonly groups: { readonly edit: string; readonly tools: string; readonly view: string };
    readonly actions: Readonly<Record<Exclude<EShortcutAction, ToolAction>, string>>;
    readonly gestures: readonly (readonly [string, string])[];
  };
  readonly viewer: {
    readonly label: string;
    readonly views: Readonly<Record<EViewPreset, string>>;
    readonly recenter: string;
    readonly fullscreen: string;
    readonly display: string;
    readonly projections: Readonly<Record<EViewProjection, string>>;
    readonly projection: string;
    readonly edges: string;
    readonly shadows: string;
    readonly capture: string;
    readonly chooseView: string;
    readonly viewButton: string;
    readonly cube: string;
    readonly hint: string;
  };
  readonly references: {
    readonly title: string;
    readonly empty: string;
    readonly add: string;
    readonly opacity: string;
    readonly show: string;
    readonly hide: string;
    readonly lock: string;
    readonly unlock: string;
    readonly calibrate: string;
    readonly remove: string;
    readonly distanceTitle: string;
    readonly distance: string;
    readonly apply: string;
  };
  readonly validation: {
    readonly title: string;
    readonly empty: string;
    readonly error: string;
    readonly warning: string;
    readonly part: string;
    readonly places: string;
  };
  readonly export: {
    readonly button: string;
    readonly svg: string;
    readonly json: string;
    readonly dxf: string;
    readonly png: string;
    readonly print: string;
    readonly stl: string;
    readonly glb: string;
    readonly busy: string;
    readonly done: string;
    readonly error: string;
    readonly printTexts: IPrintTemplateTexts;
  };
  readonly material: {
    readonly title: string;
    readonly empty: string;
    readonly catalog: string;
    readonly search: string;
    readonly tags: string;
    readonly loading: string;
    readonly error: string;
    readonly retry: string;
    readonly noResult: string;
    readonly pages: string;
    readonly page: string;
    readonly previousPage: string;
    readonly nextPage: string;
    readonly zone: string;
    readonly wholePart: string;
    readonly zones: Readonly<Record<MaterialZone, string>>;
    readonly current: string;
    readonly none: string;
    readonly remove: string;
    readonly tint: string;
    readonly tintIntensity: string;
    readonly finish: string;
    readonly finishes: Readonly<Record<EMaterialFinish, string>>;
    readonly shared: string;
    readonly duplicate: string;
    readonly copyName: string;
    readonly patterns: string;
    readonly noPatterns: string;
    readonly patternSummary: string;
    readonly allEdges: string;
    readonly patternWidth: string;
    readonly patternStep: string;
    readonly patternStrength: string;
    readonly removePattern: string;
  };
  readonly configurator: {
    readonly label: string;
    readonly previous: string;
    readonly next: string;
    readonly finish: string;
    readonly progress: string;
    readonly statuses: Readonly<Record<EStepStatus, string>>;
    readonly issues: string;
    readonly complete: string;
    readonly restored: string;
  };
  readonly volume: {
    readonly title: string;
    readonly empty: string;
    readonly kind: string;
    readonly kinds: { readonly none: string; readonly extrusion: string; readonly loft: string };
    readonly thickness: string;
    readonly offset: string;
    readonly treatments: string;
    readonly treatment: string;
    readonly addTreatment: string;
    readonly removeTreatment: string;
    readonly ranges: string;
    readonly wholeContour: string;
    readonly faces: string;
    readonly faceKinds: Readonly<Record<EEdgeFace, string>>;
    readonly profile: string;
    readonly profileKinds: Readonly<Record<EEdgeProfileKind, string>>;
    readonly width: string;
    readonly edgeThickness: string;
    readonly height: string;
    readonly radius: string;
    readonly bulge: string;
    readonly depth: string;
    readonly microBevel: string;
    readonly microBevelWidth: string;
    readonly microBevelAngle: string;
    readonly customCurve: string;
    readonly preview: string;
    readonly axisFromX: string;
    readonly axisFromY: string;
    readonly axisToX: string;
    readonly axisToY: string;
    readonly interpolation: string;
    readonly interpolations: Readonly<Record<ESectionInterpolation, string>>;
    readonly sections: string;
    readonly sectionsHelp: string;
    readonly sectionsInvalid: string;
  };
}
```

**Description** : textes de l'interface MUI de l'éditeur, par composant. Les gabarits contiennent des variables entre accolades (`{count}`, `{name}`, `{index}`).

**Membres**

- `editor` : éditeur headless : outils, annonces de la région `aria-live`, séparateur décimal.
- `common` : textes communs.
- `toolbar` : `ShapeToolbar`.
- `layout` : disposition de `ShapeEditor`.
- `anchor` : `AnchorInspector`.
- `holes` : série de trous, dans `AnchorInspector` quand l'ancre est celle d'un trou.
- `arrange` : `ArrangePanel`.
- `selection` : `SelectionInspector`.
- `dimensions` : `DimensionPanel`.
- `parts` : `PartList`.
- `grid` : `GridPanel`.
- `help` : `ShortcutHelp`.
- `viewer` : `ViewerToolbar`, `ViewerControls` et `ViewCube`.
- `references` : `ReferenceImagePanel`.
- `validation` : `ValidationPanel`.
- `export` : `ExportMenu`.
- `material` : `MaterialPicker` et `MaterialPanel`.
- `configurator` : `ConfiguratorStepper`.
- `volume` : `VolumePanel` et `EdgeProfileEditor`.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeEditor document={document} locale={SHAPE_UI_LOCALE_EN} />
```

### `useMuiCanvasTheme`

| Champ          | Valeur                                                             |
| -------------- | ------------------------------------------------------------------ |
| Catégorie      | `mui-theme`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                        |
| Statut         | stable                                                             |
| Depuis         | 0.1.0                                                              |
| Source         | `src/mui-theme/use-mui-canvas-theme/use-mui-canvas-theme.ts`       |
| Tests          | `src/mui-theme/use-mui-canvas-theme/use-mui-canvas-theme.test.tsx` |

**Signature**

```ts
function useMuiCanvasTheme(): ICanvasTheme;
```

**Description** : thème du canevas dérivé du thème MUI courant, dans le mode clair / sombre actif. Avec `cssVariables` (thème d'`adr-react`), `theme.palette` reste celui du schéma par défaut : la palette du mode actif est lue dans `theme.colorSchemes`, le mode étant celui de l'attribut `data-theme` de `<html>` (`useColorMode` d'`adr-react`), et suivi quand il change. Un thème sans schémas de couleurs donne sa palette unique.

**Paramètres** : aucun.

**Retour** : le thème à passer à `ShapeCanvas` (stable tant que le thème et le mode ne changent pas).

**Erreurs** : aucune.

**Exemple**

```tsx
const theme = useMuiCanvasTheme();
return <ShapeCanvas theme={theme} />;
```

### `EEditorWorkspace`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `mui-theme`                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                          |
| Statut         | stable                                               |
| Depuis         | 0.3.0                                                |
| Source         | `src/mui-theme/editor-workspace/editor-workspace.ts` |
| Tests          | `src/mui-editor/shape-editor/shape-editor.test.tsx`  |

**Signature**

```ts
const EEditorWorkspace = {
  DRAWING: "drawing",
  SPLIT: "split",
  PREVIEW: "preview",
} as const;
```

**Description** : espaces de travail de `ShapeEditor` quand un aperçu 3D lui est donné.

**Valeurs**

- `DRAWING` (`"drawing"`) : dessin seul.
- `SPLIT` (`"split"`) : dessin et aperçu côte à côte.
- `PREVIEW` (`"preview"`) : aperçu 3D seul.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeEditor
  document={document}
  preview={<Preview />}
  defaultWorkspace={EEditorWorkspace.DRAWING}
/>
```

### `IShapePanelProps`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `mui-theme`                                            |
| Point d'entrée | `@etiennea20/adr-shape/mui`                            |
| Statut         | stable                                                 |
| Depuis         | 0.3.0                                                  |
| Source         | `src/mui-theme/shape-panel-props/shape-panel-props.ts` |
| Tests          | `src/mui-shared/panel-section/panel-section.test.tsx`  |

**Signature**

```ts
interface IShapePanelProps {
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props communes aux panneaux de `/mui`.

**Membres**

- `sx` : styles MUI ajoutés au cadre du panneau (ils l'emportent sur les styles par défaut).

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShapePanelProps = { sx: { border: 0, p: 0 } };
<PartList {...props} />;
```

## mui-editor

### `IShapeEditorProps`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `mui-editor`                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                         |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/mui-editor/shape-editor/shape-editor.tsx`      |
| Tests          | `src/mui-editor/shape-editor/shape-editor.test.tsx` |

**Signature**

```ts
interface IShapeEditorProps {
  readonly document?: IShapeDocument;
  readonly store?: IShapeEditorStore;
  readonly options?: ICreateShapeEditorStoreOptions;
  readonly locale?: IShapeUiLocale;
  readonly canvasTheme?: ICanvasTheme;
  readonly title?: ReactNode;
  readonly height?: number | string;
  readonly tools?: readonly EEditorTool[];
  readonly symmetryAxis?: ISymmetryAxis;
  readonly catalog?: IMaterialCatalog;
  readonly preview?: ReactNode;
  readonly defaultWorkspace?: EEditorWorkspace;
  readonly panels?: ReactNode;
  readonly toolbarActions?: ReactNode;
  readonly canvasProps?: Omit<IShapeCanvasProps, "theme" | "width" | "height">;
  readonly slotProps?: IShapeEditorSlots;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `ShapeEditor`.

**Membres**

- `document` : document de départ (ignoré si `store` est donné ; document vide par défaut).
- `store` : store créé par l'application (`createShapeEditorStore`), pour le lire hors de l'éditeur.
- `options` : options du store créé par l'éditeur (`onDocumentChange`, historique, aimantation…).
- `locale` : textes de l'interface (`SHAPE_UI_LOCALE_FR` par défaut).
- `canvasTheme` : thème du canevas (dérivé du thème MUI par défaut, voir `useMuiCanvasTheme`).
- `title` : titre affiché dans le bandeau.
- `height` : hauteur de la zone de travail, sans le bandeau (560 pixels par défaut).
- `tools` : outils proposés (tous par défaut).
- `symmetryAxis` : axe de l'édition symétrique, proposée avec les outils.
- `catalog` : catalogue de matériaux : avec lui, `MaterialPanel` s'ajoute aux réglages de la pièce (mémoïser le catalogue).
- `preview` : aperçu 3D rendu par l'application, le plus souvent `ViewerControls` et `ShapeViewer` (hauteur `100%`) : il lit le document courant avec `useShapeDocument`. Donné, le bandeau propose le dessin, la 3D ou les deux.
- `defaultWorkspace` : espace de travail de départ avec un aperçu (dessin et 3D par défaut).
- `panels` : colonne de droite, à la place des réglages par défaut (onglets « Pièce » et « Document ») ; `null` pour aucune.
- `toolbarActions` : actions du bandeau (par défaut, `ShortcutHelp` et `ExportMenu`).
- `canvasProps` : props passées au canevas (affichage de la grille, des règles, rendus…).
- `slotProps` : styles de chaque zone : bandeau, outils, canevas, aperçu, réglages.
- `sx` : styles MUI ajoutés au cadre de l'éditeur.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShapeEditorProps = { document, height: 640 };
```

### `ShapeEditor`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `mui-editor`                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                         |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/mui-editor/shape-editor/shape-editor.tsx`      |
| Tests          | `src/mui-editor/shape-editor/shape-editor.test.tsx` |

**Signature**

```ts
function ShapeEditor(props: IShapeEditorProps): ReactElement;
```

**Description** : éditeur de formes prêt à l'emploi, en un seul cadre : un bandeau (titre, annuler / rétablir, actions), les outils nommés et groupés à gauche, le canevas (`ShapeCanvas`, thème dérivé du thème MUI, clair ou sombre), et les réglages à droite. L'onglet « Pièce » ne montre que ce qui concerne la sélection, « Document » le reste (pièces, problèmes, grille, calques), en panneaux repliables. Avec `preview`, le dessin et la 3D se voient ensemble ou séparément. L'éditeur s'adapte à sa propre largeur : étroit, ses zones s'empilent. Chaque panneau et `ShapeToolbar` s'utilisent aussi seuls sous un `ShapeEditorProvider`. À placer sous le `ThemeProvider` MUI de l'application (`AdrThemeProvider` d'`adr-react`).

**Paramètres**

- `props` : voir `IShapeEditorProps`.

**Retour** : l'éditeur.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeEditor
  document={document}
  title="Plaque percée"
  options={{ onDocumentChange: save }}
  toolbarActions={<ExportMenu fileName="plaque" />}
  slotProps={{ panels: { sx: { width: 360 } } }}
/>
```

### `IShapeToolbarProps`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mui-editor`                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/mui-editor/shape-toolbar/shape-toolbar.tsx`      |
| Tests          | `src/mui-editor/shape-toolbar/shape-toolbar.test.tsx` |

**Signature**

```ts
interface IShapeToolbarProps {
  readonly tools?: readonly EEditorTool[];
  readonly getViewSize?: () => { readonly width: number; readonly height: number };
  readonly symmetryAxis?: ISymmetryAxis;
  readonly children?: ReactNode;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `ShapeToolbar`.

**Membres**

- `tools` : outils proposés (tous par défaut).
- `getViewSize` : taille du canevas en pixels, lue au clic : sans elle, les boutons de zoom et d'ajustement ne sont pas affichés (le zoom se centre sur le canevas).
- `symmetryAxis` : axe de l'édition symétrique : s'il est donné, un bouton bascule l'active.
- `children` : actions ajoutées à la fin (menu d'export, bouton de l'application).
- `sx` : styles MUI ajoutés à la barre.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShapeToolbarProps = { tools: [EEditorTool.SELECT, EEditorTool.PAN] };
```

### `ShapeToolbar`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mui-editor`                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/mui-editor/shape-toolbar/shape-toolbar.tsx`      |
| Tests          | `src/mui-editor/shape-toolbar/shape-toolbar.test.tsx` |

**Signature**

```ts
function ShapeToolbar(props: IShapeToolbarProps): ReactElement;
```

**Description** : barre d'outils horizontale de l'éditeur (`role="toolbar"`) : « Sélection » et « Main », puis les autres outils réunis en trois menus nommés (Formes, Points, Mesures) ; annuler / rétablir (le libellé dit quelle action), zoom et ajustement de la vue, aimantation, édition symétrique, puis les actions passées en enfants. L'outil Polygone montre son nombre de côtés. Chaque outil garde aussi son raccourci clavier sur le canevas. À placer sous un `ShapeEditorProvider`, dans une interface recomposée ; `ShapeEditor` a sa propre colonne d'outils.

**Paramètres**

- `props` : voir `IShapeToolbarProps`.

**Retour** : la barre d'outils.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeToolbar getViewSize={() => ({ width: 800, height: 500 })}>
    <ExportMenu />
  </ShapeToolbar>
  <ShapeCanvas width={800} height={500} />
</ShapeEditorProvider>
```

### `ShortcutHelp`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mui-editor`                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.2.0                                                 |
| Source         | `src/mui-editor/shortcut-help/shortcut-help.tsx`      |
| Tests          | `src/mui-editor/shortcut-help/shortcut-help.test.tsx` |

**Signature**

```ts
function ShortcutHelp({ bindings }: IShortcutHelpProps): ReactElement;
```

**Description** : bouton d'aide et sa boîte de dialogue : tous les raccourcis clavier de l'éditeur et ses gestes. La touche « ? » sur le canevas l'ouvre aussi. `ShapeEditor` l'affiche par défaut dans sa barre d'outils ; dans une interface recomposée, le placer sous le même `ShapeEditorProvider` que le canevas.

**Paramètres**

- `props` : voir `IShortcutHelpProps`.

**Retour** : le bouton et la boîte de dialogue.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeToolbar>
  <ShortcutHelp />
</ShapeToolbar>
```

### `IShortcutHelpProps`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mui-editor`                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.2.0                                                 |
| Source         | `src/mui-editor/shortcut-help/shortcut-help.tsx`      |
| Tests          | `src/mui-editor/shortcut-help/shortcut-help.test.tsx` |

**Signature**

```ts
interface IShortcutHelpProps {
  readonly bindings?: Partial<IShortcutBindings>;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `ShortcutHelp`.

**Membres**

- `bindings` : liaisons propres à l'application, celles données à `useShortcuts`.
- `sx` : styles MUI ajoutés au bouton.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IShortcutHelpProps = { bindings: { [EShortcutAction.TOOL_CALIBRATE]: ["k"] } };
```

### `ViewerToolbar`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `mui-editor`                                            |
| Point d'entrée | `@etiennea20/adr-shape/mui`                             |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/mui-editor/viewer-toolbar/viewer-toolbar.tsx`      |
| Tests          | `src/mui-editor/viewer-toolbar/viewer-toolbar.test.tsx` |

**Signature**

```ts
function ViewerToolbar(props: IViewerToolbarProps): ReactElement;
```

**Description** : barre de commandes d'une visionneuse 3D (`role="toolbar"`) : vues prédéfinies, « Recadrer », « Affichage » (projection, contours, ombre, image) et « Plein écran », tous avec leur texte. Elle ne dépend pas de three : ses actions se relient aux props et à la `ref` de `ShapeViewer` (`/react-three`). `ViewerControls` la relie toute seule, avec le cube de vue.

**Paramètres**

- `props` : voir `IViewerToolbarProps`.

**Retour** : la barre.

**Erreurs** : aucune.

**Exemple**

```tsx
const viewer = useRef<IShapeViewerHandle>(null);
const [view, setView] = useState<EViewPreset | undefined>(EViewPreset.THREE_QUARTER);
<ViewerToolbar
  view={view}
  onViewChange={(next) => viewer.current?.setView(next)}
  onRecenter={() => viewer.current?.recenter()}
/>
<ShapeViewer ref={viewer} document={document} onViewChange={setView} />;
```

### `IViewerToolbarProps`

| Champ          | Valeur                                                  |
| -------------- | ------------------------------------------------------- |
| Catégorie      | `mui-editor`                                            |
| Point d'entrée | `@etiennea20/adr-shape/mui`                             |
| Statut         | stable                                                  |
| Depuis         | 0.2.0                                                   |
| Source         | `src/mui-editor/viewer-toolbar/viewer-toolbar.tsx`      |
| Tests          | `src/mui-editor/viewer-toolbar/viewer-toolbar.test.tsx` |

**Signature**

```ts
interface IViewerToolbarProps extends IViewerDisplayProps {
  readonly view?: EViewPreset | undefined;
  readonly onViewChange?: (view: EViewPreset) => void;
  readonly onRecenter?: () => void;
  readonly onFullscreen?: () => void;
  readonly stacked?: boolean;
  readonly startActions?: ReactNode;
  readonly children?: ReactNode;
  readonly sx?: SxProps<Theme> | undefined;
}
```

**Description** : props de `ViewerToolbar`. Un bouton n'est affiché que si son action est donnée.

**Membres**

- `view` : vue prédéfinie montrée, `undefined` quand la caméra a été tournée (`onViewChange`).
- `onViewChange` : choix d'une vue prédéfinie.
- `onRecenter` : recadre la pièce (`ref.recenter()`).
- `onFullscreen` : bascule le plein écran (`ref.toggleFullscreen()`).
- `stacked` : icônes au-dessus des textes, boutons de même largeur : barre d'un petit écran.
- `startActions` : actions ajoutées au début.
- `children` : actions ajoutées à la fin.
- `sx` : styles MUI ajoutés à la barre.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IViewerToolbarProps = { view, onViewChange: setView };
```

### `IShapeEditorSlots`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `mui-editor`                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                         |
| Statut         | stable                                              |
| Depuis         | 0.3.0                                               |
| Source         | `src/mui-editor/editor-layout/editor-layout.tsx`    |
| Tests          | `src/mui-editor/shape-editor/shape-editor.test.tsx` |

**Signature**

```ts
interface IShapeEditorSlots {
  readonly header?: IShapeEditorSlotProps;
  readonly tools?: IShapeEditorSlotProps;
  readonly canvas?: IShapeEditorSlotProps;
  readonly preview?: IShapeEditorSlotProps;
  readonly panels?: IShapeEditorSlotProps;
}
```

**Description** : zones de `ShapeEditor` dont les styles se complètent.

**Membres**

- `header` : bandeau : titre, annuler / rétablir, espace de travail, actions.
- `tools` : colonne d'outils (ligne sur un éditeur étroit).
- `canvas` : zone de dessin.
- `preview` : aperçu 3D.
- `panels` : colonne des réglages.

**Erreurs** : aucune.

**Exemple**

```tsx
<ShapeEditor document={document} slotProps={{ panels: { sx: { width: 380 } } }} />
```

### `IShapeEditorSlotProps`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `mui-editor`                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                         |
| Statut         | stable                                              |
| Depuis         | 0.3.0                                               |
| Source         | `src/mui-editor/editor-layout/editor-layout.tsx`    |
| Tests          | `src/mui-editor/shape-editor/shape-editor.test.tsx` |

**Signature**

```ts
interface IShapeEditorSlotProps {
  readonly sx?: SxProps<Theme>;
}
```

**Description** : styles d'une zone de `ShapeEditor`.

**Membres**

- `sx` : styles MUI ajoutés à la zone (ils l'emportent sur les styles par défaut).

**Erreurs** : aucune.

**Exemple**

```tsx
const header: IShapeEditorSlotProps = { sx: { px: 3 } };
```

### `IViewerDisplayProps`

| Champ          | Valeur                                                       |
| -------------- | ------------------------------------------------------------ |
| Catégorie      | `mui-editor`                                                 |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                  |
| Statut         | stable                                                       |
| Depuis         | 0.3.0                                                        |
| Source         | `src/mui-editor/viewer-display-menu/viewer-display-menu.tsx` |
| Tests          | `src/mui-editor/viewer-toolbar/viewer-toolbar.test.tsx`      |

**Signature**

```ts
interface IViewerDisplayProps {
  readonly projection?: EViewProjection | undefined;
  readonly onProjectionChange?: ((projection: EViewProjection) => void) | undefined;
  readonly edges?: boolean | undefined;
  readonly onEdgesChange?: ((edges: boolean) => void) | undefined;
  readonly shadows?: boolean | undefined;
  readonly onShadowsChange?: ((shadows: boolean) => void) | undefined;
  readonly onCapture?: (() => void) | undefined;
}
```

**Description** : réglages de la vue, réunis dans le menu « Affichage » de `ViewerToolbar`. Un réglage n'est proposé que si son action est donnée ; sans aucun, le menu n'est pas affiché.

**Membres**

- `projection` : projection de la visionneuse.
- `onProjectionChange` : choix de la projection.
- `edges` : contours (arêtes vives) affichés.
- `onEdgesChange` : affiche ou masque les contours.
- `shadows` : ombre au sol affichée (défaut `true`, comme dans `ShapeViewer`).
- `onShadowsChange` : affiche ou masque l'ombre au sol.
- `onCapture` : enregistre une image (`ref.capture()`).

**Erreurs** : aucune.

**Exemple**

```tsx
const display: IViewerDisplayProps = { edges, onEdgesChange: setEdges };
```

### `useViewerControls`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `mui-editor`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/mui-editor/use-viewer-controls/use-viewer-controls.ts`      |
| Tests          | `src/mui-editor/use-viewer-controls/use-viewer-controls.test.ts` |

**Signature**

```ts
function useViewerControls(options: IUseViewerControlsOptions = {}): IUseViewerControlsResult;
```

**Description** : relie une visionneuse 3D à ses commandes : `viewerProps` s'étale sur `ShapeViewer` (`/react-three`), `controls` se donne à `ViewerControls`. À utiliser dès qu'un aperçu 3D est manipulé par un utilisateur ; pour un aperçu figé, `ShapeViewer` suffit. Le hook ne dépend pas de three.js, et la rotation ne rend pas l'application à chaque image.

**Paramètres**

- `options` : voir `IUseViewerControlsOptions`.

**Retour** : les commandes et les props de la visionneuse.

**Erreurs** : aucune.

**Exemple**

```tsx
const { controls, viewerProps } = useViewerControls({ fileName: "plaque" });
return (
  <ViewerControls controls={controls} title="Plaque percée" height={480}>
    <ShapeViewer document={document} {...viewerProps} />
  </ViewerControls>
);
```

### `IUseViewerControlsOptions`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `mui-editor`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/mui-editor/use-viewer-controls/use-viewer-controls.ts`      |
| Tests          | `src/mui-editor/use-viewer-controls/use-viewer-controls.test.ts` |

**Signature**

```ts
interface IUseViewerControlsOptions {
  readonly defaultView?: EViewPreset;
  readonly defaultProjection?: EViewProjection;
  readonly defaultEdges?: boolean;
  readonly defaultShadows?: boolean;
  readonly fileName?: string;
  readonly captureSize?: { readonly width: number; readonly height: number };
  readonly onCapture?: (image: Blob) => void;
}
```

**Description** : options de `useViewerControls`.

**Membres**

- `defaultView` : vue de départ (trois quarts par défaut).
- `defaultProjection` : projection de départ (perspective par défaut).
- `defaultEdges` : contours affichés au départ (non par défaut).
- `defaultShadows` : ombre au sol affichée au départ (oui par défaut).
- `fileName` : nom de l'image enregistrée, sans extension (« apercu » par défaut).
- `captureSize` : taille de l'image enregistrée (pixels, défaut 1600 × 1000).
- `onCapture` : reçoit l'image au lieu de la télécharger.

**Erreurs** : aucune.

**Exemple**

```ts
const options: IUseViewerControlsOptions = { defaultEdges: true, fileName: "plaque" };
```

### `IUseViewerControlsResult`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `mui-editor`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/mui-editor/use-viewer-controls/use-viewer-controls.ts`      |
| Tests          | `src/mui-editor/use-viewer-controls/use-viewer-controls.test.ts` |

**Signature**

```ts
interface IUseViewerControlsResult {
  readonly controls: IViewerControlsState;
  readonly viewerProps: IControlledViewerProps;
}
```

**Description** : résultat de `useViewerControls`.

**Membres**

- `controls` : à donner à `ViewerControls`.
- `viewerProps` : à étaler sur `ShapeViewer`.

**Erreurs** : aucune.

**Exemple**

```tsx
const { controls, viewerProps }: IUseViewerControlsResult = useViewerControls();
```

### `IViewerControlsState`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `mui-editor`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/mui-editor/use-viewer-controls/use-viewer-controls.ts`      |
| Tests          | `src/mui-editor/use-viewer-controls/use-viewer-controls.test.ts` |

**Signature**

```ts
interface IViewerControlsState {
  readonly view: EViewPreset | undefined;
  readonly moved: boolean;
  readonly projection: EViewProjection;
  readonly edges: boolean;
  readonly shadows: boolean;
  readonly orientation: IOrientationSource;
  readonly setView: (view: EViewPreset) => void;
  readonly setProjection: (projection: EViewProjection) => void;
  readonly setEdges: (edges: boolean) => void;
  readonly setShadows: (shadows: boolean) => void;
  readonly setFullscreen: (fullscreen: boolean) => void;
  readonly recenter: () => void;
  readonly save: () => void;
  readonly picture: (view: EViewPreset) => Promise<Blob | undefined>;
}
```

**Description** : état et actions des commandes 3D, à donner à `ViewerControls`.

**Membres**

- `view` : vue prédéfinie montrée, `undefined` après une rotation libre.
- `moved` : vrai dès que la vue a changé une fois : l'indication du geste n'est plus utile.
- `projection` : projection.
- `edges` : contours affichés.
- `shadows` : ombre au sol affichée.
- `orientation` : orientation de la caméra, pour le cube de vue.
- `setView` : montre une vue prédéfinie.
- `setProjection` : change la projection.
- `setEdges` : affiche ou masque les contours.
- `setShadows` : affiche ou masque l'ombre au sol.
- `setFullscreen` : signale le plein écran (appelée par `ViewerControls`) : la molette y agit sans clic.
- `recenter` : recadre la pièce.
- `save` : enregistre une image de la vue.
- `picture` : image d'une vue prédéfinie, pour une vignette (`undefined` si la scène n'est pas prête).

**Erreurs** : aucune.

**Exemple**

```tsx
const { controls } = useViewerControls();
controls.setView(EViewPreset.TOP);
```

### `IControlledViewerProps`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `mui-editor`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/mui-editor/use-viewer-controls/use-viewer-controls.ts`      |
| Tests          | `src/mui-editor/use-viewer-controls/use-viewer-controls.test.ts` |

**Signature**

```ts
interface IControlledViewerProps {
  readonly ref: (actions: IViewerActions | null) => void;
  readonly height: "100%";
  readonly defaultView: EViewPreset;
  readonly projection: EViewProjection;
  readonly edges: boolean;
  readonly shadows: boolean;
  readonly activation: "click" | "always";
  readonly onViewChange: (view: EViewPreset | undefined) => void;
  readonly onOrientationChange: (orientation: IViewOrientation) => void;
}
```

**Description** : props à étaler sur `ShapeViewer` pour le relier aux commandes.

**Membres**

- `ref` : reçoit les actions de la visionneuse.
- `height` : hauteur : toute celle du cadre de `ViewerControls`.
- `defaultView` : vue de départ.
- `projection` : projection.
- `edges` : contours affichés.
- `shadows` : ombre au sol affichée.
- `activation` : molette et doigt : après un clic, ou toujours en plein écran.
- `onViewChange` : suit la vue.
- `onOrientationChange` : suit l'orientation.

**Erreurs** : aucune.

**Exemple**

```tsx
const { viewerProps } = useViewerControls();
<ShapeViewer document={document} {...viewerProps} />;
```

### `IViewerActions`

| Champ          | Valeur                                                           |
| -------------- | ---------------------------------------------------------------- |
| Catégorie      | `mui-editor`                                                     |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                      |
| Statut         | stable                                                           |
| Depuis         | 0.3.0                                                            |
| Source         | `src/mui-editor/use-viewer-controls/use-viewer-controls.ts`      |
| Tests          | `src/mui-editor/use-viewer-controls/use-viewer-controls.test.ts` |

**Signature**

```ts
interface IViewerActions {
  readonly setView: (view: EViewPreset) => void;
  readonly recenter: () => void;
  readonly capture: (options?: {
    readonly width?: number;
    readonly height?: number;
    readonly view?: EViewPreset;
  }) => Promise<Blob>;
}
```

**Description** : actions de la visionneuse utilisées par les commandes : la `ref` de `ShapeViewer` (`/react-three`) les fournit.

**Membres**

- `setView` : montre une vue prédéfinie.
- `recenter` : recadre la pièce sans changer l'angle de vue.
- `capture` : image de la vue courante, ou d'une vue prédéfinie.

**Erreurs** : aucune.

**Exemple**

```ts
const actions: IViewerActions = viewerHandle;
actions.setView(EViewPreset.TOP);
```

### `IOrientationSource`

| Champ          | Valeur                                                         |
| -------------- | -------------------------------------------------------------- |
| Catégorie      | `mui-editor`                                                   |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                    |
| Statut         | stable                                                         |
| Depuis         | 0.3.0                                                          |
| Source         | `src/mui-editor/orientation-source/orientation-source.ts`      |
| Tests          | `src/mui-editor/orientation-source/orientation-source.test.ts` |

**Signature**

```ts
interface IOrientationSource {
  readonly get: () => IViewOrientation;
  readonly subscribe: (listener: () => void) => () => void;
}
```

**Description** : orientation de la caméra, lue et suivie sans rendre l'application à chaque image.

**Membres**

- `get` : orientation courante.
- `subscribe` : suit les changements ; renvoie la fonction qui arrête le suivi.

**Erreurs** : aucune.

**Exemple**

```ts
const stop = source.subscribe(() => console.log(source.get().azimuth));
```

### `ViewerControls`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `mui-editor`                                              |
| Point d'entrée | `@etiennea20/adr-shape/mui`                               |
| Statut         | stable                                                    |
| Depuis         | 0.3.0                                                     |
| Source         | `src/mui-editor/viewer-controls/viewer-controls.tsx`      |
| Tests          | `src/mui-editor/viewer-controls/viewer-controls.test.tsx` |

**Signature**

```ts
function ViewerControls(props: IViewerControlsProps): ReactElement;
```

**Description** : interface complète d'un aperçu 3D, faite pour être comprise sans apprentissage : la pièce occupe la place, un cube de vue montre d'où on la regarde (des vignettes de la pièce le remplacent sur un petit écran ou au doigt), et une barre de trois boutons nommés (Recadrer, Affichage, Plein écran) regroupe le reste. Une indication rappelle le geste jusqu'à la première rotation. Le plein écran garde les commandes.

**Paramètres**

- `props` : voir `IViewerControlsProps`.

**Retour** : la visionneuse et ses commandes.

**Erreurs** : aucune.

**Exemple**

```tsx
const { controls, viewerProps } = useViewerControls();
<ViewerControls controls={controls} title="Plaque percée" description="120 × 80 × 10 mm">
  <ShapeViewer document={document} {...viewerProps} />
</ViewerControls>;
```

### `IViewerControlsProps`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `mui-editor`                                              |
| Point d'entrée | `@etiennea20/adr-shape/mui`                               |
| Statut         | stable                                                    |
| Depuis         | 0.3.0                                                     |
| Source         | `src/mui-editor/viewer-controls/viewer-controls.tsx`      |
| Tests          | `src/mui-editor/viewer-controls/viewer-controls.test.tsx` |

**Signature**

```ts
interface IViewerControlsProps {
  readonly controls: IViewerControlsState;
  readonly children: ReactNode;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly height?: number | string;
  readonly viewPicker?: "auto" | "cube" | "thumbnails";
  readonly actions?: ReactNode;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `ViewerControls`.

**Membres**

- `controls` : commandes (`useViewerControls`).
- `children` : visionneuse (`ShapeViewer` et ses `viewerProps`).
- `title` : titre affiché sur la vue.
- `description` : précision sous le titre (dimensions de la pièce).
- `height` : hauteur du cadre, commandes comprises (pixels ou valeur CSS, défaut 480).
- `viewPicker` : choix de la vue : cube posé sur la vue, vignettes sous la vue, ou selon l'écran (`"auto"`, défaut : vignettes au doigt ou sous 600 pixels de large).
- `actions` : actions ajoutées à la barre.
- `sx` : styles MUI ajoutés au cadre.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IViewerControlsProps = { controls, title: "Plaque percée", children: viewer };
```

### `ViewCube`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `mui-editor`                                  |
| Point d'entrée | `@etiennea20/adr-shape/mui`                   |
| Statut         | stable                                        |
| Depuis         | 0.3.0                                         |
| Source         | `src/mui-editor/view-cube/view-cube.tsx`      |
| Tests          | `src/mui-editor/view-cube/view-cube.test.tsx` |

**Signature**

```ts
function ViewCube(props: IViewCubeProps): ReactElement;
```

**Description** : cube de vue : il tourne avec la pièce et montre d'où on la regarde ; un clic sur une face (Face, Droite, Dessus…) donne cette vue. Il est dessiné en CSS, sans three.js. Seules les faces visibles se parcourent au clavier. `ViewerControls` l'affiche et le relie tout seul.

**Paramètres**

- `props` : voir `IViewCubeProps`.

**Retour** : le cube.

**Erreurs** : aucune.

**Exemple**

```tsx
const [orientation, setOrientation] = useState<IViewOrientation>({ azimuth: 45, elevation: 30 });
<ViewCube orientation={orientation} onViewChange={(view) => viewer.current?.setView(view)} />
<ShapeViewer ref={viewer} document={document} onOrientationChange={setOrientation} />;
```

### `IViewCubeProps`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `mui-editor`                                  |
| Point d'entrée | `@etiennea20/adr-shape/mui`                   |
| Statut         | stable                                        |
| Depuis         | 0.3.0                                         |
| Source         | `src/mui-editor/view-cube/view-cube.tsx`      |
| Tests          | `src/mui-editor/view-cube/view-cube.test.tsx` |

**Signature**

```ts
interface IViewCubeProps {
  readonly orientation: IViewOrientation;
  readonly view?: EViewPreset | undefined;
  readonly onViewChange: (view: EViewPreset) => void;
  readonly size?: number;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `ViewCube`.

**Membres**

- `orientation` : orientation de la caméra (`onOrientationChange` de `ShapeViewer`).
- `view` : vue prédéfinie montrée : sa face est mise en avant.
- `onViewChange` : choix d'une vue, par un clic sur sa face.
- `size` : côté du cube (pixels, défaut 80).
- `sx` : styles MUI ajoutés au cadre du cube.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IViewCubeProps = { orientation, onViewChange: (view) => viewer.setView(view) };
```

## mui-panels

### `AnchorInspector`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `mui-panels`                                                |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                 |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/mui-panels/anchor-inspector/anchor-inspector.tsx`      |
| Tests          | `src/mui-panels/anchor-inspector/anchor-inspector.test.tsx` |

**Signature**

```ts
function AnchorInspector({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau de saisie d'une ancre sélectionnée : position X / Y (repère de sa pièce, unité d'affichage du document), type (coin, lisse, symétrique, vif), verrou, et pour une ancre courbe la longueur et l'angle de chaque poignée. Un coin s'arrondit ou se chanfreine, et une ancre de trou répète ce trou en série. Chaque champ valide à la sortie ou sur Entrée, en une commande annulable. Une ancre ou une pièce verrouillée se lit sans se modifier. Sans ancre sélectionnée, le panneau l'explique. À placer sous un `ShapeEditorProvider` (`ShapeEditor` l'affiche par défaut).

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <AnchorInspector />
</ShapeEditorProvider>
```

### `IDefaultExportFormatsOptions`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `mui-panels`                                                           |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                            |
| Statut         | stable                                                                 |
| Depuis         | 0.1.0                                                                  |
| Source         | `src/mui-panels/default-export-formats/default-export-formats.ts`      |
| Tests          | `src/mui-panels/default-export-formats/default-export-formats.test.ts` |

**Signature**

```ts
interface IDefaultExportFormatsOptions {
  readonly png?: IPngExportOptions;
  readonly print?: IPrintTemplateOptions;
  readonly dxf?: IDxfExportOptions;
  readonly mesh?: IMeshOptions;
}
```

**Description** : réglages des formats de `defaultExportFormats`.

**Membres**

- `png` : image PNG : largeur ou densité, fond.
- `print` : gabarit imprimable (les textes imprimés viennent de la locale, sauf s'ils sont fournis).
- `dxf` : dXF : version, calques, précision.
- `mesh` : maillage des modèles 3D (STL, GLB).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IDefaultExportFormatsOptions = {
  png: { width: 1600 },
  print: { paper: EPaperSize.LETTER },
  dxf: { version: EDxfVersion.R2000 },
};
```

### `defaultExportFormats`

| Champ          | Valeur                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Catégorie      | `mui-panels`                                                           |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                            |
| Statut         | stable                                                                 |
| Depuis         | 0.1.0                                                                  |
| Source         | `src/mui-panels/default-export-formats/default-export-formats.ts`      |
| Tests          | `src/mui-panels/default-export-formats/default-export-formats.test.ts` |

**Signature**

```ts
function defaultExportFormats(
  locale: IShapeUiLocale,
  options: IDefaultExportFormatsOptions = {},
): IExportFormat[];
```

**Description** : formats d'export par défaut, libellés dans la locale donnée : SVG à l'échelle 1:1 (`exportSvg`), document JSON (`serializeDocument`, relisible par `parseShapeDocument` de `/schema`), DXF (`exportDxf`), image PNG (rastérisation de l'SVG dans le navigateur), gabarit imprimable HTML (`exportPrintTemplate`, textes de la locale), modèles 3D STL et GLB (`/mesh`, chargé au moment de l'export). À filtrer ou compléter selon l'application.

**Paramètres**

- `locale` : locale des libellés et des textes du gabarit.
- `options` : réglages des formats PNG, gabarit, DXF et maillage.

**Retour** : les formats.

**Erreurs** : aucune.

**Exemple**

```tsx
const locale = useShapeUiLocale();
const formats = defaultExportFormats(locale, { png: { width: 1600 } });
<ExportMenu formats={formats.filter(({ id }) => id !== "glb")} />;
```

### `DimensionPanel`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `mui-panels`                                              |
| Point d'entrée | `@etiennea20/adr-shape/mui`                               |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/mui-panels/dimension-panel/dimension-panel.tsx`      |
| Tests          | `src/mui-panels/dimension-panel/dimension-panel.test.tsx` |

**Signature**

```ts
function DimensionPanel({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau des cotes du document : pour chacune, sa valeur (saisissable si la cote est pilotante : la géométrie suit, en une commande annulable), son mode de saisie (lecture seule, mise à l'échelle, déplacement) et sa suppression. Une valeur impossible est refusée : la raison s'affiche sous le champ et est annoncée. À placer sous un `ShapeEditorProvider` ; les cotes se créent au canevas avec l'outil « Cote » ou par `useDimensions().add`.

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <DimensionPanel />
</ShapeEditorProvider>
```

### `IExportFormat`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `mui-panels`                                      |
| Point d'entrée | `@etiennea20/adr-shape/mui`                       |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/mui-panels/export-format/export-format.ts`   |
| Tests          | `src/mui-panels/export-menu/export-menu.test.tsx` |

**Signature**

```ts
interface IExportFormat {
  readonly id: string;
  readonly label: string;
  readonly extension: string;
  readonly mimeType: string;
  readonly write: (document: IShapeDocument) => string | Blob | Promise<string | Blob>;
}
```

**Description** : format proposé par `ExportMenu`.

**Membres**

- `id` : identifiant stable du format.
- `label` : libellé de l'entrée du menu.
- `extension` : extension du fichier, sans point.
- `mimeType` : type MIME du fichier.
- `write` : produit le contenu du fichier à partir du document, éventuellement de façon asynchrone (rastérisation, module chargé à la demande).

**Erreurs** : aucune.

**Exemple**

```ts
const dxf: IExportFormat = {
  id: "dxf-r2000",
  label: "DXF R2000",
  extension: "dxf",
  mimeType: "application/dxf",
  write: (document) => exportDxf(document, { version: EDxfVersion.R2000 }),
};
```

### `IExportedFile`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `mui-panels`                                      |
| Point d'entrée | `@etiennea20/adr-shape/mui`                       |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/mui-panels/export-format/export-format.ts`   |
| Tests          | `src/mui-panels/export-menu/export-menu.test.tsx` |

**Signature**

```ts
interface IExportedFile {
  readonly name: string;
  readonly blob: Blob;
  readonly format: IExportFormat;
}
```

**Description** : fichier produit par un export, avant son téléchargement.

**Membres**

- `name` : nom du fichier, extension comprise.
- `blob` : contenu.
- `format` : format choisi.

**Erreurs** : aucune.

**Exemple**

```ts
const file: IExportedFile = { name: "forme.svg", blob: new Blob(["<svg/>"]), format };
```

### `IExportMenuProps`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `mui-panels`                                      |
| Point d'entrée | `@etiennea20/adr-shape/mui`                       |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/mui-panels/export-menu/export-menu.tsx`      |
| Tests          | `src/mui-panels/export-menu/export-menu.test.tsx` |

**Signature**

```ts
interface IExportMenuProps {
  readonly formats?: readonly IExportFormat[];
  readonly fileName?: string;
  readonly onExport?: (file: IExportedFile) => void;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `ExportMenu`.

**Membres**

- `formats` : formats proposés (`defaultExportFormats(locale)` par défaut).
- `fileName` : nom des fichiers, sans extension (« forme » par défaut).
- `onExport` : reçoit le fichier au lieu de le télécharger (envoi au serveur, aperçu…).
- `sx` : styles MUI ajoutés au bouton.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IExportMenuProps = { fileName: "plaque", onExport: upload };
```

### `ExportMenu`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `mui-panels`                                      |
| Point d'entrée | `@etiennea20/adr-shape/mui`                       |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/mui-panels/export-menu/export-menu.tsx`      |
| Tests          | `src/mui-panels/export-menu/export-menu.test.tsx` |

**Signature**

```ts
function ExportMenu({
  formats,
  fileName = "forme",
  onExport = download,
}: IExportMenuProps): ReactElement;
```

**Description** : bouton « Exporter » et son menu de formats : le document courant est écrit dans le format choisi puis téléchargé (ou passé à `onExport`). Un export asynchrone (PNG, modèles 3D) désactive le bouton jusqu'à sa fin ; le début, la fin et un échec sont annoncés dans la région `aria-live` de l'éditeur. À placer sous un `ShapeEditorProvider` (`ShapeEditor` l'affiche par défaut).

**Paramètres**

- `props` : voir `IExportMenuProps`.

**Retour** : le bouton et son menu.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ExportMenu fileName="plaque" />
</ShapeEditorProvider>
```

### `GridPanel`

| Champ          | Valeur                                          |
| -------------- | ----------------------------------------------- |
| Catégorie      | `mui-panels`                                    |
| Point d'entrée | `@etiennea20/adr-shape/mui`                     |
| Statut         | stable                                          |
| Depuis         | 0.1.0                                           |
| Source         | `src/mui-panels/grid-panel/grid-panel.tsx`      |
| Tests          | `src/mui-panels/grid-panel/grid-panel.test.tsx` |

**Signature**

```ts
function GridPanel({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau de la grille et de l'aimantation : pas de la grille et subdivisions (dans le document, donc annulables), unité d'affichage du document, aimantation active, rayon d'attraction (pixels à l'écran) et pas d'angle (degrés), repères tirés des règles. À placer sous un `ShapeEditorProvider`.

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <GridPanel />
</ShapeEditorProvider>
```

### `PartList`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `mui-panels`                                  |
| Point d'entrée | `@etiennea20/adr-shape/mui`                   |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/mui-panels/part-list/part-list.tsx`      |
| Tests          | `src/mui-panels/part-list/part-list.test.tsx` |

**Signature**

```ts
function PartList({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau des pièces du document, dans l'ordre de dessin : renommer, sélectionner, verrouiller (une pièce verrouillée ne se sélectionne ni ne se modifie au canevas), monter / descendre, et supprimer après confirmation (ses cotes partent avec elle ; l'action s'annule). Un menu ajoute une pièce simple (rectangle, cercle, polygone). À placer sous un `ShapeEditorProvider`.

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <PartList />
</ShapeEditorProvider>
```

### `IImageFile`

| Champ          | Valeur                                                   |
| -------------- | -------------------------------------------------------- |
| Catégorie      | `mui-panels`                                             |
| Point d'entrée | `@etiennea20/adr-shape/mui`                              |
| Statut         | stable                                                   |
| Depuis         | 0.1.0                                                    |
| Source         | `src/mui-panels/read-image-file/read-image-file.ts`      |
| Tests          | `src/mui-panels/read-image-file/read-image-file.test.ts` |

**Signature**

```ts
interface IImageFile {
  readonly source: string;
  readonly width: number;
  readonly height: number;
}
```

**Description** : image choisie par l'utilisateur, prête à devenir un calque de référence.

**Membres**

- `source` : uRL ou data URL de l'image.
- `width` : largeur en pixels.
- `height` : hauteur en pixels.

**Erreurs** : aucune.

**Exemple**

```ts
const image: IImageFile = { source: "data:image/png;base64,…", width: 800, height: 600 };
```

### `IReferenceImagePanelProps`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `mui-panels`                                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                           |
| Statut         | stable                                                                |
| Depuis         | 0.1.0                                                                 |
| Source         | `src/mui-panels/reference-image-panel/reference-image-panel.tsx`      |
| Tests          | `src/mui-panels/reference-image-panel/reference-image-panel.test.tsx` |

**Signature**

```ts
interface IReferenceImagePanelProps extends IShapePanelProps {
  readonly readImage?: (file: File) => Promise<IImageFile>;
}
```

**Description** : props de `ReferenceImagePanel`.

**Membres**

- `readImage` : lit le fichier choisi (par défaut : data URL embarquée dans le document). À remplacer pour téléverser l'image et ne garder que son URL.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IReferenceImagePanelProps = { readImage: uploadAndMeasure };
```

### `ReferenceImagePanel`

| Champ          | Valeur                                                                |
| -------------- | --------------------------------------------------------------------- |
| Catégorie      | `mui-panels`                                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                           |
| Statut         | stable                                                                |
| Depuis         | 0.1.0                                                                 |
| Source         | `src/mui-panels/reference-image-panel/reference-image-panel.tsx`      |
| Tests          | `src/mui-panels/reference-image-panel/reference-image-panel.test.tsx` |

**Signature**

```ts
function ReferenceImagePanel({
  readImage = readImageFile,
}: IReferenceImagePanelProps): ReactElement;
```

**Description** : panneau des calques d'images de référence (photo, plan scanné, gabarit à recopier) : ajout d'une image depuis un fichier, opacité, affichage, verrou, suppression, et calibration à l'échelle réelle (bouton « Calibrer » : choisir deux points au canevas, puis saisir leur distance réelle ici). À placer sous un `ShapeEditorProvider`.

**Paramètres**

- `props` : voir `IReferenceImagePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <ReferenceImagePanel />
</ShapeEditorProvider>
```

### `SelectionInspector`

| Champ          | Valeur                                                            |
| -------------- | ----------------------------------------------------------------- |
| Catégorie      | `mui-panels`                                                      |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                       |
| Statut         | stable                                                            |
| Depuis         | 0.1.0                                                             |
| Source         | `src/mui-panels/selection-inspector/selection-inspector.tsx`      |
| Tests          | `src/mui-panels/selection-inspector/selection-inspector.test.tsx` |

**Signature**

```ts
function SelectionInspector({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau de la sélection courante : nombre d'éléments, déplacement d'une distance saisie (X / Y dans l'unité d'affichage), duplication (les copies deviennent la sélection), presse-papiers et suppression. Les éléments verrouillés sont ignorés, comme au canevas. Sans sélection, le panneau l'explique. À placer sous un `ShapeEditorProvider`.

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <SelectionInspector />
</ShapeEditorProvider>
```

### `IPngExportOptions`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `mui-panels`                                   |
| Point d'entrée | `@etiennea20/adr-shape/mui`                    |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/mui-panels/svg-to-png/svg-to-png.ts`      |
| Tests          | `src/mui-panels/svg-to-png/svg-to-png.test.ts` |

**Signature**

```ts
interface IPngExportOptions {
  readonly width?: number;
  readonly density?: number;
  readonly background?: string;
}
```

**Description** : réglages de l'export PNG.

**Membres**

- `width` : largeur de l'image (px) ; prioritaire sur `density`.
- `density` : densité (pixels par mm, défaut 4, soit environ 100 dpi).
- `background` : fond (couleur CSS) ; transparent par défaut.

**Erreurs** : aucune.

**Exemple**

```ts
const png: IPngExportOptions = { width: 1600, background: "#ffffff" };
```

### `ValidationPanel`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `mui-panels`                                                |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                 |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/mui-panels/validation-panel/validation-panel.tsx`      |
| Tests          | `src/mui-panels/validation-panel/validation-panel.test.tsx` |

**Signature**

```ts
function ValidationPanel({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau des problèmes du document (`validateDocument`) : contours qui se croisent, trous hors de leur contour, cotes cassées… Chaque problème indique sa gravité (erreur ou avertissement, en texte et non par la seule couleur) et sa pièce ; le choisir sélectionne cette pièce au canevas, où le problème est aussi marqué. Recalculé à chaque modification. À placer sous un `ShapeEditorProvider`.

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <ValidationPanel />
</ShapeEditorProvider>
```

### `ArrangePanel`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `mui-panels`                                          |
| Point d'entrée | `@etiennea20/adr-shape/mui`                           |
| Statut         | stable                                                |
| Depuis         | 0.2.0                                                 |
| Source         | `src/mui-panels/arrange-panel/arrange-panel.tsx`      |
| Tests          | `src/mui-panels/arrange-panel/arrange-panel.test.tsx` |

**Signature**

```ts
function ArrangePanel({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau d'arrangement de la sélection : aligner et répartir des pièces ou des ancres, les tourner, les retourner, les mettre à l'échelle, et combiner des pièces (réunir, soustraire, partie commune). Chaque action forme une entrée d'historique ; un refus est affiché et annoncé. À placer sous un `ShapeEditorProvider` (`ShapeEditor` l'affiche par défaut).

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <ArrangePanel />
</ShapeEditorProvider>
```

## mui-volume

### `IEdgeProfileEditorProps`

| Champ          | Valeur                                                            |
| -------------- | ----------------------------------------------------------------- |
| Catégorie      | `mui-volume`                                                      |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                       |
| Statut         | stable                                                            |
| Depuis         | 0.1.0                                                             |
| Source         | `src/mui-volume/edge-profile-editor/edge-profile-editor.tsx`      |
| Tests          | `src/mui-volume/edge-profile-editor/edge-profile-editor.test.tsx` |

**Signature**

```ts
interface IEdgeProfileEditorProps {
  readonly value: EdgeProfile;
  readonly onChange: (profile: EdgeProfile) => void;
  readonly thickness: number;
  readonly faces: EEdgeFace;
  readonly unit?: ELengthUnit;
  readonly disabled?: boolean;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `EdgeProfileEditor`.

**Membres**

- `value` : profil édité (contrôlé).
- `onChange` : appelé avec le nouveau profil à chaque modification validée.
- `thickness` : épaisseur de la pièce (mm) : échelle de l'aperçu et des valeurs proposées.
- `faces` : faces touchées par le profil (aperçu).
- `unit` : unité d'affichage des longueurs (millimètre par défaut).
- `disabled` : champs en lecture seule.
- `sx` : styles MUI ajoutés au cadre de l'éditeur.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IEdgeProfileEditorProps = {
  value: { kind: EEdgeProfileKind.ROUNDED, radius: 1 },
  onChange: setProfile,
  thickness: 4,
  faces: EEdgeFace.BOTH,
};
```

### `EdgeProfileEditor`

| Champ          | Valeur                                                            |
| -------------- | ----------------------------------------------------------------- |
| Catégorie      | `mui-volume`                                                      |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                       |
| Statut         | stable                                                            |
| Depuis         | 0.1.0                                                             |
| Source         | `src/mui-volume/edge-profile-editor/edge-profile-editor.tsx`      |
| Tests          | `src/mui-volume/edge-profile-editor/edge-profile-editor.test.tsx` |

**Signature**

```ts
function EdgeProfileEditor(props: IEdgeProfileEditorProps): ReactElement;
```

**Description** : éditeur d'un profil de bord, contrôlé : nature du profil (plat, chanfrein, creux, bombé, arrondi ; courbe libre en lecture si l'application en fournit une), ses cotes, le micro-biseau des profils plat et creux, et un aperçu en demi-coupe à l'échelle. Changer de nature propose des valeurs à l'échelle de l'épaisseur. Utilisable seul, hors de l'éditeur (configurateur), par exemple pour régler l'émouture d'une lame dans une démo.

**Paramètres**

- `props` : voir `IEdgeProfileEditorProps`.

**Retour** : l'éditeur.

**Erreurs** : aucune.

**Exemple**

```tsx
const [profile, setProfile] = useState<EdgeProfile>({
  kind: EEdgeProfileKind.FLAT,
  width: 12,
  edgeThickness: 0.4,
});
<EdgeProfileEditor value={profile} onChange={setProfile} thickness={4} faces={EEdgeFace.BOTH} />;
```

### `VolumePanel`

| Champ          | Valeur                                              |
| -------------- | --------------------------------------------------- |
| Catégorie      | `mui-volume`                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                         |
| Statut         | stable                                              |
| Depuis         | 0.1.0                                               |
| Source         | `src/mui-volume/volume-panel/volume-panel.tsx`      |
| Tests          | `src/mui-volume/volume-panel/volume-panel.test.tsx` |

**Signature**

```ts
function VolumePanel({ sx }: IShapePanelProps): ReactElement;
```

**Description** : panneau du volume de la pièce sélectionnée : aucun (la pièce reste plane, le maillage lui donne le volume par défaut), plaque (épaisseur, décalage, profils de bord par plages avec aperçu) ou loft (axe, interpolation, sections). Chaque modification est une commande `SET_PART_VOLUME` annulable ; une saisie impossible est refusée et annoncée. Les champs d'une pièce verrouillée sont en lecture seule. À placer sous un `ShapeEditorProvider`.

**Paramètres**

- `props` : voir `IShapePanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <VolumePanel />
</ShapeEditorProvider>
```

## mui-material

### `IMaterialPanelProps`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `mui-material`                                            |
| Point d'entrée | `@etiennea20/adr-shape/mui`                               |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/mui-material/material-panel/material-panel.tsx`      |
| Tests          | `src/mui-material/material-panel/material-panel.test.tsx` |

**Signature**

```ts
interface IMaterialPanelProps extends IShapePanelProps {
  readonly catalog: IMaterialCatalog;
}
```

**Description** : propriétés de `MaterialPanel`.

**Membres**

- `catalog` : catalogue où choisir les matériaux (mémoïsé par l'application).

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IMaterialPanelProps = { catalog };
```

### `MaterialPanel`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `mui-material`                                            |
| Point d'entrée | `@etiennea20/adr-shape/mui`                               |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/mui-material/material-panel/material-panel.tsx`      |
| Tests          | `src/mui-material/material-panel/material-panel.test.tsx` |

**Signature**

```ts
function MaterialPanel({ catalog }: IMaterialPanelProps): ReactElement;
```

**Description** : panneau du matériau de la pièce sélectionnée : choix de la cible (toute la pièce ou une zone : faces, flancs, profils, extrémités), du matériau dans le catalogue (copié dans le document par `SET_MATERIAL`, désigné par `SET_PART_APPEARANCE`, en une commande annulable), de sa teinte et de sa finition (partagées par toutes les pièces qui l'utilisent ; « Dupliquer pour cette pièce » en fait une copie propre), et réglage des motifs de surface. Les champs d'une pièce verrouillée sont en lecture seule. À placer sous un `ShapeEditorProvider` (`ShapeEditor` l'affiche quand il reçoit un catalogue).

**Paramètres**

- `props` : voir `IMaterialPanelProps`.

**Retour** : le panneau.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.

**Exemple**

```tsx
const catalog = useMemo(() => createMemoryCatalog(materials), [materials]);
<ShapeEditorProvider document={document}>
  <ShapeCanvas />
  <MaterialPanel catalog={catalog} />
</ShapeEditorProvider>;
```

### `IMaterialPickerProps`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `mui-material`                                              |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                 |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/mui-material/material-picker/material-picker.tsx`      |
| Tests          | `src/mui-material/material-picker/material-picker.test.tsx` |

**Signature**

```ts
interface IMaterialPickerProps {
  readonly catalog: IMaterialCatalog;
  readonly value?: string;
  readonly onChange: (material: IMaterial) => void;
  readonly pageSize?: number;
  readonly disabled?: boolean;
  readonly label?: string;
  readonly sx?: SxProps<Theme>;
}
```

**Description** : propriétés de `MaterialPicker`.

**Membres**

- `catalog` : catalogue interrogé (mémoïsé par l'application).
- `value` : identifiant du matériau sélectionné.
- `onChange` : reçoit le matériau choisi, chargé par `catalog.load`.
- `pageSize` : nombre de vignettes par page (défaut 12).
- `disabled` : lecture seule.
- `label` : nom accessible de la grille (défaut : `material.catalog` de la locale).
- `sx` : styles MUI ajoutés au cadre du catalogue.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IMaterialPickerProps = { catalog, value: "noyer", onChange: setMaterial };
```

### `MaterialPicker`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `mui-material`                                              |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                 |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/mui-material/material-picker/material-picker.tsx`      |
| Tests          | `src/mui-material/material-picker/material-picker.test.tsx` |

**Signature**

```ts
function MaterialPicker(props: IMaterialPickerProps): ReactElement;
```

**Description** : choix d'un matériau dans un catalogue : recherche, filtre par étiquette, grille de vignettes (rôle `listbox`, flèches, Entrée) et pagination. Le matériau choisi est chargé (`catalog.load`) puis passé à `onChange` ; une erreur du catalogue s'affiche avec un bouton pour réessayer. Les textes viennent de la locale (`ShapeUiLocaleProvider`).

**Paramètres**

- `props` : voir `IMaterialPickerProps`.

**Retour** : le sélecteur.

**Erreurs** : aucune.

**Exemple**

```tsx
const catalog = useMemo(() => createMemoryCatalog(materials), [materials]);
<MaterialPicker catalog={catalog} value={material?.id} onChange={setMaterial} />;
```

## mui-configurator

### `IConfiguratorStepperProps`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `mui-configurator`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                               |
| Statut         | stable                                                                    |
| Depuis         | 0.1.0                                                                     |
| Source         | `src/mui-configurator/configurator-stepper/configurator-stepper.tsx`      |
| Tests          | `src/mui-configurator/configurator-stepper/configurator-stepper.test.tsx` |

**Signature**

```ts
interface IConfiguratorStepperProps {
  readonly configurator: IUseConfiguratorResult;
  readonly children?: ReactNode | ((step: IStepStatus) => ReactNode);
  readonly orientation?: "horizontal" | "vertical";
  readonly sx?: SxProps<Theme>;
}
```

**Description** : props de `ConfiguratorStepper`.

**Membres**

- `configurator` : état et navigation du configurateur (`useConfigurator`).
- `children` : contenu de l'étape active, ou fonction qui le rend à partir de son statut.
- `orientation` : disposition des étapes (`horizontal` par défaut ; `vertical` pour une colonne étroite).
- `sx` : styles MUI ajoutés au cadre du configurateur.

**Erreurs** : aucune.

**Exemple**

```tsx
const props: IConfiguratorStepperProps = { configurator, children: <PlateForm /> };
```

### `ConfiguratorStepper`

| Champ          | Valeur                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Catégorie      | `mui-configurator`                                                        |
| Point d'entrée | `@etiennea20/adr-shape/mui`                                               |
| Statut         | stable                                                                    |
| Depuis         | 0.1.0                                                                     |
| Source         | `src/mui-configurator/configurator-stepper/configurator-stepper.tsx`      |
| Tests          | `src/mui-configurator/configurator-stepper/configurator-stepper.test.tsx` |

**Signature**

```ts
function ConfiguratorStepper(props: IConfiguratorStepperProps): ReactElement;
```

**Description** : configurateur par étapes (D-034) : suite d'étapes avec leur statut (à faire, modifiée, validée, à corriger), contenu de l'étape active, problèmes qui bloquent le passage, boutons Précédent / Suivant / Terminer, et message de reprise d'un brouillon. Une étape n'est cliquable que si elle est atteignable ; le focus passe au titre de l'étape à chaque changement, et la position (« Étape 2 sur 3 ») est annoncée. L'état vient de `useConfigurator` (`/react`), sous le même `ShapeEditorProvider` que l'éditeur.

**Paramètres**

- `props` : voir `IConfiguratorStepperProps`.

**Retour** : le configurateur.

**Erreurs** : aucune.

**Exemple**

```tsx
const configurator = useConfigurator(STEPS, { onComplete: order });
return (
  <ConfiguratorStepper configurator={configurator}>
    {(step) => <StepForm stepId={step.step.id} />}
  </ConfiguratorStepper>
);
```
