# Spécification — @etiennea20/adr-shape

## 1. Vision

`adr-shape` permet d'intégrer à une application web un **atelier de conception d'objets plats ou semi-plats** : on dessine ou déforme des profils 2D précis, on les assemble, on leur donne une épaisseur et des bords travaillés, on choisit des matériaux, on visualise le résultat en 3D, puis on exporte des fichiers directement utilisables en fabrication.

### Utilisateurs visés

- **Développeurs** qui intègrent la bibliothèque (cible de l'API et de la documentation).
- **Utilisateurs finaux** de ces applications : artisans, clients d'un configurateur, makers. Ils ne sont pas dessinateurs CAO : l'outil doit être **simple à prendre en main tout en restant précis au dixième de millimètre**.

### Cas d'usage de référence (exemples de la documentation, jamais du code de la bibliothèque)

1. **Couteau** : profil de lame + profil de manche, épaisseur variable depuis le tranchant, section de manche interpolée, matériaux bois et acier, motif sur le dos.
2. **Corps de guitare** : un contour avec cavités (trous), épaisseur constante, bords arrondis, bois et vernis.
3. **Pièce découpée au laser / jet d'eau** : plaque avec perçages, export DXF à l'échelle.

Si une fonctionnalité ne sert qu'un seul de ces cas, elle doit pouvoir s'exprimer comme un réglage d'un concept générique ; sinon elle reste dans l'application.

### Hors périmètre (v1)

- CAO paramétrique complète (solveur de contraintes géométriques), opérations booléennes générales, modélisation 3D libre, gestion de projets multi-utilisateurs, stockage / back-end (la bibliothèque produit et consomme du JSON ; la persistance appartient à l'application).

## 2. Modèle de données (cœur)

### 2.1 Primitives

- `IVec2` (x, y en mm), opérations vectorielles pures.
- `IAnchor` : position, poignée entrante, poignée sortante (relatives), type `EAnchorKind` : `CORNER` (poignées indépendantes), `SMOOTH` (alignées, longueurs libres), `SYMMETRIC` (alignées, même longueur), `SHARP` (sans poignées).
- `IPath` : liste d'ancres, `closed`. Segments de Bézier cubiques (une droite = poignées nulles).
- `IContour` : un contour extérieur fermé + des **trous** (contours intérieurs) — nécessaires pour perçages, cavités, logements.
- `IGuide` / points nommés : repères attachés au tracé (ex. « point de jonction », « début du bord »), utilisés pour assembler et mesurer. Un point peut être attaché à une ancre ou à une position paramétrique (t) sur un segment.
- `IEdgeRange` : portion d'un contour définie par deux positions paramétriques — sert à désigner « le tranchant », « le dos », etc. de manière générique.

### 2.2 Pièce et assemblage

- `IPart` : identifiant, nom, `IContour`, points nommés, plages de bords nommées, transformation (translation, rotation, miroir), métadonnées libres (`Record<string, unknown>`), paramètres de volume (§5), matériau (§6).
- `IAssembly` : ensemble de pièces positionnées les unes par rapport aux autres par **ancrage de points nommés** (ex. le point `junction` de la pièce A coïncide avec celui de la pièce B, avec un angle). Déplacer une pièce met à jour les pièces ancrées.

### 2.3 Document

- `IShapeDocument` : `schemaVersion`, unité d'affichage préférée, assemblage, paramètres de grille, métadonnées.
- Sérialisation JSON stable (ordre des clés déterministe, nombres arrondis à une précision configurable) pour des diffs lisibles et des comparaisons fiables.
- `./schema` : schémas Zod pour chaque type, validation stricte à l'entrée, **migrations** `migrate(document)` d'une version de schéma à la suivante, chacune testée.

## 3. Géométrie (cœur)

- **Évaluation** : point, tangente, normale, courbure à un paramètre t ; découpe d'un segment (de Casteljau).
- **Aplatissement** adaptatif en polyligne avec tolérance (mm) ; cache par segment.
- **Mesures** : longueur d'arc (exacte à la tolérance près), boîte englobante exacte, aire signée, orientation, centroïde, distance point–tracé et point le plus proche, longueur d'une `IEdgeRange`, hauteur / largeur dans un repère donné, angle entre deux segments.
- **Validation** : contour fermé, orientation normalisée (extérieur anti-horaire, trous horaires), **détection d'auto-intersection** et d'intersection entre contours (balayage + boîtes englobantes pour les performances), trous strictement intérieurs, longueur minimale de segment. Retour sous forme de liste de problèmes localisés (`IValidationIssue` : code, gravité, position) pour pouvoir les afficher dans l'éditeur.
- **Édition** : insérer une ancre sur un segment sans changer la forme, supprimer une ancre en conservant au mieux la forme (ajustement), changer le type d'une ancre, lisser une sélection, symétriser un tracé selon un axe, mettre à l'échelle avec point d'origine, redimensionner selon une cote cible (ex. « longueur totale = 210 mm »).
- **Décalage (offset)** d'un contour : utile pour les marges, les gabarits, les bords. Implémentation sur polyligne aplatie dans la v1.
- **Simplification / ajustement** d'une polyligne en courbes de Bézier (pour l'import et le tracé à main levée).

## 4. Édition interactive

### 4.1 État et commandes (cœur, pur)

- Toute modification passe par une **commande** sérialisable (`IShapeCommand` : type, charge utile, inverse). Le document n'est jamais muté.
- **Historique** annuler / refaire, regroupement des commandes continues (un glisser = une entrée), limite configurable.
- Sélection : ancres, poignées, segments, pièces ; sélection multiple et rectangle.

### 4.2 Aide à la précision

- **Grille** avec pas réglable et aimantation.
- **Aimantation intelligente** : sur les ancres et points nommés, les axes horizontaux / verticaux d'autres points, le milieu d'un segment, les angles multiples d'un pas (ex. 15°), la grille. Priorités et rayon configurables, guide visuel de l'aimantation active.
- **Saisie numérique** : coordonnées absolues ou relatives d'une ancre, longueur et angle d'une poignée, déplacement exact d'une sélection.
- **Cotes** : annotations de mesure attachées au tracé (distance entre deux points, longueur d'une plage de bord, hauteur maximale, rayon de courbure), recalculées en direct. Une cote peut être **pilotante** : modifier sa valeur redimensionne ou déplace selon une règle simple (mise à l'échelle ou déplacement d'une extrémité), sans solveur général.
- **Règles graduées** et repère d'origine déplaçable.
- **Calque de référence** : afficher une image (photo, croquis scanné) sous le tracé, avec mise à l'échelle par **calibration** (l'utilisateur indique deux points et la distance réelle entre eux). Très utile pour reproduire un objet existant.
- **Contraintes de verrouillage** : ancre ou pièce verrouillée, axe de symétrie actif pendant l'édition.

### 4.3 Clavier et accessibilité

- Raccourcis configurables (annuler / refaire, supprimer, dupliquer, changer d'outil, zoom), flèches pour déplacer la sélection (pas fin / pas grossier).
- Le canevas est navigable au clavier (passer d'une ancre à l'autre), et une région `aria-live` annonce la position et la cote modifiée.
- Entrées pointeur unifiées (souris, stylet, tactile) ; zoom au pincement et déplacement à deux doigts.

## 5. Volume : du profil à l'objet 3D (`./mesh`)

Concepts génériques, sans vocabulaire métier :

- **Épaisseur de base** d'une pièce (constante).
- **Profil de bord** (`IEdgeProfile`) appliqué sur une ou plusieurs plages de bords : décrit comment l'épaisseur évolue en s'éloignant du bord. Préréglages paramétrables :
  - `FLAT` (pente plate de largeur donnée jusqu'à une épaisseur finale),
  - `BEVEL` (biseau, ou chanfrein sur une hauteur donnée),
  - `CONCAVE` (creux, rayon donné),
  - `CONVEX` (bombé),
  - `ROUNDED` (arrondi de rayon donné),
  - `CUSTOM` (courbe de section définie par l'utilisateur sous forme de tracé 2D).
    Ces préréglages forment l'énumération `EEdgeProfileKind`. Chaque préréglage expose ses paramètres (hauteur depuis le bord, épaisseur au bord, épaisseur maximale, micro-biseau…). Exemple : une émouture de couteau = un profil de bord sur la plage « tranchant ».
- **Champ d'épaisseur** : l'épaisseur en tout point est calculée à partir de la distance aux plages de bords (champ de distance sur une grille adaptée), ce qui gère naturellement les pointes et les coins.
- **Section balayée / loft** : une pièce peut être définie par des **sections transversales** (contours 2D) placées le long d'un axe et interpolées, puis découpées par le profil latéral (ex. un manche dont la section passe d'un octogone 18 × 20 mm à 21 × 25 mm). Interpolation linéaire ou lissée entre sections ayant un nombre de sommets différent (rééchantillonnage).
- **Triangulation** du contour avec trous (`earcut`), maillage de surface adaptatif (plus dense près des bords travaillés).
- Sortie : `IMeshData` (positions, normales, UV, indices en tableaux typés, groupes de matériaux par zone : face, bord, plage nommée), **maillage étanche** et normales correctes, UV en mm pour que les textures gardent leur échelle réelle.
- Fonctions exécutables dans un **Web Worker** ; la bibliothèque fournit une aide pour les y déporter.
- Export **STL** et **glTF/GLB** du maillage (prévisualisation, impression 3D d'un prototype, partage).

## 6. Matériaux et textures

### 6.1 Description (cœur, indépendante du moteur de rendu)

- `IMaterial` : couleur de base, cartes (couleur, normales, rugosité, métallicité), rugosité, métallicité, **teinte** (multiplication de couleur, intensité), **finition** (mat, satiné, brillant → rugosité + vernis), échelle et rotation de la texture en mm, motif de surface optionnel.
- `ISurfacePattern` : motif répété **le long d'une plage de bord** ou sur une zone (carte de normales / relief + pas de répétition + largeur) — générique pour des gravures, stries, guillochages, cannelures.
- Catalogue : interface `IMaterialCatalog` (liste, recherche, chargement paresseux) ; la bibliothèque n'impose aucune source de données.

### 6.2 Traitement de textures (`./texture`, `./texture-node`)

- Recadrage d'une zone, **raccord sans couture** (fondu des bords décalés / mélange multi-échelle), égalisation de l'éclairage (suppression du dégradé lumineux d'une photo), correction de couleur.
- Génération de **carte de normales** et de **carte de rugosité** à partir d'une image.
- Génération de variantes de résolution et miniatures ; sous Node, lecture / écriture via `sharp` (WebP, PNG ; KTX2 si un encodeur est disponible).
- Algorithmes purs sur des tampons de pixels (`Uint8ClampedArray` + largeur / hauteur) : utilisables dans un navigateur, un worker ou Node.

## 7. Rendu

### 7.1 2D (`./react-konva`)

- Composant `ShapeCanvas` : rendu des pièces, ancres, poignées, cotes, grille, règles, guides d'aimantation, calque de référence, problèmes de validation.
- **Headless** : aucune couleur ni taille imposée ; tout passe par un objet de thème du canevas (`ICanvasTheme`) et des fonctions de rendu substituables pour chaque élément.
- Vue en **coupe** : composant affichant la section d'une pièce à une position donnée (pour visualiser un profil de bord).
- Rendu des matériaux en 2D (texture appliquée sur le contour) pour un aperçu léger sans 3D.
- Performances : 60 images/s en glissant une ancre sur un document de 500 ancres.

### 7.2 3D (`./three`, `./react-three`)

- `./three` : `toBufferGeometry(mesh)`, `createMaterial(material, loaders)` (MeshPhysicalMaterial, vernis via clearcoat), gestion et libération des ressources.
- `ShapeViewer` (React Three Fiber) : assemblage complet, éclairage studio par défaut (environnement HDRI fourni ou personnalisable), contrôles orbitaux, **vues prédéfinies** (face, dessus, profil, ¾), mise à l'échelle réelle, ombre de contact, regénération du maillage dans un worker avec anti-rebond.
- Capture d'écran en PNG (miniature, partage) avec taille et fond configurables.
- Chargement différé de tout le module 3D.

## 8. Configurateur par étapes (`./react`, `./mui`)

- Moteur headless `useConfigurator` : définition déclarative des étapes (identifiant, titre, partie du document éditée, validation, condition d'affichage), navigation libre vers les étapes déjà validées, état « modifié / valide / en erreur » par étape, brouillon persistant via un adaptateur de stockage fourni par l'application.
- `./mui` : composant `ConfiguratorStepper` qui affiche ces étapes, cohérent avec `adr-react` et la skill `adr-ui-design`.

## 9. Interface prête à l'emploi (`./mui`)

- `ShapeEditor` : canevas + barre d'outils + inspecteur + panneau de cotes, configurable (outils visibles, panneaux).
- `ShapeToolbar`, `AnchorInspector` (saisie numérique), `DimensionPanel`, `PartList` (pièces, visibilité, verrouillage), `GridSettings`, `ReferenceImagePanel` (calibration), `ValidationPanel`, `MaterialPicker` (catalogue + teinte + finition), `EdgeProfileEditor` (choix et réglage d'un profil de bord avec vue en coupe), `ExportMenu`.
- Thème : s'appuie sur le thème MUI de l'application (et sur `AdrThemeProvider` s'il est présent), génère l'`ICanvasTheme` à partir de la palette, mode clair / sombre.
- **Localisation** : tous les textes viennent d'un objet de locale complet et surchargeable ; français par défaut (comme `adr-react`), **locale anglaise fournie**.

## 10. Import / export (cœur)

| Format           | Import                                                | Export                  | Remarques                                                                                                                              |
| ---------------- | ----------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| JSON (document)  | oui                                                   | oui                     | format natif, versionné                                                                                                                |
| SVG              | oui (`path`, formes simples, transformations, unités) | oui                     | export **1:1 en mm**, option cotes, une pièce ou l'assemblage                                                                          |
| DXF              | oui (polylignes, arcs, splines simples)               | oui (R12 / R2000)       | pour découpe laser, jet d'eau, CNC                                                                                                     |
| PDF / impression | —                                                     | oui, via SVG imprimable | **gabarit à l'échelle** avec carré de calibration (« doit mesurer 50 mm »), découpage sur plusieurs pages A4 avec repères d'assemblage |
| PNG              | —                                                     | oui                     | aperçu 2D                                                                                                                              |
| STL, GLB         | —                                                     | oui                     | maillage 3D (§5)                                                                                                                       |

Chaque import renvoie le document et la liste des avertissements (éléments ignorés, approximations).

## 11. Exigences non fonctionnelles

- **Précision** : erreurs de calcul < 0,01 mm sur des pièces jusqu'à 2 m ; arrondis uniquement à l'affichage et à la sérialisation.
- **Performance** : budgets mesurés par benchmarks (aplatissement, validation, maillage d'une pièce de 200 ancres à deux profils de bord < 250 ms avec les réglages par défaut, 135 ms mesurés, D-047).
  Budgets du cœur (phase 1), pour un tracé fermé ondulé de 500 ancres lisses, vérifiés par `pnpm bench` (`src/**/*.bench.ts`, sur le code construit) ; mesure indicative sur une machine de développement (Node 24) en décembre 2026 :

  | Opération                                           | Budget  | Mesure  |
  | --------------------------------------------------- | ------- | ------- |
  | `flattenPath` (tolérance 0,01 mm)                   | < 2 ms  | 0,05 ms |
  | `pathLength`                                        | < 2 ms  | 0,52 ms |
  | `validateContour` (contour + 5 trous de 100 ancres) | < 10 ms | 3,0 ms  |
  | `closestPoint`                                      | < 1 ms  | 0,21 ms |

- **Taille** : le cœur sans les formats de fichier < 30 kB minifié + gzip (D-029) ; chaque format (SVG, DXF, gabarit) et chaque sous-chemin ont leur budget, le point d'entrée principal entier une limite large (size-limit, D-022).
- **Compatibilité** : navigateurs evergreen, Node ≥ 22 (comme le monorepo) pour le cœur, `./schema`, `./mesh`, `./texture`, `./texture-node`, `./three` ; React ≥ 18 pour `./react`, React ≥ 19.3 pour `./react-konva` et `./mui` (exigence de `react-konva` 19, D-028) ; Next.js App Router (seuls les sous-chemins React portent `"use client"`).
- **Accessibilité** : WCAG AA pour `./mui`, éditeur utilisable au clavier.
- **Sécurité** : imports SVG / DXF traités comme des données non fiables (pas d'exécution, pas de requête réseau, limites de taille et de nombre d'éléments).
- **Stabilité de l'API** : versions 0.x pendant le développement, gérées par changesets comme les autres packages ; à la 1.0, semver strict, dépréciations (`@deprecated`, statut « déprécié » dans `SKILLS.md`) une version mineure avant suppression.

## 12. Documentation (`apps/docs`, section `docs/shape/`)

Langue : celle du monorepo (voir `docs/decisions.md`, D-001).

- Prise en main en 5 minutes (éditeur minimal en quelques lignes).
- Guides : concepts (unités, repère, document, pièces, assemblage), édition et précision, volume et profils de bord, matériaux et textures, configurateur, import / export et fabrication, intégration Next.js (composants serveur vs client), usage dans un Web Worker.
- Une page par composant avec **démo live** (comme adr-react), dans `BrowserOnly`.
- **Démos de référence** : les trois cas du § 1, chacun avec son code source.
- Référence d'API générée par typedoc depuis le TSDoc.
- `SKILLS.md` et skill Claude Code (`adr-shape-skills`) pour que Claude Code sache utiliser la bibliothèque dans d'autres projets.

## 13. Invariants à vérifier par tests de propriétés

- L'aire d'un contour fermé ne dépend ni du point de départ ni d'une insertion d'ancre sans changement de forme.
- La longueur d'un tracé est supérieure ou égale à la distance entre ses extrémités, et additive par découpe.
- La boîte englobante contient tous les points échantillonnés.
- Une transformation (translation, rotation) conserve longueurs et aires ; un miroir inverse l'orientation.
- Export SVG puis import → même document à la tolérance près ; même chose pour le JSON (identité exacte) et le DXF.
- Commande puis annulation → document identique (égalité structurelle).
- Une migration de schéma produit un document valide pour la version cible.
- Un maillage généré est étanche, ses normales sont unitaires et orientées vers l'extérieur, son épaisseur en tout point respecte le profil de bord demandé.
- Une texture « raccordée » est continue sur ses bords opposés.

## 14. Questions ouvertes

1. DXF : priorité de la v1 ou report en v1.1 selon l'effort mesuré en phase 6.
2. HDRI et textures d'exemple pour les démos : sources libres (CC0) à choisir.
3. ~~Langue de la documentation publique~~ : français (D-001, validée).
