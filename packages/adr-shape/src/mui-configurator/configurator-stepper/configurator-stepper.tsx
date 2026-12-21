import { interpolate } from "@etiennea20/adr-misc";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Stack,
  Step,
  StepButton,
  StepLabel,
  Stepper,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import { type ReactElement, type ReactNode, useEffect, useRef } from "react";

import { EStepStatus, type IStepStatus } from "../../configurator";
import { mergeSx } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import type { IUseConfiguratorResult } from "../../react";

/**
 * Props de {@link ConfiguratorStepper}.
 *
 * @example
 * ```tsx
 * const props: IConfiguratorStepperProps = { configurator, children: <PlateForm /> };
 * ```
 * @since 0.1.0
 */
export interface IConfiguratorStepperProps {
  /** État et navigation du configurateur (`useConfigurator`). */
  readonly configurator: IUseConfiguratorResult;
  /** Contenu de l'étape active, ou fonction qui le rend à partir de son statut. */
  readonly children?: ReactNode | ((step: IStepStatus) => ReactNode);
  /** Disposition des étapes (`horizontal` par défaut ; `vertical` pour une colonne étroite). */
  readonly orientation?: "horizontal" | "vertical";
  /** Styles MUI ajoutés au cadre du configurateur. */
  readonly sx?: SxProps<Theme>;
}

/**
 * Statut d'une étape en texte (pas seulement en couleur).
 *
 * @param props - Statut de l'étape.
 * @returns Le texte du statut.
 */
function StepStatusText({ status }: { readonly status: IStepStatus }): ReactElement {
  const locale = useShapeUiLocale().configurator;
  const error = status.status === EStepStatus.ERROR;
  return (
    <Typography variant="caption" color={error ? "error" : "text.secondary"}>
      {locale.statuses[status.status]}
    </Typography>
  );
}

/**
 * Suite des étapes. Chaque `StepButton` est l'enfant direct de son `Step`, lui-même enfant
 * direct du `Stepper` : MUI en déduit l'index de chaque étape et la sémantique d'onglets
 * (`tablist`, flèches du clavier), qu'un composant intermédiaire lui masquerait.
 *
 * @param props - Configurateur et disposition.
 * @returns Le stepper.
 */
function StepList({
  configurator,
  orientation,
}: Pick<IConfiguratorStepperProps, "configurator" | "orientation">): ReactElement {
  const locale = useShapeUiLocale().configurator;
  return (
    <Stepper
      nonLinear
      activeStep={configurator.activeIndex}
      orientation={orientation}
      aria-label={locale.label}
    >
      {configurator.statuses.map((status) => (
        <Step key={status.step.id} completed={status.status === EStepStatus.VALID}>
          <StepButton
            disabled={!status.reachable}
            onClick={() => {
              configurator.goTo(status.step.id);
            }}
            optional={<StepStatusText status={status} />}
          >
            <StepLabel error={status.status === EStepStatus.ERROR}>{status.step.title}</StepLabel>
          </StepButton>
        </Step>
      ))}
    </Stepper>
  );
}

/**
 * Problèmes de l'étape active, montrés après une tentative de passage.
 *
 * @param props - Étape active.
 * @returns L'alerte, ou rien.
 */
function StepIssues({ active }: { readonly active: IStepStatus }): ReactElement | null {
  const locale = useShapeUiLocale().configurator;
  if (active.issues.length === 0) return null;
  return (
    <Alert severity="error">
      <AlertTitle>{locale.issues}</AlertTitle>
      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
        {active.issues.map((issue, index) => (
          <li key={`${String(index)}-${issue.message}`}>{issue.message}</li>
        ))}
      </Box>
    </Alert>
  );
}

/**
 * Boutons Précédent / Suivant (Terminer à la dernière étape), inactifs pendant la reprise
 * d'un brouillon.
 *
 * @param props - Configurateur.
 * @returns Les boutons.
 */
function StepNavigation({
  configurator,
}: Pick<IConfiguratorStepperProps, "configurator">): ReactElement {
  const locale = useShapeUiLocale().configurator;
  const { activeIndex, statuses, restoring } = configurator;
  const last = activeIndex === statuses.length - 1;
  return (
    <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between" }}>
      <Button disabled={restoring || activeIndex <= 0} onClick={configurator.previous}>
        {locale.previous}
      </Button>
      <Button
        variant="contained"
        disabled={restoring}
        onClick={() => {
          configurator.next();
        }}
      >
        {last ? locale.finish : locale.next}
      </Button>
    </Stack>
  );
}

/**
 * Configurateur par étapes (D-034) : suite d'étapes avec leur statut (à faire, modifiée,
 * validée, à corriger), contenu de l'étape active, problèmes qui bloquent le passage, boutons
 * Précédent / Suivant / Terminer, et message de reprise d'un brouillon. Une étape n'est
 * cliquable que si elle est atteignable ; le focus passe au titre de l'étape à chaque
 * changement, et la position (« Étape 2 sur 3 ») est annoncée. L'état vient de
 * `useConfigurator` (`/react`), sous le même `ShapeEditorProvider` que l'éditeur.
 *
 * @param props - Voir {@link IConfiguratorStepperProps}.
 * @returns Le configurateur.
 * @example
 * ```tsx
 * const configurator = useConfigurator(STEPS, { onComplete: order });
 * return (
 *   <ConfiguratorStepper configurator={configurator}>
 *     {(step) => <StepForm stepId={step.step.id} />}
 *   </ConfiguratorStepper>
 * );
 * ```
 * @since 0.1.0
 */
export function ConfiguratorStepper(props: IConfiguratorStepperProps): ReactElement {
  const { configurator, children, orientation = "horizontal" } = props;
  const locale = useShapeUiLocale().configurator;
  const { statuses, active, activeIndex, complete, showIssues, restored } = configurator;
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(activeIndex);
  useEffect(() => {
    if (shown.current === activeIndex) return;
    shown.current = activeIndex;
    heading.current?.focus();
  }, [activeIndex]);
  return (
    <Stack spacing={2} sx={mergeSx(props.sx)}>
      {restored && <Alert severity="info">{locale.restored}</Alert>}
      <StepList configurator={configurator} orientation={orientation} />
      <Typography variant="body2" color="text.secondary" aria-live="polite">
        {interpolate(locale.progress, { index: activeIndex + 1, count: statuses.length })}
      </Typography>
      {active && (
        <Stack spacing={1.5}>
          <Typography
            ref={heading}
            tabIndex={-1}
            component="h2"
            variant="h6"
            sx={{ outline: "none" }}
          >
            {active.step.title}
          </Typography>
          {active.step.description && (
            <Typography variant="body2">{active.step.description}</Typography>
          )}
          {typeof children === "function" ? children(active) : children}
        </Stack>
      )}
      <StepNavigation configurator={configurator} />
      {/* Sous les boutons : une alerte qui apparaît ou disparaît ne les déplace pas sous le clic. */}
      {active && showIssues && <StepIssues active={active} />}
      {complete && <Alert severity="success">{locale.complete}</Alert>}
    </Stack>
  );
}
