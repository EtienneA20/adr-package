---
"@etiennea20/adr-react": minor
---

Nouveaux éléments génériques :

- catégorie `input` (`/mui`) : `NumberField`, `TextCommitField` et `SliderField`, champs
  contrôlés hors formulaire qui ne valident qu'à la sortie du champ, sur Entrée ou au
  relâchement du curseur (Échap rétablit) ;
- `TooltipIconButton` (`actions`) : bouton icône avec infobulle, nom accessible et état
  enfoncé ;
- `TitledSection` (`content-display`) : section titrée hors formulaire, avec actions et
  description ;
- `downloadBlob` (point d'entrée principal) : téléchargement d'un `Blob` par lien temporaire ;
- sous-chemin `@etiennea20/adr-react/keyboard` : `useKeyboardShortcuts` (adr-misc ≥ 0.8).

`RowActions`, `downloadFile` (`/fetch`) et l'export CSV de `DataTable` s'appuient désormais sur
`TooltipIconButton` et `downloadBlob` : l'URL du fichier n'est révoquée qu'après 40 s, ce qui
laisse au navigateur le temps de démarrer le téléchargement.
