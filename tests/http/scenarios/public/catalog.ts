import assert from "node:assert/strict";

import { type Client, error, json, transport } from "../protocol/index.ts";

type Item = { id: string };
type Page = { items: Item[]; total: number; page: number; pageSize: number };

export async function empty(api: Client) {
  await transport(api);

  const { items, total, page, pageSize } = await json<Page>(await api("/api/questoes"));
  assert.deepEqual(
    { items, total, page, pageSize },
    {
      items: [],
      total: 0,
      page: 1,
      pageSize: 24,
    },
  );
  await error(await api("/api/provas/test-exam-new"), 404);
}

export async function catalog(api: Client) {
  await pagination(api);
  await details(api);
}

async function pagination(api: Client) {
  const first = await json<Page>(await api("/api/questoes?pagina=1&porPagina=1"));
  const second = await json<Page>(await api("/api/questoes?pagina=2&porPagina=1"));

  assert.deepEqual([first.page, first.pageSize, first.total], [1, 1, 2]);
  assert.deepEqual([second.page, second.pageSize, second.total], [2, 1, 2]);
  assert.deepEqual(
    first.items.map(({ id }) => id),
    ["test-q-new"],
  );
  assert.deepEqual(
    second.items.map(({ id }) => id),
    ["test-q-old"],
  );

  const filtered = await json<Page>(
    await api(
      "/api/questoes?instituicoes=escola-teste&anos=2023&assuntos=matematica-teste",
    ),
  );
  const search = await json<Page>(await api("/api/questoes?busca=poligonos"));

  assert.equal(filtered.total, 1);
  assert.deepEqual(
    filtered.items.map(({ id }) => id),
    ["test-q-old"],
  );
  assert.deepEqual(
    search.items.map(({ id }) => id),
    ["test-q-new"],
  );
  await error(await api("/api/questoes?porPagina=101"), 400);
}

async function details(api: Client) {
  const exam = await json<{ exam: Item; questions: Page }>(
    await api("/api/provas/test-exam-new"),
  );
  assert.equal(exam.exam.id, "test-exam-new");
  assert.deepEqual(
    exam.questions.items.map(({ id }) => id),
    ["test-q-new"],
  );

  const question = await json<{ answer: string; choices: Item[]; solution: Item }>(
    await api("/api/questoes/test-q-new"),
  );
  assert.equal(question.answer, "A");
  assert.deepEqual(
    question.choices.map(({ id }) => id),
    ["test-choice-a"],
  );
  assert.equal(question.solution.id, "test-solution");
  await error(await api("/api/questoes/test-q-draft"), 409);

  const lesson = await json<{ lesson: Item; next: Item | null }>(
    await api("/api/aulas/curso-teste/aula-teste"),
  );
  assert.equal(lesson.lesson.id, "test-lesson");
  assert.equal(lesson.next, null);
  await error(await api("/api/aulas/curso-teste/rascunho-teste"), 404);
}
