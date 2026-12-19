# Bilan : phase 8 (sécurité des imports, tailles, publication)

Statut : **à valider dans la PR** (D-069, D-070). Aucune fonctionnalité nouvelle.

## 1. Revue de sécurité des données externes

Méthode : une cinquantaine de fichiers hostiles écrits à la main (SVG, DXF, JSON), chacun dans un
processus isolé et chronométré, puis environ 390 000 fichiers et documents aléatoires aux valeurs
extrêmes (`NaN`, 10³⁰⁸, 10⁻³⁰⁰, unités et `viewBox` aberrantes), importés, validés et exportés.
Résultat attendu : un document ou une `ShapeError` documentée, en moins de 10 secondes.

| Défaut trouvé                                                                | Correction                                                                                    |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `<circle r="1e15"/>` : boucle sans fin                                       | `arcAnchors` : tolérance jamais sous la précision des nombres ; `MAX_COORDINATE`              |
| Coordonnées géantes : aplatissement ou maillage sans fin                     | bornes à la lecture (`OUT_OF_RANGE`) et dans les schémas ; 20 000 segments au plus par courbe |
| Millions de sous-tracés dans un seul `path`                                  | `maxElements` compte aussi les tracés fermés                                                  |
| Milliers de grands contours superposés : mémoire épuisée                     | grille d'imbrication à cases bornées, recherche du conteneur depuis le plus petit             |
| Spline DXF pondérée : coût quadratique (2 000 points : 23 s)                 | approximation d'Hermite par intervalle de nœuds, linéaire (60 000 points : 8 s)               |
| Métadonnées ou lots de commandes très imbriqués : `RangeError`               | profondeur vérifiée sans récursion (schémas), limite dans `stableStringify`                   |
| Milliers de pièces ancrées en file : pile épuisée, coût quadratique          | résolution itérative et mise en cache, détection de cycle linéaire                            |
| Grande pièce à profil de bord minuscule : `RangeError` « Map maximum size »  | `SegmentGrid` : cases inscrites le long du segment, nombre de colonnes borné                  |
| Poignée à 1 km : 12 000 intersections identiques, 8 s                        | 100 intersections signalées au plus par paire de tracés                                       |
| Longueur SVG suivie de millions d'espaces : expression régulière quadratique | espaces retirés avant l'analyse                                                               |
| Caractère de contrôle dans un nom de pièce : SVG exporté illisible           | remplacé par U+FFFD                                                                           |

Sans défaut : entités XML et DTD refusées, `__proto__` sans effet, noms échappés à l'export, nombre
de pixels borné par `readImage`.

Limites connues, documentées dans le guide « Fichiers non fiables » :

- un fichier construit pour coûter cher peut occuper le processeur une dizaine de secondes dans les limites
  par défaut : à lire dans un worker, avec des limites plus basses pour des inconnus ;
- les adresses d'images d'un document (références, cartes, motifs) sont chargées par le navigateur :
  à filtrer par l'application.

Ajouts publics : constante `MAX_COORDINATE`, code `OUT_OF_RANGE` de `ESvgImportWarningCode` et
`EDxfImportWarningCode`.

## 2. Tailles finales

Minifié et compressé, dépendances externes exclues (`pnpm --filter @etiennea20/adr-shape size`).

| Point d'entrée                   | Taille  | Budget |
| -------------------------------- | ------- | ------ |
| cœur sans les formats de fichier | 31,4 kB | 32 kB  |
| format SVG (import et export)    | 24,2 kB | 25 kB  |
| format DXF (import et export)    | 22,7 kB | 24 kB  |
| gabarit imprimable               | 18,2 kB | 24 kB  |
| point d'entrée principal entier  | 51,6 kB | 55 kB  |
| `/schema`                        | 3,3 kB  | 10 kB  |
| `/mesh`                          | 19,5 kB | 30 kB  |
| `/texture`                       | 3,1 kB  | 10 kB  |
| `/three`                         | 1,9 kB  | 10 kB  |
| `/react`                         | 9,8 kB  | 15 kB  |
| `/react-konva`                   | 8,5 kB  | 25 kB  |
| `/react-three`                   | 3,0 kB  | 15 kB  |
| `/mui`                           | 18,5 kB | 20 kB  |

Avec les protections du § 1, les deux lecteurs dépassaient leur ancien budget : celui du SVG passe
de 24 à 25 kB, celui du DXF de 22 à 24 kB.

## 3. Publication

- `@etiennea20/adr-shape` quitte `ignore` ; changeset `minor` : `changeset version` simulé sur une
  copie du dépôt donne `0.1.0`, sans toucher aux autres packages.
- Archive vérifiée : `pnpm pack`, installée hors du dépôt à côté d'`adr-react` 0.7.0 et d'`adr-misc` 0.8.0 (npmjs.com) :
  aucun conflit de peers, types stricts sans erreur (résolutions `bundler` et `NodeNext`), mêmes
  exports en ESM et CommonJS, éditeur empaqueté par esbuild, commande `adr-shape-skills`.
- npm n'accepte le trusted publishing que sur un package existant : une `0.0.0` est publiée à la
  main pour réserver le nom, puis la CI publie la `0.1.0` (README racine, « Mise en place de la
  publication »).
