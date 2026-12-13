---
"@etiennea20/adr-misc": patch
"@etiennea20/adr-react": patch
---

Corrige des expressions régulières au coût quadratique (ReDoS, alertes CodeQL « Polynomial regular expression ») : `joinUrl`, `getUrlParts`, `parseNumber`, `sanitizeFileName`, `toTitleCase`, `truncate` et les fonctions de la catégorie `file` (adr-misc), ainsi que le rafraîchissement du cache après une écriture des hooks `useHttp*` (adr-react). Une longue saisie piégée bloquait le thread plusieurs secondes, voire plusieurs minutes ; le traitement est désormais linéaire, sans changement de comportement.
