import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { examResponse } from "../fixtures/schemas";
import { reviewed } from "../transcriptions/mark";
import type { links } from "./links";

const list = z.object({ total: z.int() });

export async function updates(
  client: Client,
  initial: string,
  next: string,
  records: Awaited<ReturnType<typeof links>>,
) {
  const exam = `admin/exams/${records.exam}`;
  const essay = `admin/essays/${records.essay}`;
  const question = `admin/questions/${records.question}`;
  await client.json(exam, "PATCH", { institutionId: next });
  await client.json(essay, "PATCH", { institutionId: next, metadata: reviewed });

  await assertTransfer(client);

  const created = await client.read(
    examResponse,
    "admin/exams",
    "POST",
    {
      institutionId: initial,
      year: 2026,
      title: "Outro caderno",
    },
    201,
  );
  await client.json(question, "PATCH", { examId: created.exam.id, metadata: reviewed });
  confirm(
    (await client.read(list, "questoes?instituicoes=ita")).total === 1,
    "Questão segue a nova prova",
  );
  await client.json(essay, "DELETE");
  await client.json(question, "DELETE");
  await client.json(exam, "DELETE");
  await client.json(`admin/exams/${created.exam.id}`, "DELETE");
  const catalog = await client.read(
    z.object({ items: z.array(z.object({ id: z.uuid() })) }),
    "admin/institutions",
  );
  confirm(
    catalog.items.some((i) => i.id === next),
    "Remoção de conteúdo conserva a instituição",
  );
}

async function assertTransfer(client: Client) {
  for (const resource of ["provas", "questoes", "redacoes"]) {
    confirm(
      (await client.read(list, `${resource}?instituicoes=ime`)).total === 1,
      "Vínculo editado",
    );
    confirm(
      (await client.read(list, `${resource}?instituicoes=ita`)).total === 0,
      "Vínculo anterior liberado",
    );
  }
}
