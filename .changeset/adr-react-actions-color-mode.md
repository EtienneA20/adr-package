---
"@etiennea20/adr-react": minor
---

Ajoute dans `@etiennea20/adr-react/mui` :

- `ConfirmDialog` et `useConfirm` : confirmation d'une action (bouton destructif, chargement,
  erreur d'API), contrôlée ou par une promesse ;
- `RowActions` et `ERowActionKind` : boutons d'action d'une ligne avec icônes intégrées et nom
  accessible qui nomme l'élément ;
- `ColorModeToggle`, `useColorMode` et `EColorModeStorage` : bascule clair / sombre à deux
  états, mémorisée par cookie (rendu serveur) ou `localStorage`.

Ajoute `createApiHttpClient` dans `/fetch` (`axios.create` + intercepteur d'erreurs d'API).

La peerDependency `@etiennea20/adr-misc` passe à `>=0.6.0 <1.0.0`.
