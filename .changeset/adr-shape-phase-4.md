---
---

adr-shape, phase 4 : interface MUI et configurateur. Cœur : verrou d'ancre, édition
symétrique (`src/symmetry/`), moteur pur du configurateur (`src/configurator/`). `/react` :
`useSymmetry`, `useConfigurator`, brouillon `localStorage`. Sous-chemin `/mui` : `ShapeEditor`,
`ShapeToolbar`, panneaux (ancre, sélection, cotes, pièces, grille, calques, validation, export),
`ConfiguratorStepper`, locales FR / EN et thème du canevas dérivé du thème MUI. Package non
publié avant la phase 8 (changeset vide).
