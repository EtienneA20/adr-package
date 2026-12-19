---
"@etiennea20/adr-misc": minor
---

Nouvelle catégorie `keyboard` : raccourcis clavier indépendants du DOM. `parseShortcut` analyse
une combinaison (`mod+shift+z`, alias `ctrl`, `cmd`, `option`, `esc`, `plus`…),
`matchShortcut` la compare à une frappe (`mod` vaut Ctrl ou Cmd, repli sur `code` pour Alt sur
Mac), `findShortcut` trouve l'action liée à une frappe et `formatShortcut` l'affiche
(« Ctrl+Maj+Z », ou « ⇧⌘Z » sur Apple).
