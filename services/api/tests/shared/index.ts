import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { joint } from "./seed";

const id = z.object({ id: z.uuid() });
const list = z.object({ items: z.array(id), total: z.int() });
const search = z.object({ questions: z.array(id) });
const options = z.object({
  institutions: z.array(
    z.object({
      slug: z.string(),
      examCount: z.int(),
      questionCount: z.int(),
      years: z.array(z.int()),
    }),
  ),
});

export async function shared(client: Client) {
  const original = await joint(client);

  for (const boards of ["famerp", "unicamp", "comvest", "famerp,unicamp"]) {
    const filter = `instituicoes=${boards}&anos=2013`;
    const exam = await client.read(list, `provas?${filter}`);
    const question = await client.read(list, `questoes?${filter}`);
    const essay = await client.read(list, `redacoes?${filter}`);

    confirm(
      exam.total === 1 && exam.items[0]?.id === original.exam,
      "Caderno conjunto único",
    );
    confirm(
      question.total === 1 && question.items[0]?.id === original.question,
      "UUID da questão preservado",
    );
    confirm(essay.total === 1, "Proposta associada à questão de origem");
  }

  for (const term of ["comvest 2013", "UNICAMP 2013"]) {
    const found = await client.read(search, `busca?busca=${encodeURIComponent(term)}`);
    const exams = await client.read(list, `provas?busca=${encodeURIComponent(term)}`);
    confirm(
      found.questions[0]?.id === original.question &&
        exams.items[0]?.id === original.exam,
      "Busca pela comissão e instituição",
    );
  }

  const catalog = await client.read(options, "catalogo");
  const board = catalog.institutions.find((i) => i.slug === "unicamp");
  confirm(
    board?.examCount === 2 && board.questionCount === 2 && board.years.includes(2013),
    "Cobertura conjunta do catálogo",
  );
}
