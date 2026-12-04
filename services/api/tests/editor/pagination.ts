import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { edition } from "./fixture";

const page = z.object({
  total: z.int(),
  items: z.array(z.object({ id: z.uuid(), kind: z.string(), examYear: z.int() })),
});

export async function pagination(client: Client) {
  await client.json("admin/questions?q=proposta", "GET", undefined, 401);
  await login(client);
  const sample = await edition(client);
  const path = "admin/questions";
  const ids: string[] = [];

  for (const number of [1, 2, 3, 4]) {
    const result = await client.read(page, `${path}?porPagina=4&pagina=${number}`);

    confirm(result.total === 12, "Totais consistentes nas quatro páginas");
    confirm(result.items.length === (number === 4 ? 0 : 4), "Página completa ou vazia");
    ids.push(...result.items.map((item) => item.id));
  }

  confirm(
    new Set(ids).size === 12 && ids.join() === [...ids].sort().join(),
    "Empates ordenados por identificador, sem saltos",
  );
  const question = await client.read(
    page,
    `${path}?search=${sample.question.toUpperCase()}`,
  );
  confirm(
    question.total === 1 &&
      question.items[0]?.kind === "redacao" &&
      question.items[0].examYear === 2025,
    "UUID, instituição e proposta na administração",
  );

  const words = await client.read(page, `${path}?q=posta`);
  const hidden = await client.read(page, `${path}?q=${sample.orphan}`);
  confirm(words.total === 1 && hidden.total === 0, "Busca parcial e prova ausente");

  const found = await client.read(page, `${path}?busca=rbita&pagina=2&porPagina=4`);
  confirm(found.total === 12 && found.items.length === 4, "Busca literal no enunciado");
}
