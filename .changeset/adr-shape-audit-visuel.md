---
"@etiennea20/adr-shape": minor
---

Corrections et ajouts issus de l'audit visuel de la 0.1.0.

- Cœur : opérations booléennes exactes (`combineContours`), congés et chanfreins
  (`filletCorner`, `chamferCorner`, commandes `FILLET_CORNER` et `CHAMFER_CORNER`), polygones
  réguliers (`createRegularPolygonPath`), commandes d'arrangement de la sélection (aligner,
  répartir, transformer, combiner, répéter un trou, copier et coller). Une ancre ne se retire
  plus d'un contour fermé qui n'en a que trois.
- `/react` : outils Rectangle, Cercle, Polygone, Plume et Mesurer ; presse-papiers ; repères
  tirés des règles ; aide des raccourcis (`?`) ; annonces après suppression, duplication et
  déplacement au clavier.
- `/react-konva` et `/react-three` : molette et doigts actifs après un clic (prop
  `activation`) ; zoom 3D borné, ombre sous l'objet, dessous éclairé, pièce qui ne se coupe plus
  quand on la tourne vers soi, vue de côté sans déformation de perspective ; projection
  orthographique, arêtes, recadrage et plein écran.
- `/mui` : `ArrangePanel`, `ShortcutHelp`, `ViewerToolbar` ; congé, chanfrein et série de trous
  dans l'inspecteur d'ancre ; copier / coller, ajout de pièce, Maj + clic dans la liste des pièces pour
  sélectionner plusieurs pièces, repères ; refus affichés sous
  les champs ; champs numériques au pas des flèches ; cibles tactiles de 44 px ; problèmes
  identiques regroupés.
