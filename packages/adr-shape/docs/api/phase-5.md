# Proposition d'API : phase 5 (volume et 3D)

Statut : **validée** le 2026-12-15 (réponses au § 10), **implémentée** ; les écarts constatés
en codant sont au § 11. Les TSDoc ci-dessous sont résumés ; le code a le TSDoc complet exigé
par le `CLAUDE.md` racine.

> Noms revus en phase 7 : certains éléments cités ici ont été renommés ou retirés
> ([`phase-7.md`](phase-7.md), § 3). `SKILLS.md` fait foi.

La phase donne un volume aux pièces : épaisseur, profils de bord, sections interpolées (loft).
Elle produit un maillage étanche (`/mesh`, pur, exécutable dans un Web Worker), l'exporte en
STL / GLB, le convertit pour three.js (`/three`) et l'affiche (`ShapeViewer`, `/react-three`).
Elle ajoute la vue en coupe 2D (`SectionView`, `/react-konva`) et le réglage des profils
(`EdgeProfileEditor` et `VolumePanel`, `/mui`). Hors périmètre, comme prévu par le plan :
description des matériaux (`IMaterial`, `MaterialPicker`) et textures (phase 6), démos de
référence complètes (phase 7 ; la phase 5 en livre des versions simplifiées pour ses captures).

## 0. Décisions proposées

