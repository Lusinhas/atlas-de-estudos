import { z } from "zod";
import { captions } from "../credits/captions";
import { disputedPilots } from "../disputes";
import { tables } from "../explanations";
import { type Client, confirm } from "../fixtures";
import { defaults } from "./defaults";
import { assessment, keys, lessonKey, setup } from "./fixture";
import { checkHistory } from "./history";

import { download, reviews, summary, surprise } from "./schemas";

export async function pilots(client: Client) {
  const lesson = await setup(client);
  await tables(client, lesson);
  const list = await client.read(z.object({ items: z.array(summary) }), "offline");
  confirm(
    list.items.length === 1 && list.items[0]?.id === lesson,
    "Apenas aulas do piloto disponíveis",
  );
  const source = "https://example.org/vestibular/prova.pdf";
  await client.env.DB.prepare(
    "UPDATE questions SET source_url=?,page=9 WHERE source_key=?",
  )
    .bind(source, keys[0])
    .run();
  const packet = await client.read(download, `offline/${lesson}`);
  const adapted = packet.lesson.study?.examples ?? [];
  confirm(
    adapted.some(
      (item) =>
        item.sourceId === keys[0] &&
        item.prompt === "Compare os movimentos." &&
        item.sourceUrl === `${source}#page=9`,
    ),
    "O pacote conserva o texto autoral dos exemplos",
  );
  confirm(
    adapted.some(
      (item) => item.questionId === null && item.board === "ITA" && !item.sourceUrl,
    ),
    "A referência não baixada conserva a procedência sem criar link inválido",
  );
  confirm(
    !packet.lesson.study?.bankExamples?.length,
    "A lista de exemplos não contém questões integrais",
  );
  confirm(
    new Set(packet.questions.map((q) => q.id)).size === 5 &&
      packet.questions.every((q) => q.answer === "A" && q.solution?.why),
    "Cinco objetivas resolvidas distintas",
  );
  const catalog = await client.read(reviews, "revisoes");
  confirm(
    catalog.items.some((g) => g.skill === "fracoes" && g.questions.length >= 2),
    "Questões públicas da habilidade",
  );

  const enrolled = await client.read(surprise, "treinos-surpresa/matematica");
  confirm(enrolled.items[0]?.lessonId === lesson, "Aferição de aula disponível");
  const first = packet.questions[0];
  confirm(first, "Questão do piloto com histórico");
  await checkHistory(client, lesson, first.id);
  await captions(client, lesson, first.id);
  await disputedPilots(client, first.id, lesson);
  await defaults(client, lesson);
  await safeguards(client, lesson);
}

async function safeguards(client: Client, lesson: string) {
  const change = client.env.DB.prepare(
    "UPDATE lesson_studies SET document=json_set(document,'$.assessment',json(?)) WHERE source_key=?",
  );
  await change
    .bind(JSON.stringify([{ sourceKey: keys[0] }, ...assessment.slice(1)]), lessonKey)
    .run();

  await client.json(`offline/${lesson}`, "GET", undefined, 404);
  const available = await client.read(reviews, "revisoes");
  const first = await client.env.DB.prepare(
    "SELECT id FROM questions WHERE source_key=?",
  )
    .bind(keys[0])
    .first<string>("id");
  confirm(
    available.items.every((skill) => skill.questions.every((q) => q.id !== first)),
    "Questão da aferição removida do catálogo de revisão",
  );

  await change
    .bind(
      JSON.stringify([{ sourceKey: "questao-ausente" }, ...assessment.slice(1)]),
      lessonKey,
    )
    .run();
  const missing = await client.read(surprise, "treinos-surpresa/matematica");
  confirm(missing.items.length === 0, "Aferição incompleta excluída");

  await change.bind(JSON.stringify(assessment), lessonKey).run();
  await client.env.DB.prepare("UPDATE lessons SET published_at=NULL WHERE id=?")
    .bind(lesson)
    .run();
  const unpublished = await client.read(surprise, "treinos-surpresa/matematica");
  confirm(unpublished.items.length === 0, "Rascunho invisível");
  await client.json(`offline/${lesson}`, "GET", undefined, 404);
}
