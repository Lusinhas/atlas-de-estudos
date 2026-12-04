import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { essayResponse, examResponse, questionResponse } from "../fixtures/schemas";
import { reviewed } from "../transcriptions/mark";

export async function links(client: Client, institutionId: string) {
  const { exam } = await client.read(
    examResponse,
    "admin/exams",
    "POST",
    { institutionId, year: 2025, title: "Exame ITA" },
    201,
  );
  const statement = [
    { type: "paragraph", role: "body", text: "Considere um quadrado." },
  ];
  const { question } = await client.read(
    questionResponse,
    "admin/questions",
    "POST",
    { examId: exam.id, number: 2, statement, metadata: reviewed },
    201,
  );
  const { essay } = await client.read(
    essayResponse,
    "admin/essays",
    "POST",
    {
      institutionId,
      year: 2025,
      slug: "redacao-ita",
      title: "Usos do espaço",
      theme: "Cidades",
      context: [],
      metadata: reviewed,
    },
    201,
  );
  const list = z.object({ total: z.int() });

  for (const resource of ["provas", "questoes", "redacoes"]) {
    const result = await client.read(list, `${resource}?instituicoes=ita`);
    confirm(result.total === 1, `Faceta da nova banca em ${resource}`);
  }

  const result = await client.read(list, `admin/exams?instituicao=${institutionId}`);
  confirm(result.total === 1, "Filtro editorial exato");
  const empty = await client.read(
    list,
    `admin/exams?instituicao=${crypto.randomUUID()}`,
  );
  confirm(empty.total === 0, "Paginação restrita ao vínculo");

  return { exam: exam.id, question: question.id, essay: essay.id };
}
