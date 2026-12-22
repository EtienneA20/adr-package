---
"@etiennea20/adr-react": minor
---

Snackbar des requêtes HTTP, palette de projet, et skill `adr-ui-design` sans couleur.

- Nouveau sous-chemin `@etiennea20/adr-react/http-snackbar` : `HttpSnackbarProvider` affiche le message
  du back après chaque écriture `useHttpPost`, `useHttpPut`, `useHttpPatch`, `useHttpDelete`,
  `useHttpCrud` et `useHttpCrudMutations` (vert 4 s, rouge 6 s). `snackbar: false` la coupe pour un
  hook ; `useSnackbar` affiche un message à la demande.
- `createAdrTheme({ palette })` : les couleurs du projet remplacent celles d'adr, nuances comprises.
- Skill `adr-ui-design` : il ne définit plus aucune couleur. Nouvelles règles : rayons imbriqués,
  pulsation de réussite, agrandissement, fondu d'icônes, fin de défilement élastique, balayage,
  arrière-plan flouté des dialogues, taille des cibles, nombre de choix, temps de réponse.
- `RHFSubmitButton` confirme un envoi réussi par une coche et une pulsation (`confirmSuccess`,
  `successLabel`). `DataTable` dévoile ses lignes au premier affichage et a une fin de défilement
  élastique. Les icônes de `ColorModeToggle`, `CopyableText` et `RHFPasswordField` se croisent en
  fondu. Les `Dialog` du thème floutent la page.
