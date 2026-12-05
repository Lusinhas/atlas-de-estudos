import type { CatalogPage, ReadCatalog } from "~/appearance/parity/catalog";
import { record, rows, slug, text } from "~/appearance/parity/catalog/fields";
import { passage } from "./reading";

export async function essays(read: ReadCatalog, known: Set<string>) {
  const listing = record(await read("/api/essays?pageSize=24"));
  const remaining = rows(listing.items);
  const boards = new Set<string>();
  const pages: CatalogPage[] = [];

  while (remaining.length && pages.length < 2) {
    const next = remaining.findIndex(
      (row) => !boards.has(String(record(row.institution).slug)),
    );
    const [row] = remaining.splice(Math.max(0, next), 1);
    const id = slug(row.id, "a proposta de redação");
    const board = slug(record(row.institution).slug, `a banca da proposta ${id}`);
    const path = `/redacoes/${id}`;

    if (known.has(path)) {
      continue;
    }

    const detail = record(record(await read(`/api/essays/${id}`)).essay);

    if (detail.id !== id || record(detail.institution).slug !== board) {
      throw new Error(`A proposta ${id} diverge da listagem de redações de ${board}.`);
    }

    const body = passage("texto-da-proposta", detail.context);

    if (body) {
      const title = text(detail.title, `o título da proposta ${id}`);
      boards.add(board);
      known.add(path);
      pages.push({
        name: `proposta-${board}-${id}`,
        path,
        regions: [
          { name: "titulo", selector: "main h1:visible", expected: title },
          body,
        ],
      });
    }
  }

  if (!pages.length) {
    throw new Error("O catálogo público não oferece outra redação com texto de apoio.");
  }

  return pages;
}
