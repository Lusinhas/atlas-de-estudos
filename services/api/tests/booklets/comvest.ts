import { examDetailDtoSchema } from "@atlas/core";
import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { seed } from "./seed";

const row = z.object({ id: z.uuid(), questionCount: z.int() });
const list = z.object({ items: row.array(), total: z.int() });
const next = z.object({ nextQuestionId: z.uuid().nullable() });

export async function comvest(client: Client) {
  const sample = await seed(client, "unicamp");
  const listing = () => client.read(list, "provas?instituicoes=unicamp");
  const merged = await listing();

  confirm(merged.total === 1 && merged.items[0]?.questionCount === 72, "Caderno Q/Z");

  for (const id of [sample.archive, sample.supplement]) {
    const reading = await client.read(
      examDetailDtoSchema,
      `provas/${id}?porPagina=100`,
    );

    confirm(
      reading.questions.total === 72 && reading.exam.questionCount === 72,
      "Total",
    );
    confirm(
      reading.questions.items.every((item, i) => item.id === sample.ids[i]),
      "Os dois links mantêm a sequência de 72 questões",
    );
  }

  for (const i of [52, 53, 71]) {
    const found = await client.read(next, `questoes/${sample.ids[i]}`);

    confirm(found.nextQuestionId === (sample.ids[i + 1] ?? null), "Próxima da Comvest");
  }

  await client.env.DB.prepare("UPDATE exams SET booklet=? WHERE id=?")
    .bind("caderno E/G · 6 de janeiro", sample.archive)
    .run();
  const separated = await listing();

  confirm(separated.total === 2, "As versões de dias diferentes não se misturam");
}
