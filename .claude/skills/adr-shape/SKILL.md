---
name: adr-shape
description: "À utiliser pour développer ou utiliser @etiennea20/adr-shape : conception d'objets à partir de profils 2D dans une application web : tracés de Bézier précis en millimètres, contours avec trous, mesures et cotes, validation géométrique, édition pure, aimantation, pièces et assemblage, document sérialisable et historique de commandes, import / export SVG, DXF et gabarit imprimable, matériaux. Sous-chemins : /schema (zod, migrations), /mesh (épaisseur, profils de bord, loft, STL / GLB), /texture et /texture-node (sharp), /three, /react (hooks headless de l'éditeur et du configurateur), /react-konva (ShapeCanvas), /react-three (ShapeViewer), /mui (ShapeEditor, ConfiguratorStepper). Donne des recettes (éditeur, pièce paramétrique, assemblage, 3D, matériaux, configurateur, fabrication, Next.js) et l'inventaire des éléments publics, leur signature, leurs erreurs et un exemple d'utilisation."
metadata:
  generated-by: adr-package/install-skills
  source: packages/adr-shape/SKILLS.md
---

<!-- Généré par `pnpm run install:skills` à partir de packages/adr-shape/SKILLS.md, ne pas modifier à la main. -->

# @etiennea20/adr-shape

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

## Catégories

