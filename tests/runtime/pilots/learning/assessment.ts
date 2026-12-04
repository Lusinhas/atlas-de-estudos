import assert from "node:assert/strict";
import { assessmentResultDtoSchema, lessonAssessmentDtoSchema } from "@atlas/core";
import { origin } from "../../../index";
import type { Service } from "../../checks";
import type { Database } from "../../editor";
import { post } from "../editor";

export async function freshExam(
  site: Service,
  db: Database,
  lesson: string,
  bank: string[],
) {
  await checkCatalog(site, lesson);
  const route = `/afericoes/${lesson}`;
  const { receipt, payload, question } = await pass(site, route, bank[0]);

  const statement = JSON.stringify([
    { type: "paragraph", role: "body", text: "Quanto vale metade de 20?" },
  ]);
  await db.batch([
    db
      .prepare("UPDATE questions SET answer='B',statement=? WHERE id=?")
      .bind(statement, question),
  ]);
  const current = await readPlan(site, route);
  assert.notEqual(current.version, payload.version);
  const invalid = await post(site, route, receipt);
  assert.equal(invalid.status, 400);
  await invalid.body?.cancel();
  const stale = await post(site, route, payload);
  assert.equal(stale.status, 409);
  await stale.body?.cancel();

  await checkFailure(site, route);
}

async function checkCatalog(site: Service, lesson: string) {
  const source = await site.fetch(`${origin}/api/treinos-surpresa/matematica`);
  assert.equal(source.status, 200);
  const { items } = await source.json();
  assert.equal(items[0]?.lessonId, lesson);
  assert.ok(!Object.hasOwn(items[0], "instrument"));
}

async function pass(site: Service, route: string, expected?: string) {
  const previous = await readPlan(site, route);
  const first = previous.items[0];
  assert.ok(first && "questionId" in first && first.questionId === expected);
  const answers = previous.items.map(({ id }, i) => ({
    id,
    choice: i === 1 ? "B" : "A",
  }));
  const payload = { version: previous.version, answers };
  const passed = await post(site, route, payload);
  assert.equal(passed.status, 200);
  const receipt = assessmentResultDtoSchema.parse(await passed.json());
  assert.equal(receipt.correct, 3);
  assert.equal(receipt.passed, true);

  return { receipt, payload, question: first.questionId };
}

async function checkFailure(site: Service, route: string) {
  const current = await readPlan(site, route);
  const wrong = current.items.map(({ id }, i) => ({ id, choice: i === 2 ? "B" : "A" }));
  const checked = await post(site, route, { version: current.version, answers: wrong });
  assert.equal(checked.status, 200);
  const raw = await checked.json();
  const result = assessmentResultDtoSchema.parse(raw);
  assert.deepEqual(raw, result);
  assert.equal(result.passed, false);
  assert.equal(result.correct, 0);
}

async function readPlan(site: Service, route: string) {
  const response = await site.fetch(`${origin}/api${route}`);
  assert.equal(response.status, 200);
  const raw = await response.json();
  const plan = lessonAssessmentDtoSchema.parse(raw);
  assert.deepEqual(raw, plan);

  return plan;
}
