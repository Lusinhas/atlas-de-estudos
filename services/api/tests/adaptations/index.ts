import { adminImportReportDtoSchema, lessonDetailDtoSchema } from "@atlas/core";
import { digest } from "../../src/runtime";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { seed } from "../study/fixture";
import { source } from "../study/material";
import { selection } from "./archive";
import { supplements } from "./supplements";

export async function adaptations(client: Client) {
  await login(client);
  const id = await seed(client);
  const db = client.env.DB;
  const previous = await db
    .prepare("SELECT content FROM lessons WHERE source_key='orbita'")
    .first<string>("content");
  confirm(previous, "Aula conhecida");
  const item = { sourceKey: source, focus: "Compare o raio e o período da órbita." };
  const bankExamples = { before: await digest("[]"), items: [item] };
  const input = {
    sourceKey: "orbita",
    before: "0".repeat(64),
    previous: await digest(previous),
    content: [{ type: "paragraph", text: "Comparamos órbitas." }],
    bankExamples,
  };
  const send = async (edit: typeof input, status = 200) =>
    client.json("admin/import", "POST", await selection(edit), status);

  await send(input, 400);
  await db.prepare("UPDATE questions SET has_solution=1 WHERE id=?").bind(id).run();
  await send(input, 400);
  await db
    .prepare(`INSERT INTO question_solutions(id,question_id,steps,parts,created_at)
    VALUES(?,?,'[]','[]','2024-01-01T00:00:00.000Z')`)
    .bind(crypto.randomUUID(), id)
    .run();
  await send(input, 400);
  await db
    .prepare("UPDATE question_solutions SET why=? WHERE question_id=?")
    .bind("O período cresce quando aumenta o raio da órbita circular.", id)
    .run();

  const first = adminImportReportDtoSchema.parse(await send(input));
  confirm(first.report.updated.lessons === 1, "Segundo hash autorizado");
  const raw = await client.json("aulas/fisica/orbitas");
  const study = lessonDetailDtoSchema.parse(raw).study;
  confirm(
    study?.examples[0]?.questionId === id && !study.bankExamples?.length,
    "A revisão da origem preserva a adaptação e não publica o enunciado da prova",
  );
  confirm(
    !JSON.stringify(raw).includes("bankExamplesRevised"),
    "Marcador de revisão privado",
  );
  const replay = adminImportReportDtoSchema.parse(await send(input));
  confirm(replay.report.updated.lessons === 0, "Reaplicação idempotente");

  const conflict = {
    ...input,
    bankExamples: {
      ...bankExamples,
      items: [{ ...item, focus: "Mudança conflitante." }],
    },
  };
  await send(conflict, 409);

  const migration = {
    ...conflict,
    bankExamples: {
      ...conflict.bankExamples,
      previous: await digest(JSON.stringify([item])),
    },
  };
  const changed = adminImportReportDtoSchema.parse(await send(migration));
  confirm(changed.report.updated.lessons === 1, "Seleção anterior reconhecida");
  const repeated = adminImportReportDtoSchema.parse(await send(migration));
  confirm(repeated.report.updated.lessons === 0, "Seleção reaplicada sem mudanças");
  await supplements(client, id);
}
