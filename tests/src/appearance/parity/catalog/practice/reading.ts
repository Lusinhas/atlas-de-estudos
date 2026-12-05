import type { CatalogPage, ReadCatalog } from "~/appearance/parity/catalog";
import { record, rows, slug } from "~/appearance/parity/catalog/fields";

export async function questions(
  read: ReadCatalog,
  entries: Record<string, unknown>[],
  board: string,
  known: Set<string>,
) {
  const pages: CatalogPage[] = [];

  for (const row of entries) {
    const id = slug(row.id, `uma questão de ${board}`);
    const path = `/questoes/${id}`;

    if (known.has(path)) {
      continue;
    }

    const detail = record(await read(`/api/questions/${id}`));

    if (detail.id !== id || record(record(detail.exam).institution).slug !== board) {
      throw new Error(`A questão ${id} não corresponde ao caderno de ${board}.`);
    }

    const region = passage("enunciado", detail.statement);
    const number = detail.code ?? detail.number;

    if (region && (typeof number === "string" || typeof number === "number")) {
      known.add(path);
      pages.push({
        name: `questao-${board}-${id}`,
        path,
        regions: [
          {
            name: "titulo",
            selector: "main h1:visible",
            expected: String(number),
          },
          region,
        ],
      });
    }

    if (pages.length === 2) {
      break;
    }
  }

  return pages;
}

export function passage(name: string, blocks: unknown) {
  for (const block of rows(blocks)) {
    if (
      (block.type !== "paragraph" && block.type !== "quote") ||
      typeof block.text !== "string"
    ) {
      continue;
    }

    const value = block.text.normalize("NFC").replace(/\s+/g, " ");
    const expected = value.match(
      /[\p{L}\p{N}][\p{L}\p{M}\p{N}’'-]*(?:[,;:]? [\p{L}\p{N}][\p{L}\p{M}\p{N}’'-]*){2,7}/u,
    )?.[0];

    if (expected) {
      return {
        name,
        selector: `main p:visible:has-text(${JSON.stringify(expected)}) >> nth=0`,
        expected,
      };
    }
  }
}
