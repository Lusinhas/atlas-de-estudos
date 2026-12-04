import { lessonDetailDtoSchema } from "@atlas/core";
import records from "../../resources/adaptations.json";
import { type Client, confirm } from "../fixtures";
import { curated } from "../practice";
import legacy from "../selections/legacy.json";

export async function supplements(client: Client, id: string) {
  const lessonKey = "lingua-portuguesa--o-mesmo-fato-em-noticia-cronica-e-campanha";
  const [first, second] = records[lessonKey];
  confirm(lessonKey && first && second, "Duas adaptações editoriais do catálogo");
  const db = client.env.DB;
  const read = async () =>
    (await client.read(lessonDetailDtoSchema, "aulas/fisica/orbitas")).study;
  const update = db.prepare(
    `UPDATE lesson_studies SET document=json_set(document,
      '$.bankExamplesRevised',json('true'),'$.bankExamples',json(?))
     WHERE source_key=?`,
  );

  await db.batch([
    db
      .prepare("UPDATE lessons SET source_key=? WHERE source_key='orbita'")
      .bind(lessonKey),
    db
      .prepare(`UPDATE lesson_studies SET source_key=?,document=json_remove(document,
      '$.bankExamplesRevised','$.bankExamples') WHERE source_key='orbita'`)
      .bind(lessonKey),
    db
      .prepare("UPDATE questions SET source_key=? WHERE id=?")
      .bind(first.sourceKey, id),
    db
      .prepare(`INSERT INTO questions(
      id,source_key,exam_id,number,kind,statement,metadata,created_at)
      SELECT ?,?,exam_id,90,kind,statement,'{}',created_at FROM questions WHERE id=?`)
      .bind(crypto.randomUUID(), second.sourceKey, id),
  ]);

  const prior = await read();
  confirm(prior, "Suplemento da aula disponível");
  confirm(
    prior?.examples.some(
      (entry) => entry.prompt === first.prompt && entry.questionId === id,
    ),
    "A instalação anterior recebe a nova pergunta e o link da origem conferida",
  );
  confirm(
    prior.examples.some((entry) => entry.answer === second.answer && !entry.questionId),
    "Uma origem pendente também pode sustentar um exemplo completo",
  );

  const historical = legacy[lessonKey];
  await update.bind(JSON.stringify(historical), lessonKey).run();
  const restored = await read();

  confirm(
    restored?.examples.length === prior.examples.length,
    "O pacote anterior preserva também as adaptações fora da antiga lista de origens",
  );

  const select = (sourceKey: string, focus: string) => ({ sourceKey, focus });
  await update
    .bind(
      JSON.stringify([
        select(second.sourceKey, second.focus),
        select(first.sourceKey, "Outra pergunta sobre a prova."),
      ]),
      lessonKey,
    )
    .run();
  const revised = await read();

  confirm(
    revised?.examples.length === 1 && revised.examples[0]?.prompt === second.prompt,
    "Nenhuma adaptação substitui o novo foco do editor ou revive um vínculo removido",
  );

  await curated(client, lessonKey, first);
}
