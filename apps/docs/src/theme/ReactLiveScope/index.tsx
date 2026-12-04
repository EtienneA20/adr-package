import * as adrContract from "@etiennea20/adr-misc/contract";
import * as adrReact from "@etiennea20/adr-react";
import * as adrReactForm from "@etiennea20/adr-react/form";
import * as adrReactMui from "@etiennea20/adr-react/mui";
import * as mui from "@mui/material";
import React from "react";
import * as reactHookForm from "react-hook-form";
import { z } from "zod";

import { DemoForm } from "../../components";

// Portée des blocs ```tsx live : React, les composants MUI, react-hook-form, zod (`z`), le contrat
// d'adr-misc et tous les exports publics de @etiennea20/adr-react (entrée principale et
// sous-chemins). Les exports adr passent en dernier : ils l'emportent en cas d'homonymie.
const ReactLiveScope = {
  React,
  ...React,
  ...mui,
  ...reactHookForm,
  z,
  ...adrContract,
  ...adrReact,
  ...adrReactMui,
  ...adrReactForm,
  // Formulaire des démos (valeurs affichées en direct), propre à la documentation.
  DemoForm,
};

export default ReactLiveScope;
