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

**En développement**, pas encore publié sur npm. Phases 1 à 6 : le point d'entrée principal
exporte le cœur géométrique (erreurs, unités, vecteurs, matrices, Bézier, tracés, création,
mesures, validation, édition, décalage, ajustement), le document (pièces et leur volume,
placements libres ou ancrés, cotes, calques de référence, sérialisation déterministe), les
commandes avec leur inverse, l'historique annuler / refaire, la sélection, l'aimantation, les
cotes pilotantes, l'édition symétrique, le moteur du configurateur par étapes, l'import /
export SVG et DXF, le gabarit imprimable et les matériaux (matériau, motif de surface,
apparence d'une pièce, catalogue `IMaterialCatalog`) ; `/schema` exporte les schémas zod et les migrations ; `/mesh` le maillage
(plaque à profils de bord, loft, zones de motif), la coupe, les exports STL / GLB et le Web
Worker ; `/texture` les traitements de tampons de pixels (raccord, normales, rugosité,
variantes) ; `/texture-node` la lecture / écriture d'images avec `sharp` ; `/three` la
conversion vers three.js (géométrie, matériaux PBR du document, cache de textures) ; `/react` l'éditeur headless (store, hooks, raccourcis,
contrôleur pointeur des outils, configurateur, brouillon, locales) ; `/react-konva` le
canevas `ShapeCanvas` et la vue en coupe `SectionView` ; `/react-three` la visionneuse
`ShapeViewer` ; `/mui` l'éditeur prêt à l'emploi, ses panneaux (dont `VolumePanel`,
`EdgeProfileEditor`, `MaterialPanel`, `MaterialPicker` et le menu d'export SVG, JSON, DXF, PNG,
gabarit, STL et GLB) et le `ConfiguratorStepper`.

- Tracé (`IPath`) : ancres à poignées relatives, segments cubiques uniquement ; une position
  sur un tracé est `{ anchorId, t }` (identifiants stables). Un arc créé par `createArcPath`
  garde son origine (`IArcOrigin`), effacée dès qu'une ancre de l'arc change.
- Les erreurs sont des `ShapeError` au `code` stable (`EShapeErrorCode`), message en français.
- Document (`IShapeDocument`) immuable : toute modification passe par une commande
  sérialisable (`applyCommand` renvoie le document et l'inverse exact) ou par `execute` /
  `undo` / `redo` sur un `IEditorState`. Une donnée externe se lit avec
  `parseShapeDocument` (`/schema`), jamais avec un simple `JSON.parse`.
- Éditeur (`/react`) : `createShapeEditorStore` (store externe, lu par sélecteurs) sous
  `ShapeEditorProvider` ; les hooks (`useShapeDocument`, `useSelection`, `useViewport`…)
  lisent et modifient ; `usePointerController` traduit les Pointer Events (en coordonnées du
  document) en gestes de l'outil actif ; `useShortcuts` branche le clavier. Un geste ou un
  raccourci refusé est annoncé (`announcement`, région `aria-live`), jamais levé.
- Canevas (`/react-konva`) : `ShapeCanvas`, placé sous `ShapeEditorProvider`, dessine le
  document (grille, règles, pièces, cotes, problèmes, poignées) et branche pointeur, molette et
  clavier ; apparence par `ICanvasTheme` (`DEFAULT_CANVAS_THEME`, `DARK_CANVAS_THEME`), dessin
  de chaque élément substituable par `renderers`.
- Interface MUI (`/mui`) : `ShapeEditor` assemble barre d'outils, canevas (thème dérivé du
  thème MUI, clair ou sombre, `useMuiCanvasTheme`) et panneaux ; chaque panneau
  (`AnchorInspector`, `DimensionPanel`, `PartList`…) s'utilise seul sous `ShapeEditorProvider`.
  Textes par `IShapeUiLocale` (`SHAPE_UI_LOCALE_FR` par défaut, `SHAPE_UI_LOCALE_EN`,
  `mergeShapeUiLocale`). Un champ valide à la sortie ou sur Entrée, en une commande annulable.
