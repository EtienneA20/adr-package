import { defineListQuery, type IPage } from "@etiennea20/adr-misc/contract";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { IDataTableColumn } from "../data-table-types";
import { DataTable } from "./data-table";

interface IBook {
  id: string;
  title: string;
  pages: number;
  status: "available" | "loaned";
}

const books: IBook[] = [
  { id: "b1", title: "Germinal", pages: 591, status: "available" },
  { id: "b2", title: "Dune", pages: 412, status: "loaned" },
  { id: "b3", title: "Les Misérables", pages: 1900, status: "available" },
];

const columns: IDataTableColumn<IBook>[] = [
  { field: "title", header: "Titre", sticky: true },
  { field: "pages", header: "Pages", align: "right" },
  {
    field: "status",
    header: "Statut",
    render: (book) => (book.status === "available" ? "Disponible" : "Emprunté"),
    hideable: false,
  },
];

const bookListQuery = defineListQuery({
  fields: {
    title: { type: "string", sort: true, search: true, filter: true },
    pages: { type: "number", sort: true, filter: true },
    status: { type: "enum", values: ["available", "loaned"], filter: ["eq"] },
  },
  defaults: { pageSize: 2 },
});

/**
 * Titres des lignes affichées, dans l'ordre.
 *
 * @returns Les titres.
 */
function titles(): string[] {
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0]?.textContent ?? "");
}

