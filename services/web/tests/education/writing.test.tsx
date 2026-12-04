import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { workshopModel } from "../../src/pages/pilots/workshop";
import { marked, revision } from "../../src/pages/pilots/workshop/text";
import { Compare } from "../../src/pages/pilots/workshop/view/compare";

test("the two Enem proposals use distinct annotated models and transfer prompts", () => {
  const health = workshopModel("prova-enem-2026-regular-redacao-1");
  const age = workshopModel("prova-enem-2025-regular-redacao-1");

  expect(health?.comment).toBeTruthy();
  expect(age?.comment).toBeTruthy();
  expect(health?.transfer).not.toBe(age?.transfer);
  expect(workshopModel("famema-2027")).toBeUndefined();
});

test("marks must come from distinct passages of the original and both drafts survive", () => {
  const source = "Transporte é acesso. Uma linha noturna atende trabalhadores.";
  const draft = revision({
    original: source,
    second: "Quem sai à noite precisa de ônibus.",
  });

  expect(marked(source, "Transporte é acesso.", "Uma linha noturna")).toBe(true);
  expect(marked(source, "Inexistente", "Uma linha")).toBe(false);
  expect(marked(source, "Uma linha", "Uma linha")).toBe(false);

  const html = renderToStaticMarkup(
    <Compare original={draft.original} second={draft.second} />,
  );
  expect(html).toContain(source);
  expect(html).toContain(draft.second);
});
