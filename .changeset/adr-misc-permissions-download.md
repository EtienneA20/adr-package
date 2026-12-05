---
"@etiennea20/adr-misc": minor
---

Ajoute le sous-chemin `@etiennea20/adr-misc/permissions` (aucune dépendance) : types des règles de permission sérialisables, `applicableRules`, `allowsResource`, `canPerform`, `SUBJECT_REFERENCE_PREFIX` et `PERMISSION_WILDCARDS`, avec la même évaluation qu'adr-nest (test de parité), pour masquer côté front les actions interdites. Ajoute `getContentDispositionFileName` (nom d'un fichier téléchargé, `filename*` en UTF-8 prioritaire).
