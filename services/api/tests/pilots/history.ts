import { questionDetailDtoSchema } from "@atlas/core";
import { untar } from "../../src/admin/transfer/archive/tar";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { planSchema } from "../volumes/parts";
import { download } from "./schemas";

export async function checkHistory(client: Client, lesson: string, id: string) {
  const previous = {
    id: crypto.randomUUID(),
    questionId: id,
    createdAt: "2024-03-04T00:00:00Z",
    solution: { author: "Crédito da edição anterior", why: "Explicação anterior" },
  };
  const history = JSON.stringify([previous]);
  await client.env.DB.prepare(`UPDATE questions SET metadata=json_set(metadata,
    '$.solutionHistory',json(?),'$.origin','caderno publicado') WHERE id=?`)
    .bind(history, id)
    .run();

  const detail = await client.read(questionDetailDtoSchema, `questoes/${id}`);
  const packet = await client.read(download, `offline/${lesson}`);
  const local = packet.questions.find((q) => q.id === id);
  confirm(local, "Questão incluída no pacote sem rede");

  for (const question of [detail, local]) {
    confirm(
      question.metadata.origin === "caderno publicado",
      "Origem pública preservada",
    );
    confirm(
      !Object.hasOwn(question.metadata, "solutionHistory"),
      "Histórico reservado",
    );
    confirm(
      question.solution?.why === "Divida o inteiro em duas partes iguais.",
      "Resolução atual",
    );
  }

  await login(client);
  const editor = await client.json(`admin/questions/${id}`);
  confirm(JSON.stringify(editor).includes(history), "Histórico íntegro na edição");
  const archive = await client.call("admin/export?types=questions");
  confirm(archive.ok && archive.body, "Exportação autenticada");
  const data = await new Response(
    archive.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const files = untar(new Uint8Array(data));
  const questions = new TextDecoder().decode(files.get("content/questions.json"));
  confirm(questions.includes(history), "Histórico íntegro no backup");
  await restoreHistory(client, id, history);
}

async function restoreHistory(client: Client, id: string, history: string) {
  const plan = await client.read(planSchema, "admin/export/plan");
  const part = plan.parts.find((volume) => volume.section === "questions");
  confirm(part, "Volume de questões do piloto");
  const response = await client.call(part.url.slice(5));
  const form = new FormData();
  form.append("file", await response.blob(), part.filename);
  await client.env.DB.prepare(`UPDATE questions
    SET metadata=json_remove(metadata,'$.solutionHistory') WHERE id=?`)
    .bind(id)
    .run();

  await client.json("admin/import", "POST", form);
  const restored = await client.json(`admin/questions/${id}`);
  confirm(JSON.stringify(restored).includes(history), "Histórico recuperado do volume");
}
