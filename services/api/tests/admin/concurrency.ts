import { type Client, confirm } from "../fixtures";
import { examResponse } from "../fixtures/schemas";

export async function concurrency(client: Client, institutionId: string) {
  const { exam } = await client.read(
    examResponse,
    "admin/exams",
    "POST",
    {
      sourceKey: "concorrente",
      institutionId,
      year: 2025,
      title: "Duas edições simultâneas",
    },
    201,
  );
  const statement = [{ type: "paragraph", text: "Questão de leitura" }];

  const [addition, deletion] = await Promise.all([
    client.call("admin/questions", "POST", { examId: exam.id, number: 1, statement }),
    client.call(`admin/exams/${exam.id}`, "DELETE"),
  ]);

  const kept = addition.status === 201 && deletion.status === 409;
  const removed = addition.status === 400 && deletion.status === 200;
  confirm(kept || removed, "Transação de gravação da questão e exclusão da prova");

  const orphans = await client.env.DB.prepare(`
    SELECT count(*) AS count FROM questions q LEFT JOIN exams e ON e.id=q.exam_id
    WHERE e.id IS NULL
  `).first<number>("count");
  confirm(orphans === 0, "O vínculo entre questão e prova continua íntegro");
}
