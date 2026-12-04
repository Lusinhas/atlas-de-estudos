import type { Database } from "../../editor";

export const links = [
  "famema-2024-etapa-unica-prova-ii-conhecimentos-gerais-objetiva--11",
  "famerp-2015-etapa-unica-1-dia-conhecimentos-gerais-objetiva--2",
  "prova-enem-2014-extra-d2-c6-padrao--153",
  "prova-enem-2021-ppl-2o-dia-azul--143",
  "unesp-2019-1-fase-vestibular-regular-conhecimentos-gerais-objetiva--89",
  "unesp-2018-1-fase-meio-de-ano-conhecimentos-gerais-objetiva--85",
];

export async function seedQuestions(db: Database, exam: string) {
  const questions = links.map((sourceKey, n) => ({
    id: crypto.randomUUID(),
    sourceKey,
    n: n + 1,
  }));
  const items = JSON.stringify(questions);

  await db.batch([
    db
      .prepare(`INSERT INTO questions
      (id,source_key,exam_id,number,kind,statement,answer,metadata,
       has_solution,created_at)
      SELECT value->>'id', value->>'sourceKey', ?,value->>'n','objetiva',
      json_array(json_object('type','paragraph','role','body','text',
        'Quanto vale metade de ' || (10 * (value->>'n')) || '?')),
      'A','{"transcription":{"status":"verified"}}',1,'2025-01-01' FROM json_each(?)`)
      .bind(exam, items),
    ...questions.flatMap(({ id, n }) => [
      db
        .prepare(`INSERT INTO question_choices(id,question_id,letter,content,position)
        VALUES (?,?,'A',json_array(json_object('type','paragraph','text',?)),1),
        (?,?,'B',json_array(json_object('type','paragraph','text',?)),2)`)
        .bind(
          crypto.randomUUID(),
          id,
          String(n * 5),
          crypto.randomUUID(),
          id,
          String(n * 10),
        ),
      db
        .prepare(`INSERT INTO question_solutions
        (id,question_id,steps,parts,why,created_at)
        VALUES (?,?,'[]','[]','Divida o total por dois.','2025-01-01')`)
        .bind(crypto.randomUUID(), id),
    ]),
  ]);

  return questions.map((q) => q.id);
}
