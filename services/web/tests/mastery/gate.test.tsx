import { expect, test } from "bun:test";
import type { NotebookEntry } from "@atlas/notebook";
import { QuickGate } from "../../src/pages/learn/mastery";
import {
  masteryId,
  matches,
  proof,
} from "../../src/pages/learn/mastery/access/evidence";
import { modeOf } from "../../src/pages/learn/reader/navigation";
import { emptyViews } from "../interaction";
import { renderRoute } from "../render/route";
import { href, id, passed, plan } from "./index";

const empty = { checked: false, read: false, mastered: false, error: false };
const retry = () => {};

function screen(state: typeof empty) {
  const element = (
    <QuickGate {...state} retry={retry} href={href}>
      <article>Resumo já liberado</article>
    </QuickGate>
  );

  return renderRoute({ path: href, element }, `${href}?modo=rapida`);
}

test("a direct quick URL never renders the review while local progress is unknown", async () => {
  const html = await screen(empty);

  expect(html).toContain("Consultando seu progresso");
  expect(html).not.toContain("Resumo já liberado");
  expect(html).not.toContain("Marcar aula como concluída");
  expect(html).toContain(`href="${href}?modo=exercicios#verificacao"`);
  expect(modeOf("exercicios", { ...emptyViews, exercicios: [] })).toBe("exercicios");
});

test("the quick review requires both reading and a passed assessment for this lesson", async () => {
  for (const state of [
    { read: true, mastered: false },
    { read: false, mastered: true },
    { read: true, mastered: true, error: true },
  ]) {
    const html = await screen({ ...empty, checked: true, ...state });

    expect(html).toContain("Liberar a Aula rápida");
    expect(html).not.toContain("Resumo já liberado");
  }

  const open = await screen({ ...empty, checked: true, read: true, mastered: true });
  expect(open).toContain("Resumo já liberado");
  expect(open).not.toContain("Fazer a verificação");
});

test("only a passed correction with all three distinct current items provides mastery", () => {
  const entry: NotebookEntry = {
    collection: "setting",
    recordId: masteryId(id),
    updatedAt: "2026-12-01",
    value: { assessment: passed },
  };

  expect(matches(plan, proof(id, entry))).toBe(true);
  expect(matches({ ...plan, version: "publicada-depois" }, proof(id, entry))).toBe(
    false,
  );
  expect(matches({ ...plan, lessonId: "outra" }, passed)).toBe(false);
  expect(
    matches(
      { ...plan, items: plan.items.map((item) => ({ ...item, id: `${item.id}2` })) },
      passed,
    ),
  ).toBe(false);

  for (const record of [
    { ...passed, correct: 1, passed: false },
    { ...passed, items: passed.items.slice(0, 2) },
    { completedAt: "2026-12-01", correct: true, selfAssessment: "correct" },
  ]) {
    expect(proof(id, { ...entry, value: { assessment: record } })).toBeUndefined();
  }
});
