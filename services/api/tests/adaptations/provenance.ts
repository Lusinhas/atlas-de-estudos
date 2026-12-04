import { lessonDetailDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { document, source } from "../study/material";
import { reviewedJson } from "../transcriptions/mark";

export async function provenance(client: Client, id: string) {
  const db = client.env.DB;
  const path = "aulas/fisica/orbitas";
  const read = async () => (await client.read(lessonDetailDtoSchema, path)).study;
  const pdf = "https://example.org/arquivo/caderno-V.pdf";
  confirm((await read())?.examples[0]?.sourceUrl === null, "Caderno sem endereço");
  await db
    .prepare("UPDATE questions SET metadata='{}',source_url=?,page=15 WHERE id=?")
    .bind(pdf, id)
    .run();
  const pending = await read();

  confirm(
    pending?.examples[0]?.questionId === null &&
      pending.examples[0]?.year === 2025 &&
      pending.examples[0]?.sourceUrl === `${pdf}#page=15`,
    "A origem em revisão oferece o caderno sem expor a questão",
  );
  confirm(!pending.application, "A prova em revisão não aparece como aplicação");
  await db
    .prepare(`UPDATE questions SET metadata=${reviewedJson} WHERE id=?`)
    .bind(id)
    .run();

  const update = db.prepare("UPDATE lesson_studies SET document=? WHERE source_key=?");
  const incoming = {
    ...document,
    examples: [{ ...document.examples[0], sourceId: id }],
    bankExamplesRevised: true,
    bankExamples: [{ sourceKey: source, focus: "A leitura do gráfico." }],
  };
  await update.bind(JSON.stringify(incoming), "orbita").run();
  const legacy = await read();

  confirm(
    legacy?.examples[0]?.questionId === id &&
      legacy.examples[0]?.sourceUrl === `${pdf}#page=15`,
    "O identificador UUID antigo acompanha a seleção pela chave canônica",
  );
  await update.bind(JSON.stringify({ ...incoming, bankExamples: [] }), "orbita").run();

  confirm(!(await read())?.examples.length, "Uma remoção editorial é respeitada");
  await update.bind(JSON.stringify(document), "orbita").run();
}
