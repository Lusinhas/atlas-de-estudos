import {
  catalogDtoSchema,
  dashboardDtoSchema,
  essayListDtoSchema,
  examDetailDtoSchema,
  questionDetailDtoSchema,
  questionListDtoSchema,
  searchResultDtoSchema,
} from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { exams } from "../public/seed";
import { edition } from "./seed";

export async function visibility(client: Client) {
  const ids = await exams(client);
  await edition(client.env.DB, ids);

  const bank = await client.read(questionListDtoSchema, "questoes");
  const { facets } = bank;
  confirm(bank.total === 11 && bank.items.length === 11, "Contagem do banco");
  confirm(
    facets.kinds.every(({ kind }) => kind !== "redacao"),
    "Faceta tipo",
  );
  confirm(
    facets.institutions.every(({ slug }) => slug !== "ufu"),
    "Faceta banca",
  );
  confirm(
    facets.years.every(({ year }) => year !== 2016),
    "Faceta ano",
  );
  confirm(
    facets.phases.every(({ value }) => value !== "Redação"),
    "Faceta fase",
  );
  confirm(
    !facets.difficulties.length && !facets.subjects.length,
    "Facetas da proposta",
  );
  confirm(!facets.areas.length, "Faceta de área");

  const empty = await client.read(questionListDtoSchema, "questoes?tipos=redacao");
  confirm(empty.total === 0 && !empty.items.length, "Filtro histórico");
  await counts(client);
  await results(client);
  await archive(client, ids);
}

async function counts(client: Client) {
  const catalog = await client.read(catalogDtoSchema, "catalogo");
  const dashboard = await client.read(dashboardDtoSchema, "painel");
  const board = catalog.institutions.find(({ slug }) => slug === "ufu");

  confirm(catalog.totals.questions === 11, "Contagem do catálogo");
  confirm(
    catalog.years.every(({ year }) => year !== 2016),
    "Ano do catálogo",
  );
  confirm(catalog.subjects[0]?.questionCount === 0, "Assunto do catálogo");
  confirm(catalog.areas[0]?.questionCount === 0, "Área do catálogo");
  confirm(board?.questionCount === 0 && board.examCount === 1, "Questões e provas");
  confirm(dashboard.counts.questions === 11, "Contagem do painel");
  await recentItems(client, dashboard);
}

async function recentItems(
  client: Client,
  dashboard: ReturnType<typeof dashboardDtoSchema.parse>,
) {
  const [bank, essays] = await Promise.all([
    client.read(questionListDtoSchema, "questoes?porPagina=6"),
    client.read(essayListDtoSchema, "redacoes?porPagina=6"),
  ]);

  confirm(
    dashboard.recentQuestions.map(({ id }) => id).join() ===
      bank.items.map(({ id }) => id).join(),
    "Seis questões na ordem do banco",
  );
  confirm(
    dashboard.recentEssays.map(({ id }) => id).join() ===
      essays.items.map(({ id }) => id).join(),
    "Redações na ordem do catálogo",
  );
}

async function results(client: Client) {
  const topical = await client.read(
    searchResultDtoSchema,
    "busca?busca=reda%C3%A7%C3%A3o",
  );
  const edition = await client.read(searchResultDtoSchema, "busca?busca=ufu+2016");

  confirm(topical.questions.length === 1, "Questão que menciona redação");
  confirm(topical.questions[0]?.exam.institution.slug === "enem", "Questão objetiva");
  confirm(topical.essays.length === 1, "Oficina de redação");
  confirm(edition.questions.length === 0, "Proposta fora da busca de prova");
}

async function archive(client: Client, ids: { exam: string; question: string }) {
  const exam = await client.read(examDetailDtoSchema, `provas/${ids.exam}`);
  const question = await client.read(
    questionDetailDtoSchema,
    `questoes/${ids.question}`,
  );

  confirm(
    exam.exam.questionCount === 1 && exam.questions.total === 1,
    "Prova integral",
  );
  confirm(exam.questions.items[0]?.id === ids.question, "Proposta no caderno");
  confirm(question.kind === "redacao", "Link histórico");
}
