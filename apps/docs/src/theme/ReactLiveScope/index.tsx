import * as adrContract from "@etiennea20/adr-misc/contract";
import * as adrReact from "@etiennea20/adr-react";
import * as adrReactForm from "@etiennea20/adr-react/form";
import * as adrReactFormDate from "@etiennea20/adr-react/form-date";
import * as adrReactHttpSnackbar from "@etiennea20/adr-react/http-snackbar";
import * as adrReactKeyboard from "@etiennea20/adr-react/keyboard";
import * as adrReactList from "@etiennea20/adr-react/list";
import * as adrReactMui from "@etiennea20/adr-react/mui";
import * as adrReactPermissions from "@etiennea20/adr-react/permissions";
import * as adrShape from "@etiennea20/adr-shape";
import * as adrShapeMesh from "@etiennea20/adr-shape/mesh";
import * as adrShapeMui from "@etiennea20/adr-shape/mui";
import * as adrShapeReact from "@etiennea20/adr-shape/react";
import * as adrShapeReactKonva from "@etiennea20/adr-shape/react-konva";
import * as adrShapeReactThree from "@etiennea20/adr-shape/react-three";
import * as adrShapeSchema from "@etiennea20/adr-shape/schema";
import * as adrShapeTexture from "@etiennea20/adr-shape/texture";
import * as adrShapeThree from "@etiennea20/adr-shape/three";
import * as mui from "@mui/material";
import * as muiDatePickers from "@mui/x-date-pickers";
import React from "react";
import * as reactHookForm from "react-hook-form";
import { z } from "zod";

import { DemoForm } from "../../components";

// Portée des blocs ```tsx live : React, les composants MUI et MUI X (dates), react-hook-form, zod (`z`), le contrat
// d'adr-misc, tous les exports publics de @etiennea20/adr-react (entrée principale et
// sous-chemins) et @etiennea20/adr-shape (cœur, `/schema`, maillage `/mesh`, pixels `/texture`,
// three.js `/three`, éditeur headless `/react`, canevas `/react-konva`, visionneuse
// `/react-three` et interface MUI `/mui` ; `/texture-node` jamais : il lit des fichiers). Les exports adr passent en dernier : ils l'emportent en cas d'homonymie.
const ReactLiveScope = {
  React,
  ...React,
  ...mui,
  ...muiDatePickers,
  ...reactHookForm,
  z,
  ...adrContract,
  ...adrReact,
  ...adrReactMui,
  ...adrReactPermissions,
  ...adrReactForm,
  ...adrReactFormDate,
  ...adrReactList,
  ...adrReactKeyboard,
  ...adrReactHttpSnackbar,
  ...adrShape,
  ...adrShapeSchema,
  ...adrShapeMesh,
  ...adrShapeTexture,
  ...adrShapeThree,
  ...adrShapeReact,
  ...adrShapeReactKonva,
  ...adrShapeReactThree,
  ...adrShapeMui,
  // Formulaire des démos (valeurs affichées en direct), propre à la documentation.
  DemoForm,
};

export default ReactLiveScope;
