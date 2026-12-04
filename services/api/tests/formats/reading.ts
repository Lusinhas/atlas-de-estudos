import { examDetailDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import type { Fixture } from "./fixture";

export async function reading(client: Client, { origin, de, es, german }: Fixture) {
  const printed = german.positions;
  const id = (n: number) =>
    n <= 4 ? de.ids[n - 1] : origin.ids[(printed.find(([p]) => p === n)?.[1] ?? n) - 1];

  for (const start of [1, 13, 31, 55]) {
    const offset = start - 1;
    const result = await client.read(
      examDetailDtoSchema,
      `provas/${de.id}?porPagina=6&pagina=${offset / 6 + 1}`,
    );

    confirm(
      result.questions.total === 60 &&
        result.exam.questionCount === 60 &&
        result.exam.sourceUrl === de.source,
      "60 impressas",
    );
    confirm(
      result.questions.items.every(
        (q, i) => q.id === id(start + i) && q.number === start + i,
      ),
      "Página alemã com identidades e ordem corretas",
    );
  }

  for (const n of [4, 13, 14, 15, 32, 33, 34, 58, 59, 60]) {
    const q = await client.read(
      questionDetailDtoSchema,
      `questoes/${id(n)}?caderno=${de.id}`,
    );
    const page = german.pages.findLast(
      ([start]) => start !== undefined && n >= start,
    )?.[1];
    confirm(
      q.id === id(n) && q.exam.id === de.id && q.number === n && q.code === String(n),
      "Posição no leitor",
    );
    confirm(q.sourceUrl === de.source && q.page === page, "Página física da variante");
    confirm(q.nextQuestionId === (n === 60 ? null : id(n + 1)), "Próxima impressa");
  }

  const canonical = await client.read(questionDetailDtoSchema, `questoes/${id(32)}`);
  confirm(
    canonical.number === 33 && canonical.sourceUrl === origin.source,
    "Origem preservada",
  );

  const spanish = await client.read(
    questionDetailDtoSchema,
    `questoes/${id(32)}?caderno=${es.id}`,
  );
  confirm(
    spanish.number === 33 && spanish.sourceUrl === es.source,
    "Outro PDF sem permutação",
  );

  const replaced = await client.read(
    questionDetailDtoSchema,
    `questoes/${origin.ids[0]}?caderno=${de.id}`,
  );
  confirm(
    replaced.exam.id === origin.id && replaced.number === 1,
    "Alternativa ausente no alemão",
  );
}
