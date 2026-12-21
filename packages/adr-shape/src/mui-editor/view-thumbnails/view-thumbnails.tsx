import { Box, ButtonBase, Typography } from "@mui/material";
import { type ReactElement, useEffect, useId, useState } from "react";

import { useShapeUiLocale } from "../../mui-theme";
import { EViewPreset } from "../../view-options";
import type { IViewerControlsState } from "../use-viewer-controls";

/** Vues proposées, de la plus parlante à la plus technique. */
const VIEWS = [
  EViewPreset.THREE_QUARTER,
  EViewPreset.TOP,
  EViewPreset.FRONT,
  EViewPreset.SIDE,
] as const;

/** URL de l'image de chaque vue, absente tant qu'elle n'est pas prête. */
type TPictures = Partial<Record<EViewPreset, string>>;

/**
 * Images de la pièce dans chaque vue, prises une fois à l'ouverture.
 *
 * @param picture - Capture d'une vue.
 * @returns Les images prêtes.
 */
function usePictures(picture: IViewerControlsState["picture"]): TPictures {
  const [urls, setUrls] = useState<TPictures>({});
  useEffect(() => {
    let closed = false;
    const created: string[] = [];
    for (const view of VIEWS) {
      void picture(view).then((image) => {
        if (closed || !image) return;
        const url = URL.createObjectURL(image);
        created.push(url);
        setUrls((previous) => ({ ...previous, [view]: url }));
      });
    }
    return () => {
      closed = true;
      for (const url of created) URL.revokeObjectURL(url);
    };
  }, [picture]);
  return urls;
}

/**
 * Bouton d'une vue : l'image de la pièce et le nom de la vue.
 *
 * @param props - Nom, image, état et choix.
 * @returns Le bouton.
 */
function Thumbnail(props: {
  readonly label: string;
  readonly src: string | undefined;
  readonly chosen: boolean;
  readonly onChoose: () => void;
}): ReactElement {
  const { label, src, chosen, onChoose } = props;
  return (
    <ButtonBase
      aria-pressed={chosen}
      onClick={onChoose}
      sx={{
        p: 0.75,
        gap: 0.5,
        flexDirection: "column",
        border: 2,
        borderColor: chosen ? "primary.main" : "divider",
        borderRadius: 1,
        color: chosen ? "primary.main" : "text.secondary",
        typography: "subtitle2",
      }}
    >
      <Box sx={{ width: "100%", height: 64 }}>
        {src !== undefined && (
          <Box
            component="img"
            src={src}
            // Le nom de la vue est écrit dessous.
            alt=""
            sx={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
          />
        )}
      </Box>
      {label}
    </ButtonBase>
  );
}

/**
 * Choix d'une vue par des images de la pièce : de grandes cibles, qui montrent le résultat
 * avant de le choisir. Remplace le cube de vue au doigt ou sur un petit écran.
 *
 * @param props - Commandes de la visionneuse.
 * @returns Les vignettes.
 * @internal
 */
export function ViewThumbnails({
  controls,
}: {
  readonly controls: IViewerControlsState;
}): ReactElement {
  const locale = useShapeUiLocale().viewer;
  const pictures = usePictures(controls.picture);
  const titleId = useId();
  return (
    <Box
      role="group"
      aria-labelledby={titleId}
      sx={{ px: 2, pt: 1.5, pb: 0.5, borderTop: 1, borderColor: "divider" }}
    >
      <Typography id={titleId} variant="subtitle2" sx={{ mb: 1 }}>
        {locale.chooseView}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gap: 1,
          gridTemplateColumns: "repeat(auto-fit, minmax(min(45%, 130px), 1fr))",
        }}
      >
        {VIEWS.map((view) => (
          <Thumbnail
            key={view}
            label={locale.views[view]}
            src={pictures[view]}
            chosen={controls.view === view}
            onChoose={() => {
              controls.setView(view);
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
