---
"@etiennea20/adr-react": minor
---

`NumberField` : nouvelle prop `step`. Les flèches haut et bas changent la valeur d'un pas (Maj :
dix pas), validée comme une saisie ; le champ devient alors un `spinbutton` qui expose sa valeur
et ses bornes.

`SliderField` n'affiche plus de bulle de valeur au-dessus du curseur : elle masquait le libellé,
qui donne déjà la valeur.
