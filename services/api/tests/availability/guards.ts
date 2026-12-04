import { examDetailDtoSchema, examSummaryDtoSchema } from "@atlas/core";
import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { localMeta, parentMeta, type Sample } from "./seed";

const catalog = z.object({ items: z.array(examSummaryDtoSchema) });

export async function total(client: Client, target: string, value: number) {
  const [list, detail] = await Promise.all([
    client.read(catalog, "provas?instituicoes=uerj"),
    client.read(examDetailDtoSchema, `provas/${target}`),
  ]);

  confirm(
    list.items.find((e) => e.id === target)?.questionCount === value,
    "Contagem disponível no arquivo",
  );
  confirm(
    detail.exam.questionCount === value && detail.questions.total === value,
    "Leitura e contagem coincidem",
  );
}

export async function guards(client: Client, { source, target }: Sample) {
  const db = client.env.DB;
  const edit = db.prepare("UPDATE exams SET metadata=? WHERE id=?");
  const change = (id: string, fields: object) => edit.bind(JSON.stringify(fields), id);
  const cases = [
    [parentMeta, { ...localMeta, missingNumbers: [] }],
    [parentMeta, { ...localMeta, qualificationExam: 2 }],
    [
      { ...parentMeta, includedNumbers: parentMeta.includedNumbers.slice(1) },
      localMeta,
    ],
    ...[[41], [23], [40, 40], [0], ["40"], [40, 23]].map((gaps) => [
      { ...parentMeta, missingNumbers: gaps },
      { ...localMeta, missingNumbers: gaps },
    ]),
  ];

  for (const [p, v] of cases) {
    confirm(p && v, "Metadados de ensaio");
    await db.batch([change(source, p), change(target, v)]);
    await total(client, target, 5);
  }

  await db.batch([change(source, parentMeta), change(target, localMeta)]);
  await db
    .prepare("UPDATE questions SET number=40 WHERE exam_id=? AND number=41")
    .bind(source)
    .run();
  await total(client, target, 5);
}