| Réf.  | Décision                                                                                                                                                                                                                                                                                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D-038 | **Volume dans le document** : `IPart.volume` (optionnel), données pures dans une catégorie du cœur `src/volume/` (types, constructeurs, validation), commande `SET_PART_VOLUME`, schéma zod sans migration (D-020). Le calcul (champ d'épaisseur, maillage) reste dans `/mesh`.                                                |
| D-039 | **Épaisseur symétrique et profils par face** : la pièce s'étend de `-e/2` à `+e/2` autour de son plan (décalé par `offset`). Un traitement de bord retire de la matière sur une face ou les deux, selon la distance aux plages de bord ; plusieurs traitements : le plus profond l'emporte.                                    |
| D-040 | **Maillage par Delaunay contraint raffiné** : `earcut` triangule le contour aplati, des bascules de Lawson en font la triangulation de Delaunay contrainte, puis une bisection de l'arête la plus longue (Rivara) la raffine, plus finement près des bords travaillés. Sans traitement de bord, faces planes sans raffinement. |
| D-041 | **Loft ajusté au contour, sans booléen** : les sections (contours 2D rééchantillonnés) sont interpolées le long d'un axe ; à chaque station, la section est mise à l'échelle de la largeur du contour de la pièce perpendiculairement à l'axe. Pas d'intersection de solides (hors périmètre v1).                              |
| D-042 | **Repères et unités** : maillage en mm dans le repère local de la pièce (z = épaisseur), placement 2D porté à part (matrice) ; les exports appliquent les placements (STL en mm, GLB en mètres comme l'exige glTF) ; `ShapeViewer` met la scène à l'échelle du mètre (éclairage et ombres réalistes).                          |
| D-043 | **Web Worker par port abstrait** : `/mesh` fournit le côté worker (`exposeMeshWorker(port)`) et le côté page (`createMeshWorkerClient(port)`) sur une interface structurelle `IMeshWorkerPort` ; l'application crée le `Worker` (syntaxe propre à son outil de build). Sans worker, le calcul se fait sur le fil principal.    |
| D-044 | **Matériaux d'aperçu en phase 5** : `/three` colore les groupes du maillage (faces, flancs, zones profilées) avec des matériaux neutres substituables (`materialFor`) ; `IMaterial` et `createMaterial` arrivent en phase 6 sans casser cette API.                                                                             |
| D-045 | **Éclairage de studio sans réseau** : environnement procédural (`Lightformer` de drei), aucun fichier HDRI téléchargé par défaut (les préréglages de drei chargent depuis un CDN) ; un HDRI se fournit par URL.                                                                                                                |
| D-046 | **`/mesh` en catégories** comme `/mui` : `src/mesh/` (point d'entrée seul), `mesh-data`, `mesh-build`, `mesh-export`, `mesh-worker` ; toutes pures, dans `PURE` et `STRICT_COVERAGE`.                                                                                                                                          |

## 1. Catégories

| Dossier            | Sous-chemin    | Contenu                                                                         | Éléments |
| ------------------ | -------------- | ------------------------------------------------------------------------------- | -------- |
| `src/volume/`      | principal      | Volume d'une pièce : extrusion, loft, traitements et profils de bord            | ~16      |
| `src/mesh/`        | `/mesh`        | Point d'entrée seul (réexporte les quatre catégories suivantes)                 | 0        |
| `src/mesh-data/`   | `/mesh`        | `IMeshData`, groupes, maillage du document, analyse (étanchéité, volume)        | ~8       |
| `src/mesh-build/`  | `/mesh`        | Profil évalué, épaisseur en un point, maillage d'une pièce / du document, coupe | ~10      |
| `src/mesh-export/` | `/mesh`        | STL (binaire, ASCII), GLB                                                       | ~4       |
| `src/mesh-worker/` | `/mesh`        | Côté worker, côté page, protocole                                               | ~5       |
| `src/three/`       | `/three`       | `BufferGeometry`, matrice, objet du document, matériaux d'aperçu, libération    | ~6       |
| `src/react-three/` | `/react-three` | `ShapeViewer`, vues prédéfinies, capture PNG, `useDocumentMesh`                 | ~8       |
| `src/react-konva/` | `/react-konva` | Ajout : `SectionView`                                                           | +2       |
| `src/mui-volume/`  | `/mui`         | `EdgeProfileEditor`, `VolumePanel`                                              | ~4       |

Catégories privées : `src/mesh-triangulate/` (earcut, bascules de Lawson, raffinement) et
`src/mesh-field/` (distance aux plages de bord, accélérée par une grille de segments), dans
`PURE` et `STRICT_COVERAGE`.

Ajouts aux catégories existantes : `document` (`IPart.volume`, problèmes de volume dans
`validateDocument`), `command` (`SET_PART_VOLUME`), `schema` (volume), `validate` (codes),
`mui-theme` (section `volume` de la locale), `mui-editor` (`VolumePanel` dans les panneaux par
défaut).

## 2. Cœur : `volume`

```ts
/** Nature du volume d'une pièce. */
export const EVolumeKind = { EXTRUSION: "extrusion", LOFT: "loft" } as const;

/** Faces touchées par un traitement de bord. */
export const EEdgeFace = { BOTH: "both", TOP: "top", BOTTOM: "bottom" } as const;

/** Préréglages de profil de bord (spécification § 5). */
export const EEdgeProfileKind = {
  FLAT: "flat", // pente plate de largeur donnée jusqu'à l'épaisseur au bord
  BEVEL: "bevel", // chanfrein : largeur × hauteur
  CONCAVE: "concave", // creux de rayon donné
  CONVEX: "convex", // bombé
  ROUNDED: "rounded", // arrondi de rayon donné (quart de cercle)
  CUSTOM: "custom", // courbe fournie
} as const;

/** Micro-biseau au tranchant : largeur et angle (radians). */
export interface IMicroBevel {
  readonly width: number;
  readonly angle: number;
}

export interface IFlatProfile {
  readonly kind: typeof EEdgeProfileKind.FLAT;
  /** Distance au bord sur laquelle la matière est retirée (mm). */
  readonly width: number;
  /** Épaisseur restante au bord (mm). */
  readonly edgeThickness: number;
  readonly microBevel?: IMicroBevel;
}
export interface IBevelProfile {
  kind: BEVEL;
  width: number;
  /** Hauteur retirée au bord, par face. */ height: number;
}
export interface IConcaveProfile {
  kind: CONCAVE;
  width: number;
  edgeThickness: number;
  /** Rayon du creux (≥ la corde). */ radius: number;
  microBevel?: IMicroBevel;
}
export interface IConvexProfile {
  kind: CONVEX;
  width: number;
  edgeThickness: number;
  /** Bombé, de 0 (plat) à 1 (arc tangent à la face). */ bulge: number;
}
export interface IRoundedProfile {
  kind: ROUNDED;
  /** Rayon (mm), largeur et profondeur du quart de cercle. */ radius: number;
}
export interface ICustomProfile {
  kind: CUSTOM;
  width: number;
  /** Profondeur maximale retirée par face (mm). */
  depth: number;
  /**
   * Courbe ouverte normalisée : x = distance au bord / largeur (0 → 1), y = part de `depth`
   * retirée (1 au bord → 0 à la fin). Monotone en x.
   */
  curve: IPath;
}
export type EdgeProfile =
  | IFlatProfile
  | IBevelProfile
  | IConcaveProfile
  | IConvexProfile
  | IRoundedProfile
  | ICustomProfile;

/** Traitement d'une ou plusieurs plages de bord. */
export interface IEdgeTreatment {
  readonly id: string;
  /** Plages de bord nommées de la pièce ; absent : tout le pourtour, trous compris. */
  readonly edgeRanges?: readonly string[];
  readonly faces: EEdgeFace;
  readonly profile: EdgeProfile;
}

/** Plaque d'épaisseur constante, bords éventuellement travaillés. */
export interface IExtrusionVolume {
  readonly kind: typeof EVolumeKind.EXTRUSION;
  readonly thickness: number;
  /** Décalage du plan médian selon z (mm, 0 par défaut) : superposer des pièces. */
  readonly offset?: number;
  readonly edges: readonly IEdgeTreatment[];
}

/** Section transversale d'un loft, dans le plan perpendiculaire à l'axe. */
export interface ILoftSection {
  /** Position le long de l'axe, de 0 (début) à 1 (fin). */
  readonly position: number;
  /** Contour fermé : x en travers de l'axe (dans le plan de la pièce), y selon z. */
  readonly path: IPath;
}
export const ESectionInterpolation = { LINEAR: "linear", SMOOTH: "smooth" } as const;

/** Volume interpolé entre sections, ajusté au contour de la pièce (D-041). */
export interface ILoftVolume {
  readonly kind: typeof EVolumeKind.LOFT;
  /** Axe dans le repère de la pièce (mm). */
  readonly axis: ISegment2D; // { from: IVec2; to: IVec2 }
  readonly sections: readonly ILoftSection[]; // au moins deux, positions croissantes
  readonly interpolation: ESectionInterpolation;
  readonly offset?: number;
}
export type PartVolume = IExtrusionVolume | ILoftVolume;

export function createExtrusion(
  thickness: number,
  edges?: readonly IEdgeTreatment[],
): IExtrusionVolume;
export function createLoft(
  axis: ISegment2D,
  sections: readonly ILoftSection[],
  interpolation?: ESectionInterpolation,
): ILoftVolume;
/** Problèmes du volume d'une pièce (liste vide sans volume). */
export function validatePartVolume(part: IPart): readonly IValidationIssue[];
```

- `IPart.volume?: PartVolume`. Sans volume, `/mesh` utilise `IMeshOptions.defaultVolume`
  (extrusion de 3 mm par défaut) : un document de la phase 4 reste affichable en 3D.
- Constructeurs : `ShapeError` `INVALID_ARGUMENT` sur une épaisseur ≤ 0, moins de deux
  sections ou des positions non croissantes. `validatePartVolume` signale le reste, sans lever.
- Nouveaux codes de `EValidationIssueCode` : `UNKNOWN_EDGE_RANGE` (erreur),
  `INVALID_VOLUME` (erreur : largeur ≤ 0, rayon trop petit, courbe non monotone, section
  ouverte ou auto-sécante), `PROFILE_TOO_DEEP` (avertissement : épaisseur au bord sous
  `minThickness`, profondeur au-delà du plan médian ; le maillage la borne),
  `LOFT_OUTSIDE_CONTOUR` (erreur : axe hors du contour, ou contour coupé plusieurs fois par une
  perpendiculaire à l'axe).
- `validateDocument` ajoute ces problèmes, rattachés à la pièce.

Commande : `SET_PART_VOLUME { partId, volume?: PartVolume }` (absent : retire le volume),
inverse exacte ; libellé « Volume de la pièce ». `/schema` : `partVolumeSchema`.

## 3. `/mesh`

### 3.1 `mesh-data`

```ts
export const EMeshGroupKind = {
  TOP: "top",
  BOTTOM: "bottom",
  SIDE: "side",
  PROFILE: "profile",
} as const;
export interface IMeshGroup {
  readonly kind: EMeshGroupKind;
  readonly start: number; // premier indice dans `indices`
  readonly count: number; // nombre d'indices (multiple de 3)
  /** Traitement de bord de la zone (`PROFILE`). */
  readonly treatmentId?: string;
}
/** Maillage indexé : tableaux typés transférables (Web Worker). */
export interface IMeshData {
  readonly positions: Float32Array; // x, y, z en mm
  readonly normals: Float32Array; // unitaires, vers l'extérieur
  readonly uvs: Float32Array; // en mm (faces : x, y ; flancs : abscisse curviligne, z)
  readonly indices: Uint32Array; // triangles dans le sens trigonométrique vu de l'extérieur
  readonly groups: readonly IMeshGroup[]; // contigus, couvrent tous les indices
}
export interface IPartMesh {
  readonly partId: string;
  readonly mesh: IMeshData;
  readonly matrix: IMatrix2D;
}
export interface IDocumentMesh {
  readonly parts: readonly IPartMesh[];
  /** Pièces non maillées (contour ou volume invalide), avec leurs problèmes. */
  readonly issues: readonly IDocumentIssue[];
}
export interface IMeshReport {
  readonly watertight: boolean; // chaque arête soudée partagée par exactement deux triangles
  readonly boundaryEdges: number;
  readonly nonManifoldEdges: number;
  readonly volume: number; // mm³ (théorème de la divergence)
  readonly area: number; // mm²
  readonly bounds: IBox3; // { min: IVec3; max: IVec3 }
}
export function analyzeMesh(mesh: IMeshData, weldTolerance?: number): IMeshReport;
/** Applique un placement (et inverse les triangles d'un miroir). */
export function transformMesh(mesh: IMeshData, matrix: IMatrix2D): IMeshData;
/** Fusionne les pièces placées en un maillage (exports, analyse globale). */
export function mergeDocumentMesh(documentMesh: IDocumentMesh): IMeshData;
```

### 3.2 `mesh-build`

```ts
export interface IMeshOptions {
  readonly tolerance?: number; // aplatissement et suivi des faces (mm, défaut 0,1, D-047)
  readonly maxEdgeLength?: number; // arête max hors bords travaillés (défaut : 1/40 de la diagonale)
  readonly profileEdgeLength?: number; // plus courte arête qui suit un profil (défaut 1 mm, D-047)
  readonly minThickness?: number; // épaisseur plancher (défaut 0,05 mm)
  readonly creaseAngle?: number; // au-delà, normales séparées (défaut π/6)
  readonly loftStations?: number; // stations d'un loft (défaut 48)
  readonly sectionSamples?: number; // points par section rééchantillonnée (défaut 64)
  readonly defaultVolume?: PartVolume; // pièce sans volume (défaut : extrusion de 3 mm)
}
/** Profondeur retirée par face à `distance` du bord (mm) ; 0 au-delà de la largeur. */
export function edgeProfileDepth(
  profile: EdgeProfile,
  distance: number,
  thickness: number,
  faces: EEdgeFace,
): number;
/** Courbe d'un profil (points `distance`, `depth`), pour l'aperçu d'un éditeur. */
export function edgeProfileCurve(
  profile: EdgeProfile,
  thickness: number,
  faces: EEdgeFace,
  samples?: number,
): readonly IVec2[];
/** Cotes z des deux faces en un point du repère de la pièce. */
export function surfaceHeightsAt(
  part: IPart,
  point: IVec2,
  options?: IMeshOptions,
): { top: number; bottom: number };
export function meshPart(part: IPart, options?: IMeshOptions): IMeshData;
export function meshDocument(document: IShapeDocument, options?: IMeshOptions): IDocumentMesh;
/** Coupe d'une pièce par le plan vertical passant par `line` (repère de la pièce). */
export function sectionPart(part: IPart, line: ISegment2D, options?: IMeshOptions): IPartSection;
export interface IPartSection {
  /** Polygones fermés : x = abscisse le long de `line` depuis `from` (mm), y = z (mm). */
  readonly polygons: readonly (readonly IVec2[])[];
}
```

- `meshPart` lève `ShapeError` `INVALID_CONTOUR` (contour invalide) ou `INVALID_VOLUME`
  (nouveau code) ; `meshDocument` ne lève pas : il range ces pièces dans `issues`.
- Algorithme (D-040) : contour et trous aplatis, échantillonnés à `profileEdgeLength` le long
  des plages traitées ; `earcut` ; bascules de Lawson jusqu'à la triangulation de Delaunay
  contrainte ; raffinement par bisection de l'arête la plus longue (Rivara, 1984) tant qu'une
  arête dépasse la taille cible locale (fonction de la distance aux plages traitées) ; cotes z
  par le champ de distance (distance exacte aux polylignes des plages, grille de segments pour
  la recherche). Faces haute et basse, flancs reliant les sommets du pourtour (hauteur au bord
  ≥ `minThickness`, donc jamais nulle : maillage étanche).
- Loft (D-041) : sections rééchantillonnées à `sectionSamples` points par abscisse curviligne,
  départ au point le plus haut, sens trigonométrique ; interpolation linéaire ou Hermite à
  tangentes de Catmull-Rom entre sections (D-041) ; à chaque station, largeur du contour le long de la
  perpendiculaire à l'axe ; anneaux reliés, extrémités fermées par `earcut`.

### 3.3 `mesh-export`

```ts
export const EStlFormat = { BINARY: "binary", ASCII: "ascii" } as const;
export function exportStl(
  mesh: IMeshData | IDocumentMesh,
  options?: { format?: EStlFormat; name?: string },
): Uint8Array | string;
export function exportGlb(
  mesh: IDocumentMesh,
  options?: { name?: string; colors?: Partial<Record<EMeshGroupKind, string>> },
): Uint8Array;
```

- STL en mm ; GLB : un nœud par pièce (nom de la pièce), une primitive par groupe, matériaux
  `pbrMetallicRoughness` de base, positions converties en mètres. Écrits à la main (formats
  publics simples), relus dans les tests.

### 3.4 `mesh-worker`

```ts
/** Interface commune à `Worker`, `MessagePort` et au `self` d'un worker. */
export interface IMeshWorkerPort {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  addEventListener(type: "message", listener: (event: { data: unknown }) => void): void;
  removeEventListener(type: "message", listener: (event: { data: unknown }) => void): void;
}
/** Côté worker : `exposeMeshWorker(self)`. Renvoie la fonction qui arrête l'écoute. */
export function exposeMeshWorker(port: IMeshWorkerPort): () => void;
export interface IMeshWorkerClient {
  meshDocument(document: IShapeDocument, options?: IMeshOptions): Promise<IDocumentMesh>;
  dispose(): void;
}
/** Côté page : chaque requête porte un identifiant ; tampons transférés sans copie. */
export function createMeshWorkerClient(port: IMeshWorkerPort): IMeshWorkerClient;
```

## 4. `/three`

```ts
export function toBufferGeometry(mesh: IMeshData): BufferGeometry; // groupes reportés
export function placementMatrix(partMesh: IPartMesh, offset?: number): Matrix4;
export interface IPreviewColors {
  top: string;
  bottom: string;
  side: string;
  profile: string;
}
export function createPreviewMaterials(
  colors?: Partial<IPreviewColors>,
): Record<EMeshGroupKind, MeshStandardMaterial>;
export function createDocumentObject(
  mesh: IDocumentMesh,
  options?: { materialFor?: (group: IMeshGroup, partId: string) => Material },
): Group;
/** Libère géométries et matériaux (pas les textures partagées). */
export function disposeObject(object: Object3D): void;
```

## 5. `/react-three`

```ts
export const EViewPreset = {
  FRONT: "front",
  TOP: "top",
  SIDE: "side",
  THREE_QUARTER: "three-quarter",
} as const;
export interface IShapeViewerProps {
  readonly document: IShapeDocument;
  readonly meshOptions?: IMeshOptions;
  readonly worker?: IMeshWorkerClient; // sans worker : fil principal
  readonly debounceMs?: number; // regénération (défaut 150)
  readonly view?: EViewPreset; // contrôlée
  readonly defaultView?: EViewPreset; // défaut THREE_QUARTER
  readonly onViewChange?: (view: EViewPreset | undefined) => void; // undefined après une rotation libre
  readonly materialFor?: (group: IMeshGroup, partId: string) => Material;
  readonly environment?: { readonly files?: string; readonly intensity?: number };
  readonly background?: string;
  readonly shadows?: boolean; // ombre de contact (défaut true)
  readonly height?: number | string;
  readonly label?: string; // nom accessible du canevas (rôle img)
  readonly children?: ReactNode; // éléments R3F ajoutés à la scène
}
export interface IShapeViewerHandle {
  setView(view: EViewPreset): void;
  capture(options?: {
    width?: number;
    height?: number;
    background?: string;
    type?: string;
  }): Promise<Blob>;
}
export const ShapeViewer: ForwardRefExoticComponent<
  IShapeViewerProps & RefAttributes<IShapeViewerHandle>
>;
export function useDocumentMesh(
  document: IShapeDocument,
  options?: { meshOptions?: IMeshOptions; worker?: IMeshWorkerClient; debounceMs?: number },
): { mesh?: IDocumentMesh; pending: boolean; error?: Error };
```

- Contrôles orbitaux de drei, cadrage sur la boîte englobante, ombre de contact, éclairage de
  studio (D-045). Le canevas porte `role="img"` et `aria-label` ; les vues se choisissent par
  des boutons de l'application (exemple MUI dans la doc).
- Chargement différé : guide avec `React.lazy(() => import("…/react-three"))`.

## 6. `/react-konva` : `SectionView`

```ts
export interface ISectionViewProps {
  readonly part: IPart;
  readonly line: ISegment2D; // repère de la pièce
  readonly width: number; // px
  readonly height: number; // px
  readonly theme?: ICanvasTheme;
  readonly meshOptions?: IMeshOptions;
  readonly showThickness?: boolean; // cote de l'épaisseur max et au bord (défaut true)
  readonly label?: string; // nom accessible
}
export function SectionView(props: ISectionViewProps): ReactElement;
```

Coupe cadrée, échelle 1:1 conservée entre axes, remplissage `partFill`, contour `part`.

## 7. `/mui` : `mui-volume`

- `EdgeProfileEditor` (contrôlé) : `value: EdgeProfile`, `onChange`, `thickness`, `faces` ;
  choix du préréglage (liste), champs des paramètres (`NumberField`), aperçu de la demi-coupe
  en SVG (`edgeProfileCurve`, rôle img décrit). Utilisable hors éditeur.
- `VolumePanel` (relié au store) : volume de la pièce sélectionnée (aucun, extrusion, loft) ;
  épaisseur, décalage ; liste des traitements (plages, faces, `EdgeProfileEditor`), ajout et
  suppression ; un loft s'édite par son axe et ses sections en JSON simple dans cette phase (un
  éditeur de sections graphique serait une phase à part). Ajouté aux panneaux par défaut de
  `ShapeEditor`.
- Locale : section `volume` d'`IShapeUiLocale` (FR / EN).

## 8. Documentation, tests et budgets

- Guides : « Volume et profils de bord », « Web Worker », « Vue 3D » (chargement différé,
  Next.js). Pages de composants : `ShapeViewer`, `SectionView`, `EdgeProfileEditor` et
  `VolumePanel`. Démos simplifiées : lame à émouture plate et manche en loft, corps à cavités
  et bords arrondis, plaque à perçages chanfreinés.
- Propriétés (fast-check) : maillage étanche, normales unitaires et sortantes, volume signé
  positif, épaisseur conforme au profil en des points tirés au hasard, coupe cohérente avec
  `surfaceHeightsAt`, export STL / GLB relu à l'identique.
- Benchmark : `meshPart` d'une pièce de 200 ancres avec deux traitements < 250 ms (§ 11 de
  la spécification, D-047 ; proposé : 50 ms).
- e2e : rendu de `ShapeViewer` (pixels non uniformes, vues prédéfinies, capture PNG à la taille
  demandée), réglage d'un profil au clavier, axe sur les nouvelles démos, captures des trois
  démos (§ 10, question 3).
- Budgets : `/mesh` 30 kB (earcut compris), `/three` 10 kB, `/react-three` 15 kB, `/mui`
  relevé à 18 kB si `mui-volume` le demande ; cœur sous 30 kB.

## 9. Dépendances

Liste validée (D-006), installée dans cette phase :

| Paquet                  | Version | Rôle                                                         |
| ----------------------- | ------- | ------------------------------------------------------------ |
| `earcut`                | ^3.2    | `dependency` directe (types fournis)                         |
| `three`, `@types/three` | ^0.187  | peer optionnelle (`/three`, `/react-three`) + dev            |
| `@react-three/fiber`    | ^9.8    | peer optionnelle (`/react-three`) + dev ; exige React < 19.4 |
| `@react-three/drei`     | ^10.7   | peer optionnelle (`/react-three`) + dev                      |

Nouveau, à valider : `three`, `@react-three/fiber`, `@react-three/drei` en dépendances
d'`apps/docs` (démos live).

## 10. Questions

1. Dépendances : installer la liste du § 9, et les trois paquets 3D dans `apps/docs` ?
2. Matériaux : aperçu par groupe en phase 5, `IMaterial` / `createMaterial` en phase 6
   (D-044) ?
3. Captures de référence : (A) comparaison de pixels (`toHaveScreenshot`) sur Linux en CI
   seulement, captures générées en CI ; ou (B, recommandé) contrôles indépendants de la plateforme
   (silhouette : proportions et cadrage mesurés sur les pixels pour chaque vue) et captures
   jointes aux artefacts de la CI pour relecture humaine. Le rendu WebGL logiciel varie selon
   l'OS : en (A), les captures ne se vérifient pas sur ce poste Windows.
4. Loft ajusté au contour sans booléen (D-041) ?
5. Toujours une seule PR pour la phase ?

Réponses (2026-12-15) : 1. oui, liste du § 9 installée, paquets 3D ajoutés à `apps/docs` ; 2. oui ; 3. (B), contrôles de silhouette et captures en artefacts de la CI ; 4. oui ; 5. oui,
une seule PR.

## 11. Écarts de l'implémentation

Constatés en codant la phase ; à valider avec le reste dans la PR.

### Catégories et nombre d'exports

| Dossier            | Exports | Contenu                                                                               |
| ------------------ | ------- | ------------------------------------------------------------------------------------- |
| `src/volume/`      | 19      | types du volume et des profils, énumérations, `createExtrusion`, `createLoft`         |
| `src/mesh-build/`  | 8       | options, `meshPart`, `meshDocument`, profils, `sectionPart`, `surfaceHeightsAt`       |
| `src/mesh-data/`   | 11      | maillage indexé, groupes, `analyzeMesh`, fusion, transformation                       |
| `src/mesh-export/` | 3       | `exportStl`, `EStlFormat`, `exportGlb`                                                |
| `src/mesh-worker/` | 4       | `IMeshWorkerPort`, `exposeMeshWorker`, `createMeshWorkerClient`, `IMeshWorkerClient`  |
| `src/three/`       | 6       | géométrie, placement, matériaux d'aperçu, objet du document, libération               |
| `src/react-three/` | 8       | `ShapeViewer`, sa poignée et ses props, `useDocumentMesh` et ses types, `EViewPreset` |
| `src/mui-volume/`  | 3       | `VolumePanel`, `EdgeProfileEditor` et ses props                                       |

Le cœur gagne aussi `ILineSegment` (`transform`, segment orienté `{ from, to }`, à la place
de l'`ISegment2D` proposé), `DEFAULT_MIN_THICKNESS` (`units`), `validatePartVolume`
(`document`) et `ISetPartVolumeCommand`. Catégories privées de `/mesh` : `mesh-field` (champ
de distance au bord, boucles du contour, polylignes des traitements) et `mesh-triangulate`
(triangulation, insertion de points et d'isolignes, raffinement). La catégorie privée
`assert` gagne `numberAt`, lecture contrôlée et rapide d'un `number[]` dans les boucles du
maillage.

### Maillage

- Algorithme : rangées de profil, plis des coins saillants et réseau intérieur au lieu de la
  bisection de Rivara (D-040 révisée) ; la coupe concorde avec `surfaceHeightsAt` à 0,2 mm
  près (propriété, réglages par défaut) ; défauts `tolerance` 0,1 mm et `profileEdgeLength` 1 mm, budget < 250 ms,
  135 ms mesurés (D-047).
- Option `maxVertices` (défaut 1 000 000) : un réglage qui produirait plus de sommets lève
  `INVALID_ARGUMENT` au lieu d'épuiser la mémoire.
- Un contour invalide lève `INVALID_PATH` (code existant) et non `INVALID_CONTOUR` ; un
  volume invalide lève le nouveau code `INVALID_VOLUME` (`details.issues`). `meshDocument` ne
  range dans `issues` que ces deux erreurs, et relance les autres.
- Groupe `CAP` (extrémités d'un loft) en plus de `TOP`, `BOTTOM`, `SIDE` et `PROFILE` ;
  `IPreviewColors` et les couleurs par défaut de `exportGlb` gagnent `cap`.
- `surfaceHeightsAt` renvoie `undefined` hors de la matière (point hors du contour, ou hors
  de la portée d'un loft) au lieu de lever.

### Exports et worker

- GLB : chaque nœud de pièce porte l'identifiant de la pièce (`partId`, unique) et non son
  nom ; la conversion en mètres passe par l'échelle 0,001 du nœud racine (avec la rotation
  qui met z en haut), les tampons restent en mm ; coordonnées de texture en mm.
- `IMeshWorkerPort.start?()` : appelée si présente ; un `MessagePort` écouté par
  `addEventListener` ne reçoit rien sans elle.

### Composants

- `ShapeViewer` et ses types : `ref` est une prop (React 19) au lieu de `forwardRef` ; les
  options de `useDocumentMesh`, son résultat et les options de capture sont des types nommés
  (`IUseDocumentMeshOptions`, `IUseDocumentMeshResult`, `IShapeViewerCaptureOptions`).
- `SectionView` gagne `formatLength` (texte d'une épaisseur, « 4,5 mm » par défaut) : le nom
  accessible et les cotes suivent la locale de l'application.
- `EdgeProfileEditor` gagne `unit` (unité d'affichage) et `disabled` ; la courbe libre
  (`CUSTOM`) n'est proposée que si le profil en est une (sa courbe vient de l'application), et
  le micro-biseau s'active par un interrupteur (profils plat et creux).
- `VolumePanel` : un loft proposé a son axe le long de la plus grande dimension du contour,
  rentré de 5 % aux deux bouts ; ses sections s'éditent en JSON (`[{ position, points }]`,
  tracés faits de droites). Une saisie refusée par `createLoft` est annoncée. Les champs d'une
  pièce verrouillée sont en lecture seule.
