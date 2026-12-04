import { questionDetailDtoSchema } from "@atlas/core";

import { Client, confirm } from "../fixtures";
import { exams } from "../public/seed";
import { afterBatch, version } from "./fixture";

export async function snapshot(client: Client) {
  const { question } = await exams(client);
  const db = client.env.DB;
  const path = `questoes/${question}`;
  await version(db, question, "Primeira");

  const binding = afterBatch(db, () => version(db, question, "Segunda"));
  const read = new Client({ ...client.env, DB: binding });
  const first = await read.read(questionDetailDtoSchema, path);
  const next = await client.read(questionDetailDtoSchema, path);

  for (const [detail, name] of [
    [first, "Primeira"],
    [next, "Segunda"],
  ] as const) {
    const stem = detail.statement[0];
    const choice = detail.choices[0]?.content[0];

    confirm(stem?.type === "paragraph" && stem.text === name, "Enunciado");
    confirm(choice?.type === "paragraph" && choice.text === name, "Alternativa");
    confirm(detail.solution?.why === name, "Resolução da mesma edição");
  }
}
