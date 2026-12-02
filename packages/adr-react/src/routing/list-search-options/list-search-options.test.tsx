import { defineListQuery } from "@etiennea20/adr-misc/contract";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
  useSearch,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { listSearchOptions } from "./list-search-options";

const bookListQuery = defineListQuery({
  fields: { title: { type: "string", sort: true, search: true } },
  defaults: { pageSize: 20, sort: [{ field: "title", direction: "asc" }] },
});

/**
 * Lit les paramètres de la route de test.
 *
 * @param search - Paramètres validés.
 * @returns Page, taille et recherche.
 */
function readSearch(search: Record<string, unknown>): {
  page: number;
  pageSize: number;
  q: string | undefined;
} {
  return {
    page: Number(search.page),
    pageSize: Number(search.pageSize),
    q: typeof search.q === "string" ? search.q : undefined,
  };
}

/**
 * Crée un routeur en mémoire avec une route de liste.
 *
 * @param initial - URL de départ.
 * @returns Le routeur.
 */
function setup(initial: string): ReturnType<typeof createRouter> {
  const rootRoute = createRootRoute({ component: Outlet });
  const booksRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/books",
    ...listSearchOptions(bookListQuery),
    component: function Books() {
      // Route non enregistrée globalement : lecture non stricte, typée par la sortie du contrat.
      const search = useSearch({ strict: false, select: readSearch });
      return (
        <>
          <p>
            Page {search.page}, {search.pageSize} par page, recherche « {search.q ?? ""} »
          </p>
          <Link
            from="/books"
            to="/books"
            search={(previous: Record<string, unknown>) => ({ ...previous, page: 1, q: "dune" })}
          >
            Chercher dune
          </Link>
          <Link
            from="/books"
            to="/books"
            search={(previous: Record<string, unknown>) => ({ ...previous, page: 2 })}
          >
            Page 2
          </Link>
        </>
      );
    },
  });
  return createRouter({
    routeTree: rootRoute.addChildren([booksRoute]),
    history: createMemoryHistory({ initialEntries: [initial] }),
  });
}

describe("listSearchOptions", () => {
  it("valide et complète les paramètres d'URL avec le contrat", async () => {
    const router = setup("/books?page=3&q=%22germinal%22");
    render(<RouterProvider router={router} />);
    expect(
      await screen.findByText("Page 3, 20 par page, recherche « germinal »"),
    ).toBeInTheDocument();
  });

  it("retire des liens les valeurs par défaut", async () => {
    const user = userEvent.setup();
    const router = setup("/books");
    render(<RouterProvider router={router} />);
    expect(await screen.findByText("Page 1, 20 par page, recherche « »")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Chercher dune" })).toHaveAttribute(
      "href",
      "/books?q=dune",
    );
    await user.click(screen.getByRole("link", { name: "Page 2" }));
    expect(router.state.location.search).toMatchObject({ page: 2 });
    expect(router.state.location.href).toBe("/books?page=2");
  });
});
