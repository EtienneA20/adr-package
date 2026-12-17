# Textures des démos d'adr-shape

Textures sous licence **CC0 1.0** (domaine public), téléchargées depuis
[Poly Haven](https://polyhaven.com) en 1K, puis converties en WebP avec
`@etiennea20/adr-shape/texture-node` (couleur en 1024 px, normales en 512 px, vignettes en
128 px).

| Fichiers                                       | Source Poly Haven                                                      | Auteur              | Taille réelle |
| ---------------------------------------------- | ---------------------------------------------------------------------- | ------------------- | ------------- |
| `noyer.webp`, `noyer-n.webp`, `noyer-128.webp` | [natural_walnut_veneer](https://polyhaven.com/a/natural_walnut_veneer) | Jenelle van Heerden | 1000 mm       |
| `chene.webp`, `chene-n.webp`, `chene-128.webp` | [oak_veneer_01](https://polyhaven.com/a/oak_veneer_01)                 | Jenelle van Heerden | 1830 mm       |
| `tole.webp`, `tole-n.webp`, `tole-128.webp`    | [metal_plate](https://polyhaven.com/a/metal_plate)                     | Rob Tuytel          | 500 mm        |

`stries-n.webp` (une période de strie, 64 × 64 px) est calculé par `normalMapFromImage`
(`@etiennea20/adr-shape/texture`) à partir d'un profil en cosinus : même licence CC0.
