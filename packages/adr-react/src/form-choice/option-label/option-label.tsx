import { Box, Typography } from "@mui/material";
import type { ReactElement } from "react";

import type { IFieldOption } from "../field-option";

/**
 * Libellé d'une option de case ou de bouton radio, suivi de sa précision éventuelle.
 *
 * @param props - Option à afficher.
 * @returns Le libellé.
 * @internal
 */
export function OptionLabel(props: { option: IFieldOption<string | number> }): ReactElement {
  const { label, description } = props.option;
  if (!description) return <>{label}</>;
  return (
    <Box component="span" sx={{ display: "grid" }}>
      <span>{label}</span>
      <Typography component="span" variant="body2" color="text.secondary">
        {description}
      </Typography>
    </Box>
  );
}
