---
"@etiennea20/adr-shape": minor
---

Interface épurée de l'éditeur et de l'aperçu 3D, et styles ouverts.

**Ruptures**

- `ShapeEditor` change de disposition : un seul cadre avec un bandeau, des outils nommés et groupés
  (Formes, Points, Mesures) et des réglages en deux onglets, « Pièce » et « Document », aux panneaux
  repliables. `height` est la hauteur de la zone de travail, sans le bandeau. `ShapeToolbar` groupe
  ses outils de la même façon.
- `ViewerToolbar` montre des boutons avec leur texte ; la projection, les contours, l'ombre et la
  capture passent dans un menu « Affichage ».
- Locale : `IShapeUiLocale` gagne la section `layout` et des textes dans `toolbar` et `viewer`
  (`viewer.orthographic` devient `viewer.projections`). Quelques textes changent : « Recadrer »,
  « Contours », « Droite » au lieu de « Côté ». Une locale faite avec `mergeShapeUiLocale` reste
  valable, sauf pour une clé renommée.
- `EViewPreset` a trois valeurs de plus (`BACK`, `LEFT`, `BOTTOM`) : compléter les objets indexés par
  toutes les vues.

**Ajouts**

- `ViewerControls` et `useViewerControls` : interface complète d'un aperçu 3D (cube de vue, vignettes
  au doigt, barre, titre, plein écran avec les commandes). `ViewCube` s'utilise aussi seul.
- `ShapeEditor` : `preview` et `defaultWorkspace` (dessin, 3D ou les deux), `title`, `slotProps`, `sx`.
- `sx` sur tous les composants de `/mui` ; `className` et `style` sur `ShapeViewer`.
- `ShapeViewer` : `onOrientationChange`, passage animé d'une vue à l'autre, et `capture({ view })`.
