import { questionListDtoSchema } from "@atlas/core";
import { z } from "zod";
import { mutation } from "../../src/admin/editor/persistence";
import { questionSearch } from "../../src/admin/editor/write/search";
import { type Client, confirm } from "../fixtures";
import { reviewed } from "../transcriptions/mark";

const record = z.object({ question: z.object({ id: z.uuid() }) });

export async function editorialSearch(client: Client, examId: string) {
  const { question } = await client.read(
    record,
    "admin/questions",
    "POST",
    {
      examId,
      number: 146,
      statement: paragraph("Pêndulo"),
      context: paragraph("Oscilação"),
      choices: [{ letter: "A", content: paragraph("Translação") }],
      metadata: reviewed,
    },
    201,
  );

  const path = `admin/questions/${question.id}`;
  await expectMatch(client, question.id, "pêndulo oscilação translação", true);
  await client.json(path, "PATCH", {
    context: paragraph("Inércia"),
    metadata: reviewed,
  });
  await expectMatch(client, question.id, "inércia translação pêndulo", true);
  await expectMatch(client, question.id, "oscilação", false);
  await updateChoices(client, question.id, path);
}

async function updateChoices(client: Client, id: string, path: string) {
  const db = client.env.DB;
  const stale = { context: paragraph("Frequência") };
  const search = await questionSearch(db, id, stale);
  confirm(search, "Contexto depende do enunciado e das alternativas");

  await client.json(path, "PATCH", {
    choices: [{ letter: "A", content: paragraph("Velocidade") }],
    metadata: reviewed,
  });
  const staleWrite = await mutation(db, "questions", id, stale, true, search)
    .run()
    .catch((error: unknown) => error);

  confirm(staleWrite instanceof Error, "Edição concorrente invalida o índice anterior");
  await expectMatch(client, id, "velocidade inércia pêndulo", true);
  await expectMatch(client, id, "translação", false);
  await expectMatch(client, id, "frequência", false);
}

async function expectMatch(client: Client, id: string, term: string, found: boolean) {
  const result = await client.read(
    questionListDtoSchema,
    `questoes?${new URLSearchParams({ busca: term })}`,
  );

  confirm(result.items.some((item) => item.id === id) === found, `Busca por ${term}`);
}

function paragraph(text: string) {
  return [{ type: "paragraph" as const, role: "body" as const, text }];
}
