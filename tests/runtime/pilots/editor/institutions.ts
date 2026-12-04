import assert from "node:assert/strict";
import { origin } from "../../../index";
import type { Service } from "../../checks";
import type { Database } from "../../editor";
import { login, post } from "./account";
import { writing } from "./writing";

const board = {
  slug: "ita",
  shortName: "ITA",
  name: "Instituto Tecnológico de Aeronáutica",
};
const route = "/admin/institutions";
const title = "Desafios percentuais da escola de teste";

export async function createExam(site: Service, db: Database) {
  const denied = await post(site, route, board);
  assert.equal(denied.status, 401);
  await denied.body?.cancel();
  const headers = await login(site, db);
  const noToken = await post(site, route, board, { cookie: headers.cookie });
  assert.equal(noToken.status, 403);
  await noToken.body?.cancel();
  const response = await post(site, route, board, headers);
  assert.equal(response.status, 201);
  const { institution } = await response.json();
  assert.deepEqual(institution, { ...board, id: institution.id });
  assert.match(institution.id, /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/u);

  const created = await post(
    site,
    "/admin/exams",
    {
      institutionId: institution.id,
      year: 2026,
      title,
    },
    headers,
  );
  assert.equal(created.status, 201);
  const { exam } = await created.json();

  assert.equal(typeof exam.id, "string");
  const essays = await writing(site, institution.id, headers);

  return { exam: exam.id as string, essays };
}

export async function checkFilters(site: Service, examId: string) {
  const exams = await site.fetch(`${origin}/api/provas?instituicoes=ita`);
  assert.equal(exams.status, 200);
  const catalog = await exams.json();
  assert.equal(catalog.total, 1);
  assert.equal(catalog.items[0]?.id, examId);
  assert.deepEqual(catalog.items[0]?.institution, board);
  const filtered = await site.fetch(`${origin}/api/questoes?instituicoes=ita`);
  assert.equal(filtered.status, 200);
  const questions = await filtered.json();
  assert.equal(questions.total, 6);
  assert.ok(
    questions.items.every((q: { exam: { id: string } }) => q.exam.id === examId),
  );

  const page = await site.fetch(`${origin}/provas?instituicoes=ita`);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.ok(html.includes(title));
  assert.ok(!html.includes("Prova de cartografia"));
}
