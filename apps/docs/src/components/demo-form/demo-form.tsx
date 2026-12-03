import {
  RHFForm,
  RHFFormActions,
  RHFError,
  standardSchemaResolver,
  RHFSubmitButton,
} from "@etiennea20/adr-react/form";
import { Box, Typography } from "@mui/material";
import { type ReactElement, type ReactNode, useState } from "react";
import { type FieldValues, type Resolver, useForm, useWatch } from "react-hook-form";

interface IDemoFormProps {
  /** Valeurs initiales du formulaire. */
  defaultValues: FieldValues;
  /** Schéma de validation (zod) facultatif. */
  schema?: Parameters<typeof standardSchemaResolver>[0];
  /** Soumission simulée ; par défaut, affiche les valeurs reçues. */
  onSubmit?: (values: FieldValues) => unknown;
  /** Champs de la démo. */
  children: ReactNode;
}

/**
 * Valeurs courantes du formulaire, en JSON.
 *
 * @returns Le bloc de valeurs.
 */
function Values(): ReactElement {
  const values = useWatch();
  return (
    <Box component="pre" sx={{ m: 0, p: 1.5, fontSize: "0.8rem", overflowX: "auto" }}>
      {JSON.stringify(values, null, 2)}
    </Box>
  );
}

/**
 * Formulaire des démos live : `RHFForm` relié au schéma, résumé des erreurs, bouton « Envoyer »,
 * valeurs courantes et dernières valeurs soumises. Réservé à la documentation.
 *
 * @param props - Valeurs initiales, schéma, soumission et champs.
 * @returns Le formulaire de démo.
 */
export function DemoForm({
  defaultValues,
  schema,
  onSubmit,
  children,
}: IDemoFormProps): ReactElement {
  const resolver = schema
    ? (standardSchemaResolver(schema) as Resolver<FieldValues, unknown, FieldValues>)
    : undefined;
  const form = useForm<FieldValues, unknown, FieldValues>({ defaultValues, resolver });
  const [submitted, setSubmitted] = useState<string>("");
  return (
    <RHFForm
      form={form}
      label="Démo"
      onSubmit={async (values: FieldValues) => {
        await onSubmit?.(values);
        setSubmitted(JSON.stringify(values));
      }}
    >
      <RHFError />
      {children}
      <RHFFormActions>
        <RHFSubmitButton>Envoyer</RHFSubmitButton>
      </RHFFormActions>
      <Typography variant="overline" component="p">
        Valeurs du formulaire
      </Typography>
      <Values />
      {submitted ? (
        <Typography variant="body2" role="status">
          Soumis : <code>{submitted}</code>
        </Typography>
      ) : null}
    </RHFForm>
  );
}
