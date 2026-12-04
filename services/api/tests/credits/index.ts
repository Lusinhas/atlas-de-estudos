import { questionDetailDtoSchema } from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { exams } from "../public/seed";
import { passages, task } from "./fixture";

export async function credits(client: Client) {
  const { question } = await exams(client);
  const path = `questoes/${question}`;
  const source = "Pedro Abelardo. In: [i]Os pensadores[/i], tradução: Ruy Afonso";
  const tail = "da Costa Nunes.";
  const original = await passages(client, question, source, tail);
  const detail = await client.read(questionDetailDtoSchema, path);
  const credit = detail.context?.at(-1);

  confirm(credit?.type === "source" && credit.text === `${source} ${tail}`, "Tradutor");
  confirm(credit.provider === "Arquivo" && credit.page === 26, "Metadados do crédito");
  confirm(JSON.stringify(detail.statement) === JSON.stringify([task]), "Enunciado");
  const saved = await client.env.DB.prepare(
    "SELECT statement FROM questions WHERE id=?",
  )
    .bind(question)
    .first<string>("statement");

  confirm(saved === JSON.stringify(original.statement), "Transcrição preservada");
  await unchanged(client, question);
}

async function unchanged(client: Client, id: string) {
  const actualTask = "Com base no excerto, identifique o autor da obra.";
  const original = await passages(client, id, "Tela, 160 x 200 cm", actualTask);
  const detail = await client.read(questionDetailDtoSchema, `questoes/${id}`);

  confirm(JSON.stringify(detail.context) === JSON.stringify(original.context), "Fonte");
  confirm(
    JSON.stringify(detail.statement) === JSON.stringify(original.statement),
    "Pergunta preservada",
  );

  await passages(client, id, "Tradução: Maria", "da Costa Nunes.", []);
  const only = await client.read(questionDetailDtoSchema, `questoes/${id}`);

  confirm(only.statement.length === 1, "Enunciado único preservado");
}
