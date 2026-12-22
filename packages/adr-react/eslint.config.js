import { defineAdrConfig } from "@etiennea20/config/eslint";

// Catégories des sous-chemins `/form` et `/form-date` (react-hook-form + MUI).
const FORM = [
  "src/form-core/**",
  "src/form-shared/**",
  "src/form-text/**",
  "src/form-choice/**",
  "src/form-file/**",
  "src/form-date/**",
  // Utilitaires de test (jamais exportés) : rendent des champs dans un vrai formulaire.
  "src/test-utils/**",
];
// Catégorie du sous-chemin `/list` : listes sans routeur (contrat de liste, react-hook-form).
const LIST = "src/list/**";
// Catégories qui s'appuient sur MUI : thème, actions et affichage (`/mui`), formulaires, snackbar
// HTTP (`/http-snackbar`), icônes internes.
const MUI = [
  "src/theme/**",
  "src/actions/**",
  "src/content-display/**",
  "src/value-display/**",
  "src/data-table/**",
  "src/input/**",
  "src/icons/**",
  "src/mui-shared/**",
  "src/http-snackbar/**",
  ...FORM,
];

export default defineAdrConfig({
  tsconfigRootDir: import.meta.dirname,
  preset: "react",
  // Chaque peerDependency optionnelle reste dans les catégories de son sous-chemin `exports`.
  // Le point d'entrée principal (`ui`) n'en importe aucune. Les dossiers `src/mui/` et
  // `src/form/` ne font que réexporter des catégories.
  optionalPeers: [
    { name: "@mui/material", allowedIn: MUI },
    { name: "@mui/material/styles", allowedIn: MUI },
    { name: "@mui/material/utils", allowedIn: MUI },
    { name: "react-hook-form", allowedIn: [...FORM, LIST] },
    { name: "@mui/x-date-pickers", allowedIn: "src/form-date/**" },
    { name: "@mui/x-date-pickers/AdapterDayjs", allowedIn: "src/form-date/**" },
    { name: "@mui/x-date-pickers/locales", allowedIn: "src/form-date/**" },
    { name: "dayjs", allowedIn: "src/form-date/**" },
    { name: "dayjs/locale/fr.js", allowedIn: "src/form-date/**" },
    {
      name: "@etiennea20/adr-misc",
      allowedIn: [...MUI, "src/fetch/**", "src/keyboard/**", LIST],
    },
    {
      name: "@etiennea20/adr-misc/contract",
      allowedIn: [...MUI, "src/fetch/**", "src/routing/**", LIST],
    },
    { name: "@etiennea20/adr-misc/permissions", allowedIn: "src/permissions/**" },
    { name: "axios", allowedIn: "src/fetch/**" },
    { name: "@tanstack/react-query", allowedIn: "src/fetch/**" },
    { name: "@tanstack/react-router", allowedIn: "src/routing/**" },
    { name: "next/navigation", allowedIn: "src/next/**" },
  ],
});
