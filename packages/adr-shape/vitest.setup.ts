// Mise en place des tests jsdom (sous-chemins React) ; les catégories pures tournent sous Node
// sans ce fichier.
import "@testing-library/jest-dom/vitest";
import "vitest-canvas-mock";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Sans les globales Vitest, Testing Library ne démonte pas le rendu automatiquement.
afterEach(() => {
  cleanup();
});
