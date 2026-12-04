import { afterEach, expect, spyOn, test } from "bun:test";

import {
  assess,
  assessment,
  VersionChanged,
} from "../../src/pages/learn/mastery/transport/http";
import { id, passed, plan } from "./index";

const signal = new AbortController().signal;
const original = fetch;
const answers = plan.items.map((item) => ({ id: item.id, choice: "A" }));

afterEach(() => {
  globalThis.fetch = original;
});

test("a grade requests all three answers and checks the returned item identities", async () => {
  const send = spyOn(globalThis, "fetch").mockResolvedValue(Response.json(passed));

  expect(await assess(plan, answers, signal)).toEqual(passed);
  expect(send.mock.calls[0]?.[0]).toBe(`/api/afericoes/${id}`);
  expect(send.mock.calls[0]?.[1]?.method).toBe("POST");
  expect(JSON.parse(String(send.mock.calls[0]?.[1]?.body))).toEqual({
    version: plan.version,
    answers,
  });

  send.mockResolvedValue(
    Response.json({
      ...passed,
      items: passed.items.map((item) => ({ ...item, id: `outra-${item.id}` })),
    }),
  );
  await expect(assess(plan, answers, signal)).rejects.toThrow("não corresponde");
});

test("a partially answered or obsolete verification cannot provide a grade", async () => {
  const send = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 409 }),
  );

  await expect(assess(plan, answers.slice(0, 2), signal)).rejects.toThrow();
  expect(send).not.toHaveBeenCalled();
  await expect(assess(plan, answers, signal)).rejects.toBeInstanceOf(VersionChanged);
});

test("a public check for a different lesson is rejected", async () => {
  const send = spyOn(globalThis, "fetch").mockResolvedValue(Response.json(plan));

  expect(await assessment(id, signal)).toEqual(plan);
  send.mockResolvedValue(
    Response.json({ ...plan, lessonId: "17484d08-219f-49b1-955b-21036cd557ae" }),
  );
  await expect(assessment(id, signal)).rejects.toThrow("pertence a outra aula");
});

test("a failed correction can be read without receiving any answer key", async () => {
  const grade = {
    ...passed,
    passed: false as const,
    correct: 1,
    items: plan.items.map(({ id }, index) => ({ id, correct: index === 0 })),
  };

  spyOn(globalThis, "fetch").mockResolvedValue(Response.json(grade));

  const result = await assess(plan, answers, signal);

  expect(result).toEqual(grade);
  expect(result.items.every((item) => !("answer" in item))).toBe(true);
});

test("somente o código explícito de ausência distingue uma aula sem instrumento", async () => {
  const { NoAssessment } = await import("../../src/pages/learn/mastery/transport/http");
  const send = spyOn(globalThis, "fetch");

  for (const status of [500, 404]) {
    send.mockResolvedValue(Response.json({ error: { code: "NOT_FOUND" } }, { status }));
    await expect(assessment(id, signal)).rejects.not.toBeInstanceOf(NoAssessment);
  }

  send.mockResolvedValue(
    Response.json({ error: { code: "NO_ASSESSMENT" } }, { status: 404 }),
  );
  await expect(assessment(id, signal)).rejects.toBeInstanceOf(NoAssessment);
});