- Volume (`PartVolume`, champ `volume` d'une pièce) : plaque (`createExtrusion` : épaisseur,
  décalage, profils de bord `EdgeProfile` appliqués à des plages de bord nommées) ou loft
  (`createLoft` : sections le long d'un axe, largeur ajustée au contour). `meshPart` et
  `meshDocument` (`/mesh`) le maillent (fermé, orienté, groupes de faces) ; `exportStl`,
  `exportGlb` l'exportent ; `createMeshWorkerClient` / `exposeMeshWorker` déportent le
  maillage dans un Web Worker ; `ShapeViewer` (`/react-three`) l'affiche (scène en mètres).
- Matériaux : `IShapeDocument.materials` et `IPart.appearance` (matériau par zone, motifs de
  surface) ; `resolveMaterial` donne les paramètres PBR, `createDocumentMaterials` (`/three`)
  les matériaux three.js, `ShapeViewer` les affiche (`materials="document"`), `ShapeCanvas`
  remplit les pièces (`show.materials`). Un catalogue (`createMemoryCatalog` ou une
  implémentation serveur de `IMaterialCatalog`) alimente `useMaterialCatalog` et
  `MaterialPicker`.
- Configurateur : étapes déclaratives (`IConfiguratorStep` : `validate`, `isVisible`,
  `select`) ; moteur pur dans le cœur, `useConfigurator` (`/react`) pour l'état React et le
  brouillon (`IDraftStorage`), `ConfiguratorStepper` (`/mui`) pour l'affichage.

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

- [errors](reference.md#errors) : erreurs levées par la bibliothèque et leurs codes stables (`EShapeErrorCode`, `ShapeError`)
- [units](reference.md#units) : unités de longueur, conversions, angles et tolérances (`degreesToRadians`, `radiansToDegrees`, `IUnitOptions`, `convertLength`, `toMillimeters`, `fromMillimeters`, `ELengthUnit`, `DEFAULT_DPI`, `nearlyEqual`, `EPSILON`, `DEFAULT_PRECISION`, `DEFAULT_FLATTEN_TOLERANCE`, `DEFAULT_MIN_SEGMENT_LENGTH`, `DEFAULT_ARC_TOLERANCE`, `DEFAULT_FIT_TOLERANCE`, `DEFAULT_SYMMETRY_TOLERANCE`, `DEFAULT_MIN_THICKNESS`)
- [vector](reference.md#vector) : vecteurs et points 2D et leurs opérations (`vec2Add`, `vec2Sub`, `vec2Scale`, `vec2Lerp`, `vec2Length`, `vec2Distance`, `vec2Normalize`, `vec2Angle`, `vec2Dot`, `vec2Cross`, `vec2Perp`, `vec2Rotate`, `IVec2`, `vec2`, `vec2Equals`)
- [transform](reference.md#transform) : matrices affines 2D (translation, rotation, échelle, symétrie) (`applyToPoint`, `applyToVector`, `ILineSegment`, `IMatrix2D`, `IDENTITY_MATRIX`, `ILine`, `translationMatrix`, `rotationMatrix`, `scalingMatrix`, `mirrorMatrix`, `multiplyMatrices`, `invertMatrix`, `isMirroring`)
- [bezier](reference.md#bezier) : segment de Bézier cubique isolé : évaluation, découpe, aplatissement (`ICurveSample`, `bezierPoint`, `bezierDerivative`, `bezierSample`, `ICubicBezier`, `IFlattenOptions`, `IFlattenedBezier`, `flattenBezier`, `isBezierLinear`, `splitBezier`, `bezierSlice`)
- [path](reference.md#path) : ancres, tracés, contours avec trous, positions, points nommés, plages de bord (`anchorIndex`, `EAnchorKind`, `IArcOrigin`, `IAnchor`, `arcOriginDeviation`, `findPathOfAnchor`, `IFlattenedPath`, `flattenPath`, `IPathLocation`, `INamedPoint`, `IEdgeRange`, `IPath`, `IContour`, `segmentCount`, `pathSegments`, `pathSegment`, `IResolvedLocation`, `resolveLocation`, `samplePath`)
- [create](reference.md#create) : création de tracés : ancres, polylignes, arcs, cercles, rectangles (`ICreateAnchorOptions`, `createAnchor`, `ICreateArcPathOptions`, `createArcPath`, `createCirclePath`, `createPath`, `createContour`, `ICreatePolylinePathOptions`, `createPolylinePath`, `ICreateRectanglePathOptions`, `createRectanglePath`, `IIdOptions`)
- [measure](reference.md#measure) : longueurs, boîtes englobantes, aires, centroïde, orientation, distances, angles (`bezierBounds`, `pathBounds`, `bezierLength`, `IBounds`, `IExtent`, `IClosestPoint`, `closestPoint`, `contourCentroid`, `cornerAngle`, `curvatureAt`, `lengthBetween`, `edgeRangeLength`, `measureExtent`, `EOrientation`, `pathLength`, `pathOrientation`, `IPrecisionOptions`, `signedArea`, `contourArea`)
- [validate](reference.md#validate) : validation géométrique d'un contour, problèmes localisés (`EIssueSeverity`, `validateContour`, `EValidationIssueCode`, `IValidationIssue`, `IValidateContourOptions`)
- [edit](reference.md#edit) : opérations d'édition pures sur les tracés et les contours (`EAxis`, `IEditResult`, `EHandleSide`, `insertAnchor`, `mirrorComplete`, `moveAnchor`, `removeAnchor`, `reversePath`, `normalizeOrientation`, `IScaleToSizeOptions`, `scaleToSize`, `setAnchorKind`, `setHandle`, `smoothAnchors`, `transformPath`, `transformContour`)
- [offset](reference.md#offset) : décalage d'un contour vers l'extérieur ou l'intérieur (`offsetContour`, `EOffsetJoin`, `IOffsetOptions`)
- [fit](reference.md#fit) : simplification et ajustement d'une polyligne en courbes de Bézier (`IFitOptions`, `fitPolyline`, `simplifyPolyline`)
- [document](reference.md#document) : pièces, placements libres ou ancrés, document, assemblage résolu, validation (`IAnchorRef`, `anchorRefKey`, `ICreateDocumentOptions`, `createDocument`, `ICreatePartOptions`, `createPart`, `EDimensionKind`, `EDimensionDrive`, `PointRef`, `IDimensionBase`, `IDistanceDimension`, `IEdgeLengthDimension`, `IExtentDimension`, `IRadiusDimension`, `Dimension`, `dimensionPartIds`, `documentBounds`, `IDocumentIssue`, `IValidateDocumentOptions`, `findPart`, `freePlacement`, `IGridSettings`, `DEFAULT_GRID`, `namedPointPosition`, `partWorldContour`, `partZoneMaterial`, `IPart`, `EPlacementKind`, `IFreePlacement`, `IAnchoredPlacement`, `Placement`, `IReferenceImage`, `resolvePlacements`, `SCHEMA_VERSION`, `IShapeDocument`, `validateDocument`, `validatePartVolume`)
- [serialize](reference.md#serialize) : sérialisation JSON déterministe des documents (`serializeDocument`, `ISerializeOptions`, `stableStringify`)
- [command](reference.md#command) : commandes sérialisables d'édition du document, application et inverses (`applyCommand`, `applyCommands`, `ICommandResult`, `EShapeCommandType`, `ISetDisplayUnitCommand`, `ISetGridCommand`, `ISetDocumentMetadataCommand`, `IAddPartCommand`, `IRemovePartCommand`, `IMovePartInOrderCommand`, `IRenamePartCommand`, `ISetPartMetadataCommand`, `ISetPlacementCommand`, `ISetContourCommand`, `IMoveAnchorCommand`, `ISetHandleCommand`, `ISetAnchorKindCommand`, `IInsertAnchorCommand`, `IRemoveAnchorCommand`, `ISetNamedPointCommand`, `IRemoveNamedPointCommand`, `ISetEdgeRangeCommand`, `IRemoveEdgeRangeCommand`, `IBatchCommand`, `ISetPartLockedCommand`, `ISetPartVolumeCommand`, `ISetAnchorLockedCommand`, `ISetDimensionCommand`, `IRemoveDimensionCommand`, `ISetReferenceCommand`, `IRemoveReferenceCommand`, `IRestorePartCommand`, `ISetMaterialCommand`, `IRemoveMaterialCommand`, `ISetPartAppearanceCommand`, `ShapeCommand`)
- [history](reference.md#history) : historique annuler / refaire avec regroupement des gestes (`closeGroup`, `createEditorState`, `DEFAULT_HISTORY_LIMIT`, `IHistoryOptions`, `createHistory`, `IEditorState`, `IExecuteOptions`, `execute`, `IHistoryEntry`, `IHistory`, `canUndo`, `canRedo`, `redo`, `undo`)
- [selection](reference.md#selection) : sélection : éléments, atteinte au pointeur, rectangle, déplacer, supprimer, dupliquer (`deleteSelectionCommand`, `IDuplicateSelectionOptions`, `duplicateSelectionCommand`, `EMPTY_SELECTION`, `IHit`, `IHitTestOptions`, `hitTest`, `isSelected`, `moveSelectionCommand`, `pruneSelection`, `selectInRect`, `selectionKey`, `ESelectionKind`, `SelectionItem`, `Selection`, `toggleSelection`)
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
- [react](reference.md#react) : éditeur headless (sous-chemin `/react`) : store, fournisseur, hooks, vue, outils, raccourcis, contrôleur pointeur, locales (`IDraftStorage`, `createLocalStorageDraft`, `IEditorLocale`, `EDITOR_LOCALE_FR`, `EDITOR_LOCALE_EN`, `EEditorPreviewKind`, `IEditorPreview`, `ICalibrationRequest`, `EEditorTool`, `fitViewport`, `IPointerControllerOptions`, `IPointerController`, `createPointerController`, `IPointerInput`, `IShapeEditorProviderProps`, `ShapeEditorProvider`, `IShapeEditorState`, `IShapeEditorStore`, `ICreateShapeEditorStoreOptions`, `createShapeEditorStore`, `EShortcutAction`, `IShortcutBindings`, `DEFAULT_SHORTCUTS`, `ISnapSettings`, `DEFAULT_SNAP_SETTINGS`, `IConfiguratorDraftOptions`, `IUseConfiguratorOptions`, `IUseConfiguratorResult`, `useConfigurator`, `IUseDimensionsResult`, `useDimensions`, `IUseHistoryResult`, `useHistory`, `IUseMaterialCatalogOptions`, `IUseMaterialCatalogResult`, `useMaterialCatalog`, `IUsePointerControllerOptions`, `IUsePointerControllerResult`, `usePointerController`, `IUseReferenceImagesResult`, `useReferenceImages`, `IUseSelectionResult`, `useSelection`, `IUseShapeDocumentResult`, `useShapeDocument`, `useShapeEditorStore`, `useShapeEditor`, `useShortcuts`, `IUseSnappingResult`, `useSnapping`, `IUseSymmetryResult`, `useSymmetry`, `IUseToolResult`, `useTool`, `IUseViewportResult`, `useViewport`, `worldToScreen`, `screenToWorld`, `IViewport`, `IZoomLimits`, `zoomViewportAt`)
- [react-konva](reference.md#react-konva) : canevas d'édition 2D (sous-chemin `/react-konva`) : `ShapeCanvas`, thèmes du canevas, rendus substituables (`IPartFill`, `IPartRenderProps`, `IAnchorRenderProps`, `IHandleRenderProps`, `IDimensionRenderProps`, `IGuideRenderProps`, `IIssueRenderProps`, `ICanvasRenderers`, `ICanvasTheme`, `DEFAULT_CANVAS_THEME`, `DARK_CANVAS_THEME`, `ISectionViewProps`, `SectionView`, `IShapeCanvasProps`, `ShapeCanvas`)
- [react-three](reference.md#react-three) : visionneuse 3D (sous-chemin `/react-three`) : `ShapeViewer`, maillage en arrière-plan, vues prédéfinies (`IShapeViewerHandle`, `IShapeViewerProps`, `ShapeViewer`, `IUseDocumentMeshOptions`, `IUseDocumentMeshResult`, `useDocumentMesh`, `EViewPreset`, `IShapeViewerCaptureOptions`)
- [mui-theme](reference.md#mui-theme) : locale de l'interface MUI (FR / EN, surcharge) et thème du canevas dérivé du thème MUI (sous-chemin `/mui`) (`ICanvasPalette`, `canvasThemeFromPalette`, `ShapeUiLocaleOverrides`, `mergeShapeUiLocale`, `SHAPE_UI_LOCALE_EN`, `SHAPE_UI_LOCALE_FR`, `IShapeUiLocaleProviderProps`, `ShapeUiLocaleProvider`, `useShapeUiLocale`, `IShapeUiLocale`, `useMuiCanvasTheme`)
- [mui-editor](reference.md#mui-editor) : éditeur MUI prêt à l'emploi (sous-chemin `/mui`) : `ShapeEditor` et `ShapeToolbar` (`IShapeEditorProps`, `ShapeEditor`, `IShapeToolbarProps`, `ShapeToolbar`)
- [mui-panels](reference.md#mui-panels) : panneaux MUI de l'éditeur (sous-chemin `/mui`) : inspecteurs, cotes, pièces, grille, calques, validation, menu d'export et ses formats (`AnchorInspector`, `IDefaultExportFormatsOptions`, `defaultExportFormats`, `DimensionPanel`, `IExportFormat`, `IExportedFile`, `IExportMenuProps`, `ExportMenu`, `GridPanel`, `PartList`, `IImageFile`, `IReferenceImagePanelProps`, `ReferenceImagePanel`, `SelectionInspector`, `IPngExportOptions`, `ValidationPanel`)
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