- [errors](reference.md#errors) : erreurs levées par la bibliothèque et leurs codes stables (`EShapeErrorCode`, `ShapeError`)
- [units](reference.md#units) : unités de longueur, conversions, angles et tolérances (`degreesToRadians`, `radiansToDegrees`, `IUnitOptions`, `convertLength`, `toMillimeters`, `fromMillimeters`, `ELengthUnit`, `DEFAULT_DPI`, `nearlyEqual`, `EPSILON`, `MAX_COORDINATE`, `DEFAULT_PRECISION`, `DEFAULT_FLATTEN_TOLERANCE`, `DEFAULT_MIN_SEGMENT_LENGTH`, `DEFAULT_ARC_TOLERANCE`, `DEFAULT_FIT_TOLERANCE`, `DEFAULT_SYMMETRY_TOLERANCE`, `DEFAULT_MIN_THICKNESS`)
- [vector](reference.md#vector) : vecteurs et points 2D et leurs opérations (`vec2Add`, `vec2Sub`, `vec2Scale`, `vec2Lerp`, `vec2Length`, `vec2Distance`, `vec2Normalize`, `vec2Angle`, `vec2Dot`, `vec2Cross`, `vec2Perp`, `vec2Rotate`, `IVec2`, `vec2`, `vec2Equals`)
- [transform](reference.md#transform) : matrices affines 2D (translation, rotation, échelle, symétrie) (`applyToPoint`, `applyToVector`, `ILineSegment`, `IMatrix2D`, `IDENTITY_MATRIX`, `ILine`, `translationMatrix`, `rotationMatrix`, `scalingMatrix`, `mirrorMatrix`, `multiplyMatrices`, `invertMatrix`, `isMirroring`)
- [bezier](reference.md#bezier) : segment de Bézier cubique isolé : évaluation, découpe, aplatissement (`ICurveSample`, `bezierPoint`, `bezierDerivative`, `bezierSample`, `ICubicBezier`, `IFlattenOptions`, `IFlattenedBezier`, `flattenBezier`, `isBezierLinear`, `splitBezier`, `bezierSlice`)
- [path](reference.md#path) : ancres, tracés, contours avec trous, positions, points nommés, plages de bord (`anchorIndex`, `EAnchorKind`, `IArcOrigin`, `IAnchor`, `arcOriginDeviation`, `findPathOfAnchor`, `IFlattenedPath`, `flattenPath`, `IPathLocation`, `INamedPoint`, `IEdgeRange`, `IPath`, `IContour`, `segmentCount`, `pathSegments`, `pathSegment`, `IResolvedLocation`, `resolveLocation`, `samplePath`)
- [create](reference.md#create) : création de tracés : ancres, polylignes, arcs, cercles, rectangles, polygones réguliers (`ICreateAnchorOptions`, `createAnchor`, `ICreateArcPathOptions`, `createArcPath`, `createCirclePath`, `createPath`, `createContour`, `ICreatePolylinePathOptions`, `createPolylinePath`, `ICreateRectanglePathOptions`, `createRectanglePath`, `IIdOptions`, `createRegularPolygonPath`, `ICreateRegularPolygonPathOptions`)
- [measure](reference.md#measure) : longueurs, boîtes englobantes, aires, centroïde, orientation, distances, angles (`bezierBounds`, `pathBounds`, `bezierLength`, `IBounds`, `IExtent`, `IClosestPoint`, `closestPoint`, `contourCentroid`, `cornerAngle`, `curvatureAt`, `lengthBetween`, `edgeRangeLength`, `measureExtent`, `EOrientation`, `pathLength`, `pathOrientation`, `IPrecisionOptions`, `signedArea`, `contourArea`)
- [validate](reference.md#validate) : validation géométrique d'un contour, problèmes localisés (`EIssueSeverity`, `validateContour`, `EValidationIssueCode`, `IValidationIssue`, `IValidateContourOptions`)
- [edit](reference.md#edit) : opérations d'édition pures sur les tracés et les contours (`EAxis`, `IEditResult`, `EHandleSide`, `insertAnchor`, `mirrorComplete`, `moveAnchor`, `removeAnchor`, `reversePath`, `normalizeOrientation`, `IScaleToSizeOptions`, `scaleToSize`, `setAnchorKind`, `setHandle`, `smoothAnchors`, `transformPath`, `transformContour`, `chamferCorner`, `filletCorner`)
- [boolean](reference.md#boolean) : opérations booléennes exactes sur les contours : réunir, soustraire, partie commune (`EBooleanOperation`, `combineContours`)
- [offset](reference.md#offset) : décalage d'un contour vers l'extérieur ou l'intérieur (`offsetContour`, `EOffsetJoin`, `IOffsetOptions`)
- [fit](reference.md#fit) : simplification et ajustement d'une polyligne en courbes de Bézier (`IFitOptions`, `fitPolyline`, `simplifyPolyline`)
- [document](reference.md#document) : pièces, placements libres ou ancrés, document, assemblage résolu, validation (`IAnchorRef`, `anchorRefKey`, `ICreateDocumentOptions`, `createDocument`, `ICreatePartOptions`, `createPart`, `EDimensionKind`, `EDimensionDrive`, `PointRef`, `IDimensionBase`, `IDistanceDimension`, `IEdgeLengthDimension`, `IExtentDimension`, `IRadiusDimension`, `Dimension`, `dimensionPartIds`, `documentBounds`, `IDocumentIssue`, `IValidateDocumentOptions`, `findPart`, `freePlacement`, `IGridSettings`, `DEFAULT_GRID`, `namedPointPosition`, `partWorldContour`, `partZoneMaterial`, `IPart`, `EPlacementKind`, `IFreePlacement`, `IAnchoredPlacement`, `Placement`, `IReferenceImage`, `resolvePlacements`, `SCHEMA_VERSION`, `IShapeDocument`, `validateDocument`, `validatePartVolume`)
- [serialize](reference.md#serialize) : sérialisation JSON déterministe des documents (`serializeDocument`, `ISerializeOptions`, `stableStringify`)
- [command](reference.md#command) : commandes sérialisables d'édition du document, application et inverses (`applyCommand`, `applyCommands`, `ICommandResult`, `EShapeCommandType`, `ISetDisplayUnitCommand`, `ISetGridCommand`, `ISetDocumentMetadataCommand`, `IAddPartCommand`, `IRemovePartCommand`, `IMovePartInOrderCommand`, `IRenamePartCommand`, `ISetPartMetadataCommand`, `ISetPlacementCommand`, `ISetContourCommand`, `IMoveAnchorCommand`, `ISetHandleCommand`, `ISetAnchorKindCommand`, `IInsertAnchorCommand`, `IRemoveAnchorCommand`, `ISetNamedPointCommand`, `IRemoveNamedPointCommand`, `ISetEdgeRangeCommand`, `IRemoveEdgeRangeCommand`, `IBatchCommand`, `ISetPartLockedCommand`, `ISetPartVolumeCommand`, `ISetAnchorLockedCommand`, `ISetDimensionCommand`, `IRemoveDimensionCommand`, `ISetReferenceCommand`, `IRemoveReferenceCommand`, `IRestorePartCommand`, `ISetMaterialCommand`, `IRemoveMaterialCommand`, `ISetPartAppearanceCommand`, `ShapeCommand`, `IFilletCornerCommand`, `IChamferCornerCommand`)
- [history](reference.md#history) : historique annuler / refaire avec regroupement des gestes (`closeGroup`, `createEditorState`, `DEFAULT_HISTORY_LIMIT`, `IHistoryOptions`, `createHistory`, `IEditorState`, `IExecuteOptions`, `execute`, `IHistoryEntry`, `IHistory`, `canUndo`, `canRedo`, `redo`, `undo`)
- [selection](reference.md#selection) : sélection : éléments, atteinte au pointeur, rectangle, déplacer, supprimer, dupliquer, aligner, répartir, transformer, combiner, répéter un trou, copier et coller (`deleteSelectionCommand`, `IDuplicateSelectionOptions`, `duplicateSelectionCommand`, `EMPTY_SELECTION`, `IHit`, `IHitTestOptions`, `hitTest`, `isSelected`, `moveSelectionCommand`, `pruneSelection`, `selectInRect`, `selectionKey`, `ESelectionKind`, `SelectionItem`, `Selection`, `toggleSelection`, `alignSelectionCommand`, `EAlignment`, `combineSelectionCommand`, `distributeSelectionCommand`, `EDistribution`, `repeatHoleCommand`, `EHoleRepeatKind`, `HoleRepeat`, `copySelection`, `pasteCommand`, `IShapeClipboard`, `IPasteOptions`, `transformSelectionCommand`, `ISelectionTransform`)
- [snap](reference.md#snap) : aimantation sans rendu : ancres, points nommés, milieux, alignements, angles, grille (`ISnapIndex`, `ICreateSnapIndexOptions`, `createSnapIndex`, `ESnapKind`, `DEFAULT_SNAP_KINDS`, `ISnapOptions`, `snapPoint`, `ISnapGuide`, `ISnapResult`, `ISnapTarget`)
- [dimension](reference.md#dimension) : cotes : mesure, géométrie à dessiner, cotes pilotantes (`dimensionCommand`, `IDimensionArrow`, `IDimensionGeometry`, `dimensionGeometry`, `IDimensionTextOptions`, `dimensionText`, `findDimension`, `measureDimension`)
- [reference](reference.md#reference) : calques d'images de référence : création, placement, calibration (`calibrateReference`, `ICreateReferenceImageOptions`, `createReferenceImage`, `referenceMatrix`)
- [symmetry](reference.md#symmetry) : édition symétrique : ancre partenaire, commandes reportées sur la partenaire (`mirrorPartner`, `symmetricCommand`, `ISymmetryAxis`)
- [configurator](reference.md#configurator) : configurateur par étapes : statut des étapes, navigation, brouillon (`IConfiguratorDraft`, `serializeDraft`, `parseDraft`, `goToStep`, `nextStep`, `previousStep`, `isConfiguratorComplete`, `IConfiguratorState`, `createConfiguratorState`, `configuratorStatus`, `IConfiguratorIssue`, `IConfiguratorStep`, `EStepStatus`, `IStepStatus`)
- [io-svg](reference.md#io-svg) : import et export SVG à l'échelle 1:1 (`exportSvg`, `importSvg`, `ISvgExportOptions`, `ISvgImportOptions`, `ISvgImportResult`, `ESvgImportWarningCode`, `ISvgImportWarning`)
- [io-dxf](reference.md#io-dxf) : import et export DXF (R12 par défaut, R2000 en option), avertissements d'import (`IDxfExportOptions`, `IDxfImportOptions`, `IDxfImportResult`, `EDxfImportWarningCode`, `IDxfImportWarning`, `EDxfVersion`, `exportDxf`, `importDxf`)
- [io-print](reference.md#io-print) : gabarit imprimable à l'échelle 1:1 : papier, mise en page multipage, calibration, pages SVG et page HTML (`exportPrintTemplate`, `layoutPrintTemplate`, `IPaperDimensions`, `EPaperOrientation`, `EPaperSize`, `IPrintLayout`, `IPrintPage`, `IPrintTemplateOptions`, `IPrintTemplateTexts`, `IPrintTemplate`)
- [volume](reference.md#volume) : volume d'une pièce : plaque d'épaisseur avec profils de bord, loft de sections le long d'un axe (`createExtrusion`, `createLoft`, `EEdgeFace`, `EEdgeProfileKind`, `IMicroBevel`, `IFlatProfile`, `IBevelProfile`, `IConcaveProfile`, `IConvexProfile`, `IRoundedProfile`, `ICustomProfile`, `EdgeProfile`, `IEdgeTreatment`, `IExtrusionVolume`, `ILoftSection`, `ILoftVolume`, `PartVolume`, `ESectionInterpolation`, `EVolumeKind`)
- [material](reference.md#material) : matériaux indépendants du moteur de rendu, finitions, zones de surface, motifs, apparence d'une pièce, catalogue, paramètres résolus (`ICreateMaterialOptions`, `createMaterial`, `ICreateSurfacePatternOptions`, `createSurfacePattern`, `IMaterialSummary`, `IMaterialQuery`, `IMaterialPage`, `IMaterialCatalog`, `EMaterialFinish`, `IMaterialMaps`, `IMaterialTint`, `IMaterial`, `ICreateMemoryCatalogOptions`, `createMemoryCatalog`, `IPartAppearance`, `IResolvedMaterial`, `resolveMaterial`, `ISurfacePattern`, `ESurfaceZone`, `PatternZone`)
- [schema](reference.md#schema) : schémas zod du document et des commandes, validation et migrations (sous-chemin `/schema`) (`shapeCommandSchema`, `dimensionSchema`, `shapeDocumentSchema`, `vec2Schema`, `anchorSchema`, `pathSchema`, `contourSchema`, `historySchema`, `materialSchema`, `partAppearanceSchema`, `IMigration`, `migrateDocument`, `ParseShapeDocumentResult`, `parseShapeDocument`, `safeParseShapeDocument`, `partSchema`, `referenceImageSchema`, `edgeProfileSchema`, `partVolumeSchema`)
- [mesh-build](reference.md#mesh-build) : maillage des pièces et du document, profils de bord, coupe et hauteurs de surface (sous-chemin `/mesh`) (`edgeProfileDepth`, `edgeProfileCurve`, `meshDocument`, `IMeshOptions`, `meshPart`, `IPartSection`, `sectionPart`, `surfaceHeightsAt`)
- [mesh-data](reference.md#mesh-data) : données de maillage indexé, groupes de faces, fusion, transformation et analyse (sous-chemin `/mesh`) (`IBox3`, `IMeshReport`, `analyzeMesh`, `mergeDocumentMesh`, `IVec3`, `IMeshGroup`, `IMeshData`, `IPartMesh`, `IDocumentMesh`, `transformMesh`)
- [mesh-export](reference.md#mesh-export) : exports de fabrication et d'aperçu : STL binaire ou ASCII, GLB (sous-chemin `/mesh`) (`IExportGlbOptions`, `exportGlb`, `IExportStlOptions`, `exportStl`, `EStlFormat`)
- [mesh-worker](reference.md#mesh-worker) : maillage dans un Web Worker : exposition côté worker et client à promesses (sous-chemin `/mesh`) (`exposeMeshWorker`, `IMeshWorkerClient`, `createMeshWorkerClient`, `IMeshWorkerPort`)
- [texture](reference.md#texture) : algorithmes purs sur tampons de pixels RGBA : recadrage, redimensionnement, raccord, éclairage, couleur, normales, rugosité, variantes (sous-chemin `/texture`) (`IColorAdjustment`, `adjustColor`, `createPixelBuffer`, `createThumbnail`, `IImageVariant`, `createVariants`, `cropPixels`, `IEqualizeLightingOptions`, `equalizeLighting`, `IMakeSeamlessOptions`, `makeSeamless`, `INormalMapOptions`, `normalMapFromImage`, `IPixelBuffer`, `IPixelRect`, `resizePixels`, `IRoughnessMapOptions`, `roughnessMapFromImage`)
- [texture-node](reference.md#texture-node) : lecture et écriture de fichiers image PNG / WebP avec `sharp`, variantes sur disque (sous-chemin `/texture-node`, Node uniquement) (`EImageFormat`, `IReadImageOptions`, `readImage`, `IWriteImageFileOptions`, `writeImageFile`, `IWriteImageVariantsOptions`, `IWrittenImageVariant`, `writeImageVariants`, `IWriteImageOptions`, `writeImage`)
- [three](reference.md#three) : conversion vers three.js : géométries, placements, matériaux d'aperçu et du document, cache de textures, libération (sous-chemin `/three`) (`disposeObject`, `IDocumentMaterials`, `ICreateDocumentMaterialsOptions`, `createDocumentMaterials`, `ICreateDocumentObjectOptions`, `createDocumentObject`, `placementMatrix`, `IPreviewColors`, `createPreviewMaterials`, `ITextureCache`, `ITextureLoader`, `createTextureCache`, `toBufferGeometry`, `toThreeMaterial`)
- [react](reference.md#react) : éditeur headless (sous-chemin `/react`) : store, fournisseur, hooks, vue, outils, raccourcis, contrôleur pointeur, locales (`IDraftStorage`, `createLocalStorageDraft`, `IEditorLocale`, `EDITOR_LOCALE_FR`, `EDITOR_LOCALE_EN`, `EEditorPreviewKind`, `IEditorPreview`, `ICalibrationRequest`, `EEditorTool`, `fitViewport`, `IPointerControllerOptions`, `IPointerController`, `createPointerController`, `IPointerInput`, `IShapeEditorProviderProps`, `ShapeEditorProvider`, `IShapeEditorState`, `IShapeEditorStore`, `ICreateShapeEditorStoreOptions`, `createShapeEditorStore`, `EShortcutAction`, `IShortcutBindings`, `DEFAULT_SHORTCUTS`, `ISnapSettings`, `DEFAULT_SNAP_SETTINGS`, `IConfiguratorDraftOptions`, `IUseConfiguratorOptions`, `IUseConfiguratorResult`, `useConfigurator`, `IUseDimensionsResult`, `useDimensions`, `IUseHistoryResult`, `useHistory`, `IUseMaterialCatalogOptions`, `IUseMaterialCatalogResult`, `useMaterialCatalog`, `IUsePointerControllerOptions`, `IUsePointerControllerResult`, `usePointerController`, `IUseReferenceImagesResult`, `useReferenceImages`, `IUseSelectionResult`, `useSelection`, `IUseShapeDocumentResult`, `useShapeDocument`, `useShapeEditorStore`, `useShapeEditor`, `useShortcuts`, `IUseSnappingResult`, `useSnapping`, `IUseSymmetryResult`, `useSymmetry`, `IUseToolResult`, `useTool`, `IUseViewportResult`, `useViewport`, `worldToScreen`, `screenToWorld`, `IViewport`, `IZoomLimits`, `zoomViewportAt`, `IDrawSettings`, `DEFAULT_DRAW_SETTINGS`, `IRulerGuide`)
- [react-konva](reference.md#react-konva) : canevas d'édition 2D (sous-chemin `/react-konva`) : `ShapeCanvas`, thèmes du canevas, rendus substituables (`IPartFill`, `IPartRenderProps`, `IAnchorRenderProps`, `IHandleRenderProps`, `IDimensionRenderProps`, `IGuideRenderProps`, `IIssueRenderProps`, `ICanvasRenderers`, `ICanvasTheme`, `DEFAULT_CANVAS_THEME`, `DARK_CANVAS_THEME`, `ISectionViewProps`, `SectionView`, `IShapeCanvasProps`, `ShapeCanvas`)
- [react-three](reference.md#react-three) : visionneuse 3D (sous-chemin `/react-three`) : `ShapeViewer`, maillage en arrière-plan, vues prédéfinies (`IShapeViewerHandle`, `IShapeViewerProps`, `ShapeViewer`, `IUseDocumentMeshOptions`, `IUseDocumentMeshResult`, `useDocumentMesh`, `EViewPreset`, `IShapeViewerCaptureOptions`, `EViewProjection`, `IViewOrientation`)
- [mui-theme](reference.md#mui-theme) : locale de l'interface MUI (FR / EN, surcharge) et thème du canevas dérivé du thème MUI (sous-chemin `/mui`) (`ICanvasPalette`, `canvasThemeFromPalette`, `ShapeUiLocaleOverrides`, `mergeShapeUiLocale`, `SHAPE_UI_LOCALE_EN`, `SHAPE_UI_LOCALE_FR`, `IShapeUiLocaleProviderProps`, `ShapeUiLocaleProvider`, `useShapeUiLocale`, `IShapeUiLocale`, `useMuiCanvasTheme`, `EEditorWorkspace`, `IShapePanelProps`)
- [mui-editor](reference.md#mui-editor) : éditeur MUI prêt à l'emploi (sous-chemin `/mui`) : `ShapeEditor`, `ShapeToolbar`, aide des raccourcis, commandes de la visionneuse 3D (`ViewerControls`, cube de vue, barre) (`IShapeEditorProps`, `ShapeEditor`, `IShapeToolbarProps`, `ShapeToolbar`, `ShortcutHelp`, `IShortcutHelpProps`, `ViewerToolbar`, `IViewerToolbarProps`, `IShapeEditorSlots`, `IShapeEditorSlotProps`, `IViewerDisplayProps`, `useViewerControls`, `IUseViewerControlsOptions`, `IUseViewerControlsResult`, `IViewerControlsState`, `IControlledViewerProps`, `IViewerActions`, `IOrientationSource`, `ViewerControls`, `IViewerControlsProps`, `ViewCube`, `IViewCubeProps`)
- [mui-panels](reference.md#mui-panels) : panneaux MUI de l'éditeur (sous-chemin `/mui`) : inspecteurs, cotes, pièces, grille, calques, validation, menu d'export et ses formats (`AnchorInspector`, `IDefaultExportFormatsOptions`, `defaultExportFormats`, `DimensionPanel`, `IExportFormat`, `IExportedFile`, `IExportMenuProps`, `ExportMenu`, `GridPanel`, `PartList`, `IImageFile`, `IReferenceImagePanelProps`, `ReferenceImagePanel`, `SelectionInspector`, `IPngExportOptions`, `ValidationPanel`, `ArrangePanel`)
- [mui-volume](reference.md#mui-volume) : volume dans l'interface MUI (sous-chemin `/mui`) : `VolumePanel` et `EdgeProfileEditor` (`IEdgeProfileEditorProps`, `EdgeProfileEditor`, `VolumePanel`)
- [mui-material](reference.md#mui-material) : matériaux dans l'interface MUI (sous-chemin `/mui`) : `MaterialPicker` et `MaterialPanel` (`IMaterialPanelProps`, `MaterialPanel`, `IMaterialPickerProps`, `MaterialPicker`)
- [mui-configurator](reference.md#mui-configurator) : configurateur MUI (sous-chemin `/mui`) : `ConfiguratorStepper` (`IConfiguratorStepperProps`, `ConfiguratorStepper`)

## Retrouver un élément

- L'inventaire complet est dans [reference.md](reference.md) : une entrée
  `` ### `NomExporté` `` par élément public (signature, paramètres, retour, erreurs, exemple,
  point d'entrée, statut, version d'introduction, fichiers source et test).
- Importer uniquement depuis le « Point d'entrée » indiqué, jamais depuis un chemin interne.
- Les chemins « Source » et « Tests » sont relatifs au package (`packages/adr-shape/`
  dans le monorepo adr-package).
- Pour modifier le package : lire d'abord `packages/adr-shape/CLAUDE.md` et le
  `CLAUDE.md` racine du monorepo.
