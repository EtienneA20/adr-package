import { useEffect, useRef, useState } from "react";

/**
 * Charge des images par URL et renvoie celles qui sont arrivées. Une image n'est demandée
 * qu'une fois ; une URL en échec est ignorée (la pièce garde sa couleur). Les images sont
 * créées dans un effet, jamais au chargement du module (rendu serveur).
 *
 * @param urls - URL à charger.
 * @returns Les images chargées, par URL.
 * @internal
 */
export function useLoadedImages(urls: readonly string[]): ReadonlyMap<string, HTMLImageElement> {
  const [images, setImages] = useState<ReadonlyMap<string, HTMLImageElement>>(new Map());
  const requested = useRef(new Set<string>());
  const mounted = useRef(false);
  const key = urls.join("\n");
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    for (const url of key === "" ? [] : key.split("\n")) {
      if (requested.current.has(url)) continue;
      requested.current.add(url);
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        if (mounted.current) setImages((previous) => new Map(previous).set(url, image));
      };
      image.src = url;
    }
  }, [key]);
  return images;
}
