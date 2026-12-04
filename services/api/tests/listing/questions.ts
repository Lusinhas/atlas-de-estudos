import { questionListDtoSchema } from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { exams } from "../public/seed";

export async function questions(client: Client) {
  const sample = await exams(client);
  const list = (query: string) =>
    client.read(questionListDtoSchema, `questoes?${query}`);
  const { items } = await list("instituicoes=ufu");
  confirm(items[0]?.id === sample.question, "Questão antes da edição");

  const subject = await discipline(client, "ondas");
  const topic = await discipline(client, "som");
  const path = `admin/questions/${sample.question}`;
  await client.json(path, "PATCH", {
    subjectId: subject,
    topicId: topic,
    difficulty: "dificil",
  });

  const marked = await list("assuntos=som,ondas&areas=natureza&dificuldades=dificil");
  confirm(
    marked.total === 1 && marked.items[0]?.id === sample.question,
    "Filtros combinados",
  );
  confirm(marked.facets.subjects[0]?.id === subject, "Disciplina da questão");
  confirm(marked.facets.areas[0]?.count === 1, "Contagem da área");

  await client.json(`admin/exams/${sample.exam}`, "PATCH", {
    year: 2026,
    phase: "Nova",
  });
  const moved = await list("anos=2026&fases=Nova");

  confirm(
    moved.total === 1 && moved.facets.years[0]?.year === 2026,
    "Nova edição da prova",
  );
  confirm(
    moved.facets.phases.some((phase) => phase.value === "Nova" && phase.count === 1),
    "Fase da prova",
  );

  await client.json(path, "DELETE");
  const removed = await list("assuntos=som");

  confirm(!removed.total && !removed.facets.subjects.length, "Contagens após exclusão");
  confirm(
    !removed.facets.institutions.some((item) => item.slug === "ufu"),
    "Banca removida das facetas",
  );
}

async function discipline(client: Client, slug: string) {
  const id = crypto.randomUUID();

  await client.env.DB.prepare(`
    INSERT INTO subjects(id,slug,name,area,created_at) VALUES(?,?,?,'natureza',?)
  `)
    .bind(id, slug, slug, new Date().toISOString())
    .run();

  return id;
}
