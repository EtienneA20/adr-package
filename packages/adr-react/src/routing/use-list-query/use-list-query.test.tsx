import { defineListQuery, type IListQuery } from "@etiennea20/adr-misc/contract";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

import { listSearchOptions } from "../list-search-options";
import { useListQuery } from "./use-list-query";

const bookListQuery = defineListQuery({
  fields: { title: { type: "string", sort: true, search: true } },
  defaults: { pageSize: 20, sort: [{ field: "title", direction: "asc" }] },
});

/**
 * Page de liste de test : affiche la requête et la modifie.
 *
 * @param props - Remplacement de l'entrée d'historique.
 * @returns La page.
 */
function Books(props: { replace?: boolean }): ReactElement {
  const [query, setQuery] = useListQuery<IListQuery>({ replace: props.replace });
  return (
    <>
      <p>
        Page {query.page}, {query.pageSize} par page, recherche « {query.q ?? ""} »
      </p>
      <button
        type="button"
        onClick={() => {
          setQuery({ ...query, page: 2, q: "dune" });
        }}
      >
        Page 2 de dune
      </button>
    </>
  );
}

/**
 * Rend une route de liste dans un routeur en mémoire.
 *
 * @param initial - URL de départ.
 * @param replace - Option `replace` de `useListQuery`.
 * @returns L'historique du routeur.
 */
function setup(initial: string, replace?: boolean): ReturnType<typeof createMemoryHistory> {
  const history = createMemoryHistory({ initialEntries: ["/", initial] });
  const rootRoute = createRootRoute({ component: Outlet });
  const booksRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/livres",
    ...listSearchOptions(bookListQuery),
    component: () => <Books replace={replace} />,
  });
  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <p>Accueil</p>,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute, booksRoute]),
    history,
  });
  render(<RouterProvider router={router} />);
  return history;
}

describe("useListQuery", () => {
  it("lit la requête validée de l'URL, valeurs par défaut comprises", async () => {
    setup("/livres?page=3&q=zola");
    expect(await screen.findByText("Page 3, 20 par page, recherche « zola »")).toBeInTheDocument();
  });

  it("écrit la requête dans l'URL et ajoute une entrée d'historique", async () => {
    const history = setup("/livres");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Page 2 de dune" }));
    expect(await screen.findByText("Page 2, 20 par page, recherche « dune »")).toBeInTheDocument();
    expect(history.location.search).toBe("?page=2&q=dune");
    history.back();
    expect(await screen.findByText("Page 1, 20 par page, recherche « »")).toBeInTheDocument();
  });

  it("remplace l'entrée d'historique avec replace", async () => {
    const history = setup("/livres", true);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Page 2 de dune" }));
    expect(await screen.findByText("Page 2, 20 par page, recherche « dune »")).toBeInTheDocument();
    history.back();
    expect(await screen.findByText("Accueil")).toBeInTheDocument();
  });
});
