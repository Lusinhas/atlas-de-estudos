import assert from "node:assert/strict";
import { lessonDetailDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { origin } from "../../../index";
import type { Service } from "../../checks";

export async function offline(site: Service, lesson: string, bank: string[]) {
  const directory = await site.fetch(`${origin}/api/offline`);
  assert.equal(directory.status, 200);
  const { items } = await directory.json();
  assert.ok(items.some((item: { id: string }) => item.id === lesson));
  const result = await site.fetch(`${origin}/api/offline/${lesson}`);
  assert.equal(result.status, 200);
  const packet = await result.json();
  const reading = lessonDetailDtoSchema.parse(packet.lesson);
  assert.equal(reading.lesson.id, lesson);
  assert.ok(!Object.hasOwn(packet.lesson.study, "assessment"));
  const questions = questionDetailDtoSchema.array().length(5).parse(packet.questions);
  assert.deepEqual(
    questions.map((q) => q.id),
    bank.slice(1),
  );
  assert.ok(
    questions.every((q) => q.exam.institution.slug === "ita" && q.solution?.why),
  );
  const revisions = await site.fetch(`${origin}/api/revisoes`);
  assert.equal(revisions.status, 200);
  const groups = await revisions.json();
  const percent = groups.items.find(
    (g: { skill: string }) => g.skill === "porcentagem",
  );
  assert.deepEqual(
    new Set(percent.questions.map((q: { id: string }) => q.id)),
    new Set(bank.slice(1)),
  );
}
