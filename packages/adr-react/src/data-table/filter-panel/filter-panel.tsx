import type { FilterNode, IResolvedField } from "@etiennea20/adr-misc/contract";
import { Alert, Box, Button, IconButton, MenuItem, Stack, TextField } from "@mui/material";
import { type ReactElement, useState } from "react";

import { CloseIcon } from "../../icons";
import { FILTER_OPERATOR_LABELS } from "../filter-labels";
import { fromDrafts, type IConditionDraft, toDrafts } from "./filter-conditions";

/** Props communes des champs de saisie d'une valeur. */
interface IValueInputProps {
  draft: IConditionDraft;
  field: IResolvedField;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Liste déroulante d'une valeur (booléen, « est vide », valeur d'énumération).
 *
 * @param props - Champ, libellé, valeur, options et gestionnaire.
 * @returns La liste déroulante.
 */
function ChoiceInput(props: {
  label: string;
  value: string;
  options: readonly (readonly [string, string])[];
  onChange: (value: string) => void;
}): ReactElement {
  return (
    <TextField
      select
      size="small"
      label={props.label}
      value={props.value}
      onChange={(event) => {
        props.onChange(event.target.value);
      }}
      sx={{ minWidth: 140 }}
    >
      {props.options.map(([option, text]) => (
        <MenuItem key={option} value={option}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
}

/**
 * Options d'une liste déroulante de valeur, ou `undefined` si la valeur se saisit au clavier.
 *
 * @param draft - Condition éditée.
 * @param field - Champ filtré.
 * @returns Les options `[valeur, libellé]`, ou `undefined`.
 */
function choicesOf(
  draft: IConditionDraft,
  field: IResolvedField,
): (readonly [string, string])[] | undefined {
  if (draft.op === "isNull")
    return [
      ["true", "Oui"],
      ["false", "Non"],
    ];
  if (field.type === "boolean")
    return [
      ["true", "Vrai"],
      ["false", "Faux"],
    ];
  const multiple = draft.op === "in" || draft.op === "nin";
  if (field.type === "enum" && !multiple)
    return (field.values ?? []).map((value) => [value, value] as const);
  return undefined;
}

/**
 * Champ de saisie de la valeur d'une condition, adapté au type du champ et à l'opérateur.
 *
 * @param props - Condition, champ, libellé, valeur et gestionnaire.
 * @returns Le champ de saisie.
 */
function ValueInput(props: IValueInputProps): ReactElement {
  const { draft, field, label, value, onChange } = props;
  const choices = choicesOf(draft, field);
  if (choices)
    return <ChoiceInput label={label} value={value} options={choices} onChange={onChange} />;
  const multiple = draft.op === "in" || draft.op === "nin";
  const isDate = field.type === "date" && !multiple;
  return (
    <TextField
      size="small"
      label={label}
      value={value}
      type={isDate ? "date" : "text"}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      helperText={multiple ? "Valeurs séparées par des virgules" : undefined}
      slotProps={{
        inputLabel: isDate ? { shrink: true } : undefined,
        htmlInput: { inputMode: field.type === "number" ? "decimal" : undefined },
      }}
    />
  );
}

/**
 * Listes du champ et de l'opérateur d'une condition.
 *
 * @param props - Condition, champs, champ courant, position et gestionnaire.
 * @returns Les deux listes.
 */
function FieldAndOperator(props: {
  draft: IConditionDraft;
  fields: readonly IResolvedField[];
  field: IResolvedField;
  position: string;
  onChange: (draft: IConditionDraft) => void;
}): ReactElement {
  const { draft, fields, field, position, onChange } = props;
  return (
    <>
      <ChoiceInput
        label={`Champ ${position}`}
        value={field.name}
        options={fields.map((item) => [item.name, item.name] as const)}
        onChange={(name) => {
          const next = fields.find((item) => item.name === name) ?? field;
          onChange({
            ...draft,
            field: next.name,
            op: next.operators[0] ?? "eq",
            value: "",
            value2: "",
          });
        }}
      />
      <ChoiceInput
        label={`Opérateur ${position}`}
        value={draft.op}
        options={field.operators.map((op) => [op, FILTER_OPERATOR_LABELS[op]] as const)}
        onChange={(op) => {
          onChange({ ...draft, op: op as IConditionDraft["op"], value: "", value2: "" });
        }}
      />
    </>
  );
}

/**
 * Une ligne d'édition : champ, opérateur, valeur(s) et bouton de retrait.
 *
 * @param props - Ligne, champs filtrables et gestionnaires.
 * @returns La ligne, ou rien sans champ filtrable.
 */
function ConditionRow(props: {
  index: number;
  draft: IConditionDraft;
  fields: readonly IResolvedField[];
  onChange: (draft: IConditionDraft) => void;
  onRemove: () => void;
}): ReactElement | null {
  const { draft, fields, onChange, index } = props;
  const field = fields.find((item) => item.name === draft.field) ?? fields[0];
  if (!field) return null;
  const position = `de la condition ${index + 1}`;
  const input = { draft, field };
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1}
      sx={{ alignItems: { sm: "flex-start" } }}
    >
      <FieldAndOperator
        draft={draft}
        fields={fields}
        field={field}
        position={position}
        onChange={onChange}
      />
      <ValueInput
        {...input}
        label={`Valeur ${position}`}
        value={draft.value}
        onChange={(value) => {
          onChange({ ...draft, value });
        }}
      />
      {draft.op === "between" ? (
        <ValueInput
          {...input}
          label={`Borne haute ${position}`}
          value={draft.value2}
          onChange={(value2) => {
            onChange({ ...draft, value2 });
          }}
        />
      ) : null}
      <IconButton aria-label={`Retirer la condition ${index + 1}`} onClick={props.onRemove}>
        <CloseIcon />
      </IconButton>
    </Stack>
  );
}

/**
 * Props de {@link FilterPanel}.
 *
 * @internal
 */
export interface IFilterPanelProps {
  /** Champs filtrables du contrat de liste. */
  fields: readonly IResolvedField[];
  /** Filtre appliqué. */
  filter: FilterNode | undefined;
  /** Applique un nouveau filtre (`undefined` : aucun). */
  onApply: (filter: FilterNode | undefined) => void;
}

/**
 * Panneau d'édition du filtre d'une liste : conditions combinées par « et », opérateurs et
 * saisie adaptés au type de chaque champ du contrat. Un filtre avancé (« ou », « non ») est
 * signalé et peut être remplacé.
 *
 * @param props - Voir {@link IFilterPanelProps}.
 * @returns Le panneau.
 * @internal
 */
export function FilterPanel({ fields, filter, onApply }: IFilterPanelProps): ReactElement {
  const initial = toDrafts(filter);
  const [drafts, setDrafts] = useState<IConditionDraft[]>(initial ?? []);
  const [nextId, setNextId] = useState(100);
  const add = (): void => {
    const field = fields[0];
    if (!field) return;
    setDrafts([
      ...drafts,
      { id: nextId, field: field.name, op: field.operators[0] ?? "eq", value: "", value2: "" },
    ]);
    setNextId(nextId + 1);
  };
  return (
    <Box sx={{ display: "grid", gap: 1.5, p: 2, minWidth: { sm: 520 } }}>
      {initial === null && drafts.length === 0 ? (
        <Alert severity="info" variant="outlined">
          Un filtre avancé est appliqué (groupes « ou » ou « non »). Ajouter une condition le
          remplace.
        </Alert>
      ) : null}
      {drafts.map((draft, index) => (
        <ConditionRow
          key={draft.id}
          index={index}
          draft={draft}
          fields={fields}
          onChange={(next) => {
            setDrafts(drafts.map((item) => (item.id === draft.id ? next : item)));
          }}
          onRemove={() => {
            setDrafts(drafts.filter((item) => item.id !== draft.id));
          }}
        />
      ))}
      <FilterActions
        canAdd={fields.length > 0}
        onAdd={add}
        onClear={() => {
          setDrafts([]);
          onApply(undefined);
        }}
        onApply={() => {
          onApply(fromDrafts(drafts, new Map(fields.map((field) => [field.name, field]))));
        }}
      />
    </Box>
  );
}

/**
 * Boutons du panneau : ajouter une condition, tout effacer, appliquer.
 *
 * @param props - État et gestionnaires.
 * @returns Les boutons.
 */
function FilterActions(props: {
  canAdd: boolean;
  onAdd: () => void;
  onClear: () => void;
  onApply: () => void;
}): ReactElement {
  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      sx={{ justifyContent: "space-between", flexWrap: "wrap" }}
    >
      <Button onClick={props.onAdd} disabled={!props.canAdd}>
        Ajouter une condition
      </Button>
      <Stack direction="row" spacing={1}>
        <Button color="secondary" onClick={props.onClear}>
          Tout effacer
        </Button>
        <Button variant="contained" onClick={props.onApply}>
          Appliquer
        </Button>
      </Stack>
    </Stack>
  );
}
