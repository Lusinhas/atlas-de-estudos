import assert from "node:assert/strict";
import { assessmentResultDtoSchema, lessonAssessmentDtoSchema } from "@atlas/core";

import { origin } from "../../index";
import type { Service } from "../checks";

const lessonId = "42181f1a-8f9e-4ea2-a150-a7e2b3f95782";
const path = `${origin}/api/afericoes/${lessonId}`;

export async function assess(site: Service) {
  const response = await site.fetch(path);
  assert.equal(response.status, 200);
  const raw = await response.json();
  const instrument = lessonAssessmentDtoSchema.parse(raw);
  assert.deepEqual(raw, instrument);
  assert.equal(instrument.lessonId, lessonId);

  const answers = instrument.items.map((item, index) => ({
    id: item.id,
    choice: ["B", "C", "A"][index],
  }));
  const payload = { version: instrument.version, answers };
  const base = await submit(site, payload);
  assert.equal(base.status, 200);
  const full = assessmentResultDtoSchema.parse(await base.json());
  assert.equal(full.correct, 3);
  assert.equal(full.passed, true);

  for (const correct of [0, 1, 2]) {
    const trial = answers.map((answer, i) =>
      i < correct ? answer : { ...answer, choice: answer.choice === "A" ? "B" : "A" },
    );
    const checked = await submit(site, { ...payload, answers: trial });
    assert.equal(checked.status, 200);
    const rawGrade = await checked.json();
    const result = assessmentResultDtoSchema.parse(rawGrade);
    assert.deepEqual(rawGrade, result);
    assert.equal(result.correct, correct);
    assert.equal(result.passed, correct === 2);

    for (const item of result.items) {
      assert.equal("answer" in item, result.passed);
      assert.equal("explanation" in item, result.passed);
    }
  }

  const incomplete = await submit(site, { ...payload, answers: answers.slice(0, 2) });
  assert.ok(incomplete.status >= 400 && incomplete.status < 500);
  await incomplete.body?.cancel();
  const old = await submit(site, { ...payload, version: "outdated" });
  assert.ok(old.status >= 400 && old.status < 500);
  await old.body?.cancel();
}

function submit(site: Service, data: unknown) {
  return site.fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(data),
  });
}