describe("DataTable", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("affiche un tableau nommé, trié au clic avec aria-sort", async () => {
    const user = userEvent.setup();
    render(<DataTable label="Livres" columns={columns} rows={books} highlight="both" striped />);
    expect(screen.getByRole("table", { name: "Livres" })).toBeInTheDocument();
    expect(titles()).toEqual(["Germinal", "Dune", "Les Misérables"]);
    await user.click(screen.getByRole("button", { name: "Titre" }));
    expect(screen.getByRole("columnheader", { name: /Titre/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(titles()).toEqual(["Dune", "Germinal", "Les Misérables"]);
    await user.click(screen.getByRole("button", { name: "Titre" }));
    expect(titles()).toEqual(["Les Misérables", "Germinal", "Dune"]);
    await user.click(screen.getByRole("button", { name: "Titre" }));
    expect(screen.getByRole("columnheader", { name: /Titre/ })).not.toHaveAttribute("aria-sort");
    await user.hover(screen.getByRole("cell", { name: "Dune" }));
    await user.unhover(screen.getByRole("cell", { name: "Dune" }));
  });

  it("pagine en mémoire avec une pagination en français", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        label="Livres"
        columns={columns}
        rows={books}
        defaultPageSize={2}
        pageSizeOptions={[2, 10]}
      />,
    );
    expect(screen.getByText("1–2 sur 3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Page suivante" }));
    expect(titles()).toEqual(["Les Misérables"]);
    expect(screen.getByRole("button", { name: "Page suivante" })).toBeDisabled();
  });

  it("cherche dans toutes les colonnes, sans tenir compte des accents, après la frappe", async () => {
    const user = userEvent.setup();
    render(<DataTable label="Livres" columns={columns} rows={books} />);
    await user.type(screen.getByRole("searchbox", { name: "Rechercher" }), "miserables");
    expect(await screen.findByText("1–1 sur 1")).toBeInTheDocument();
    expect(titles()).toEqual(["Les Misérables"]);
  });

  it("masque une colonne et change la densité depuis la barre d'outils", async () => {
    const user = userEvent.setup();
    render(
      <DataTable label="Livres" columns={columns} rows={books} defaultDensity="comfortable" />,
    );
    await user.click(screen.getByRole("button", { name: "Colonnes" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Statut" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Pages" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("columnheader", { name: "Pages" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Densité" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Compacte" }));
    expect(screen.getByRole("table").className).toMatch(/sizeSmall|MuiTable/);
  });

  it("sélectionne des lignes et toute la page", async () => {
    const user = userEvent.setup();
    /**
     * Tableau avec sélection contrôlée.
     *
     * @returns Le tableau.
     */
    function Selectable(): React.ReactElement {
      const [ids, setIds] = useState<(string | number)[]>([]);
      return (
        <>
          <DataTable
            label="Livres"
            columns={columns}
            rows={books}
            selectedIds={ids}
            onSelectionChange={setIds}
          />
          <p>Sélection : {ids.join(",")}</p>
        </>
      );
    }
    render(<Selectable />);
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner la ligne b2" }));
    expect(screen.getByText("Sélection : b2")).toBeInTheDocument();
    const all = screen.getByRole("checkbox", { name: "Sélectionner toutes les lignes de la page" });
    expect(all).toHaveAttribute("data-indeterminate", "true");
    await user.click(all);
    expect(screen.getByText("Sélection : b1,b2,b3")).toBeInTheDocument();
    await user.click(all);
    expect(screen.getByText("Sélection :")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner la ligne b1" }));
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner la ligne b1" }));
    expect(screen.getByText("Sélection :")).toBeInTheDocument();
  });

  it("ouvre une ligne au clic ou avec Entrée, et isole les actions", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onDelete = vi.fn();
    render(
      <DataTable
        label="Livres"
        columns={columns}
        rows={books}
        toolbar={false}
        onRowClick={onRowClick}
        rowActions={(book) => (
          <button
            type="button"
            onClick={() => {
              onDelete(book.id);
            }}
          >
            Supprimer {book.title}
          </button>
        )}
      />,
    );
    await user.click(screen.getByRole("cell", { name: "Dune" }));
    expect(onRowClick).toHaveBeenLastCalledWith(books[1]);
    screen.getAllByRole("row")[1]!.focus();
    await user.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenLastCalledWith(books[0]);
    await user.click(screen.getByRole("button", { name: "Supprimer Germinal" }));
    expect(onDelete).toHaveBeenCalledWith("b1");
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it("pilote la requête du contrat en mode serveur", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    const query = { ...bookListQuery.schema.parse({}), page: 2 };
    const page: IPage<IBook> = {
      items: books.slice(0, 2),
      page: 2,
      pageSize: 2,
      hasNextPage: true,
    };
    render(
      <DataTable
        label="Livres"
        columns={columns}
        definition={bookListQuery}
        page={page}
        query={query}
        onQueryChange={onQueryChange}
      />,
    );
    expect(screen.getByText("3–4 sur plus de 4")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Statut" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Pages" }));
    expect(onQueryChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sort: [{ field: "pages", direction: "asc" }],
        page: 1,
        withTotal: true,
      }),
    );
    await user.click(screen.getByRole("button", { name: "Page suivante" }));
    expect(onQueryChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 }));
  });

  it("filtre avec le panneau généré depuis le contrat", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        label="Livres"
        columns={columns}
        definition={bookListQuery}
        rows={books}
        defaultPageSize={10}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Filtres" }));
    await user.click(screen.getByRole("button", { name: "Ajouter une condition" }));
    await user.click(screen.getByRole("combobox", { name: "Champ de la condition 1" }));
    await user.click(screen.getByRole("option", { name: "pages" }));
    await user.click(screen.getByRole("combobox", { name: "Opérateur de la condition 1" }));
    await user.click(screen.getByRole("option", { name: "est supérieur à" }));
    await user.type(screen.getByRole("textbox", { name: "Valeur de la condition 1" }), "500");
    await user.click(screen.getByRole("button", { name: "Appliquer" }));
    expect(titles()).toEqual(["Germinal", "Les Misérables"]);
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("exporte les lignes affichées en CSV", async () => {
    const user = userEvent.setup();
    const created: Blob[] = [];
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: (blob: Blob) => {
        created.push(blob);
        return "blob:csv";
      },
    });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: () => undefined });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    render(
      <DataTable
        label="Livres"
        columns={columns}
        rows={books}
        toolbar={{ export: true, search: false, columns: false, density: false }}
        exportFileName="livres"
      />,
    );
    await user.click(screen.getByRole("button", { name: "Exporter en CSV" }));
    expect(click).toHaveBeenCalledOnce();
    const csv = await created[0]!.text();
    expect(csv).toContain("Titre;Pages;Statut");
    expect(csv).toContain("Germinal;591;available");
    Reflect.deleteProperty(URL, "createObjectURL");
    Reflect.deleteProperty(URL, "revokeObjectURL");
  });

  it("affiche le chargement, l'erreur et l'état vide", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<DataTable label="Livres" columns={columns} rows={[]} loading />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toBeInTheDocument();
    rerender(
      <DataTable
        label="Livres"
        columns={columns}
        rows={[]}
        emptyTitle="Aucun livre"
        emptyDescription="Ajoutez-en un."
      />,
    );
    expect(screen.getByText("Aucun livre")).toBeInTheDocument();
    rerender(
      <DataTable
        label="Livres"
        columns={columns}
        rows={books}
        loading
        error={new Error("réseau")}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("progressbar", { name: "Chargement" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
