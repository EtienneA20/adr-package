import { TitledSection } from "@etiennea20/adr-react/mui";
import { Box, ButtonBase, Stack, type SxProps, type Theme, Typography } from "@mui/material";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useId,
  useMemo,
  useState,
} from "react";

import { ChevronIcon } from "../../mui-icons";
import { mergeSx } from "../merge-sx";

/** État de départ de panneaux repliables. */
interface IFold {
  readonly open: boolean;
  /** Choix de l'utilisateur, par titre : un panneau retrouve son état quand il revient. */
  readonly memory: Map<string, boolean> | undefined;
}

/** État de départ des panneaux repliables ; absent, un panneau est une carte non repliable. */
const FoldContext = createContext<IFold | undefined>(undefined);

/**
 * Rend repliables les panneaux qu'il contient : une ligne de titre qui s'ouvre, sans carte ni
 * bordure autour, pour une colonne de réglages courte.
 *
 * @param props - État de départ, choix retenus et panneaux.
 * @returns Les panneaux.
 * @internal
 */
export function PanelFold({
  open,
  memory,
  children,
}: Pick<IFold, "open"> & {
  readonly memory?: Map<string, boolean>;
  readonly children: ReactNode;
}): ReactElement {
  const fold = useMemo(() => ({ open, memory }), [open, memory]);
  return <FoldContext value={fold}>{children}</FoldContext>;
}

/**
 * Props de {@link PanelSection}.
 *
 * @internal
 */
export interface IPanelSectionProps {
  /** Titre. */
  readonly title: string;
  /** Actions affichées à droite du titre. */
  readonly actions?: ReactNode;
  /** Styles ajoutés au cadre. */
  readonly sx?: SxProps<Theme> | undefined;
  /** Contenu. */
  readonly children: ReactNode;
}

/**
 * Cadre d'un panneau de l'éditeur : une carte titrée seul, une section repliable dans un
 * `PanelFold`. Dans les deux cas une région nommée par son titre.
 *
 * @param props - Titre, actions, styles et contenu.
 * @returns Le panneau.
 * @internal
 */
export function PanelSection(props: IPanelSectionProps): ReactElement {
  const fold = use(FoldContext);
  if (fold) return <FoldableSection {...props} fold={fold} />;
  return (
    <TitledSection size="small" title={props.title} actions={props.actions} sx={props.sx}>
      {props.children}
    </TitledSection>
  );
}

/**
 * Section repliable : le titre est un bouton, le contenu fermé n'est pas rendu.
 *
 * @param props - Props du panneau et état de départ.
 * @returns La section.
 */
function FoldableSection(props: IPanelSectionProps & { readonly fold: IFold }): ReactElement {
  const { memory } = props.fold;
  const [open, setOpen] = useState(memory?.get(props.title) ?? props.fold.open);
  const [titleId, contentId] = [useId(), useId()];
  return (
    <Box
      component="section"
      aria-labelledby={titleId}
      sx={mergeSx({ borderTop: 1, borderColor: "divider" }, props.sx)}
    >
      <Stack direction="row" sx={{ alignItems: "center" }}>
        <Typography component="h2" variant="subtitle2" sx={{ flex: 1, minWidth: 0 }}>
          <ButtonBase
            aria-expanded={open}
            aria-controls={open ? contentId : undefined}
            onClick={() => {
              memory?.set(props.title, !open);
              setOpen(!open);
            }}
            sx={{
              width: "100%",
              minHeight: 48,
              px: 2,
              gap: 1,
              font: "inherit",
              justifyContent: "space-between",
              textAlign: "start",
              "&:hover": { bgcolor: "action.hover" },
              "&.Mui-focusVisible": { outlineOffset: "-2px" },
            }}
          >
            <span id={titleId}>{props.title}</span>
            <ChevronIcon
              fontSize="small"
              sx={{ color: "text.secondary", transform: open ? "rotate(180deg)" : "none" }}
            />
          </ButtonBase>
        </Typography>
        {open && props.actions ? <Box sx={{ pr: 1 }}>{props.actions}</Box> : null}
      </Stack>
      {open && (
        <Box id={contentId} sx={{ px: 2, pb: 2, pt: 0.5 }}>
          {props.children}
        </Box>
      )}
    </Box>
  );
}
