import { Box, ButtonBase, type SxProps, type Theme } from "@mui/material";
import type { ReactElement } from "react";

import { mergeSx } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { degreesToRadians } from "../../units";
import { EViewPreset, type IViewOrientation } from "../../view-options";

/** Faces du cube : la vue qu'elles donnent, son orientation et la rotation CSS qui les place. */
const FACES = [
  { view: EViewPreset.FRONT, azimuth: 0, elevation: 0, turn: "" },
  { view: EViewPreset.SIDE, azimuth: 90, elevation: 0, turn: "rotateY(90deg)" },
  { view: EViewPreset.BACK, azimuth: 180, elevation: 0, turn: "rotateY(180deg)" },
  { view: EViewPreset.LEFT, azimuth: -90, elevation: 0, turn: "rotateY(-90deg)" },
  { view: EViewPreset.TOP, azimuth: 0, elevation: 90, turn: "rotateX(90deg)" },
  { view: EViewPreset.BOTTOM, azimuth: 0, elevation: -90, turn: "rotateX(-90deg)" },
] as const;

/** Côté du cube par défaut (pixels). */
const DEFAULT_SIZE = 80;

/** Cosinus de l'angle de vue sous lequel une face, vue par la tranche, ne se clique plus. */
const EDGE_ON = 0.05;

/**
 * Props de {@link ViewCube}.
 *
 * @example
 * ```tsx
 * const props: IViewCubeProps = { orientation, onViewChange: (view) => viewer.setView(view) };
 * ```
 * @since 0.3.0
 */
export interface IViewCubeProps {
  /** Orientation de la caméra (`onOrientationChange` de `ShapeViewer`). */
  readonly orientation: IViewOrientation;
  /** Vue prédéfinie montrée : sa face est mise en avant. */
  readonly view?: EViewPreset | undefined;
  /** Choix d'une vue, par un clic sur sa face. */
  readonly onViewChange: (view: EViewPreset) => void;
  /** Côté du cube (pixels, défaut 80). */
  readonly size?: number;
  /** Styles MUI ajoutés au cadre du cube. */
  readonly sx?: SxProps<Theme>;
}

/**
 * Vrai si une face est tournée vers l'utilisateur.
 *
 * @param face - Orientation de la face.
 * @param camera - Orientation de la caméra.
 * @returns Le résultat.
 */
function facesUser(face: IViewOrientation, camera: IViewOrientation): boolean {
  const up = degreesToRadians(face.elevation);
  const cameraUp = degreesToRadians(camera.elevation);
  const turn = degreesToRadians(face.azimuth - camera.azimuth);
  const cosine =
    Math.cos(up) * Math.cos(cameraUp) * Math.cos(turn) + Math.sin(up) * Math.sin(cameraUp);
  return cosine > EDGE_ON;
}

/**
 * Cube de vue : il tourne avec la pièce et montre d'où on la regarde ; un clic sur une face
 * (Face, Droite, Dessus…) donne cette vue. Il est dessiné en CSS, sans three.js. Seules les
 * faces visibles se parcourent au clavier. `ViewerControls` l'affiche et le relie tout seul.
 *
 * @param props - Voir {@link IViewCubeProps}.
 * @returns Le cube.
 * @example
 * ```tsx
 * const [orientation, setOrientation] = useState<IViewOrientation>({ azimuth: 45, elevation: 30 });
 * <ViewCube orientation={orientation} onViewChange={(view) => viewer.current?.setView(view)} />
 * <ShapeViewer ref={viewer} document={document} onOrientationChange={setOrientation} />;
 * ```
 * @since 0.3.0
 */
export function ViewCube(props: IViewCubeProps): ReactElement {
  const { orientation, onViewChange, size = DEFAULT_SIZE } = props;
  const locale = useShapeUiLocale().viewer;
  const turn = `rotateX(${String(-orientation.elevation)}deg) rotateY(${String(-orientation.azimuth)}deg)`;
  return (
    <Box
      role="group"
      aria-label={locale.cube}
      sx={mergeSx(
        {
          // Place pour les coins du cube tourné : un peu plus que la diagonale d'une face.
          width: size * 1.5,
          height: size * 1.5,
          display: "grid",
          placeItems: "center",
          perspective: `${String(size * 8)}px`,
        },
        props.sx,
      )}
    >
      <Box
        // Style en ligne : il change à chaque image, `sx` créerait une classe CSS par angle.
        style={{ transform: turn }}
        sx={{ position: "relative", width: size, height: size, transformStyle: "preserve-3d" }}
      >
        {FACES.map((face) => {
          const chosen = props.view === face.view;
          return (
            <ButtonBase
              key={face.view}
              aria-pressed={chosen}
              tabIndex={facesUser(face, orientation) ? 0 : -1}
              onClick={() => {
                onViewChange(face.view);
              }}
              sx={{
                position: "absolute",
                inset: 0,
                border: 1,
                borderColor: "text.secondary",
                borderRadius: 0.5,
                bgcolor: chosen ? "primary.main" : "background.paper",
                color: chosen ? "primary.contrastText" : "text.primary",
                fontFamily: "inherit",
                fontSize: Math.round(size * 0.18),
                fontWeight: 600,
                backfaceVisibility: "hidden",
                transform: `${face.turn} translateZ(${String(size / 2)}px)`,
                "&:hover": chosen
                  ? { bgcolor: "primary.dark" }
                  : { borderColor: "primary.main", color: "primary.main" },
              }}
            >
              {locale.views[face.view]}
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}
