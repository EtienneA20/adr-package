---
"@etiennea20/adr-react": minor
---

Ajoute `useHttpCrudMutations` (écritures d'une ressource REST sans liste ni fiche) et expose
`pendingIds` / `isPending(id)` dans `useHttpCrud` et `useHttpCrudMutations` : identifiants en
cours de modification ou de suppression, partagés par tous les hooks de la même ressource.
`RHFPasswordField` accepte `toggleLabel`, `strengthLabel`, `strengthLevels` et `formatStrength`
pour remplacer ses libellés. Nouvelle page de documentation « Formulaire de connexion ».
