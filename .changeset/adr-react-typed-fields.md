---
"@etiennea20/adr-react": minor
---

Ajoute `createRHFFields` (`/form`) et `createRHFDateFields` (`/form-date`) : les champs `RHF*`
utilisés par un formulaire sont typés une seule fois par ses valeurs (`name` vérifié, `TValue`
des champs de choix déduit), sans écrire les génériques à chaque champ. Les composants `RHF*`
restent inchangés.
