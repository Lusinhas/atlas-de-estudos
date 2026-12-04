import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { TrainingCard } from "../../src/pages/pilots/challenge/exercise/card";
import { Actions, Progress } from "../../src/pages/pilots/challenge/presentation";
import { Button } from "../../src/ui";
import { renderRoute } from "../render";
import { id, plan } from "./index";

test("the heading counts persisted answers for the three current items", () => {
  const challenge = {
    id,
    lessonId: plan.lessonId,
    title: "Leitura de uma carta",
    version: plan.version,
    itemIds: plan.items.map((item) => item.id),
    answers: { voz: "A", anterior: "B" },
  };
  const html = renderToStaticMarkup(<Progress challenge={challenge} />);

  expect(html).toContain("Treino surpresa");
  expect(html).toContain("1 de 3");
  expect(html).toContain("Dois acertos liberam a disciplina.");
  expect(html).toContain('max="3" value="1"');
});

test("each card uses a separate radio group and the normal selectable choice rows", () => {
  const html = renderToStaticMarkup(
    plan.items.map((item, index) => (
      <TrainingCard
        key={item.id}
        item={item}
        index={index}
        total={3}
        busy={false}
        value={index === 1 ? "B" : undefined}
        select={() => {}}
      />
    )),
  );
  const names = Array.from(
    html.matchAll(/type="radio"[^>]*name="([^"]+)"/gu),
    (m) => m[1],
  );

  expect(html.match(/class="trainingCard attemptForm"/gu)).toHaveLength(3);
  expect(html.match(/<label class="choice selected"/gu)).toHaveLength(1);
  expect(new Set(names).size).toBe(3);
  expect(names).toHaveLength(9);
  expect(html).toContain("Quem narra a cena?");
  expect(html).not.toContain("Gabarito");
});

test("the footer groups the primary correction and the library exit", async () => {
  const element = (
    <Actions>
      <Button disabled>Corrigir treino surpresa</Button>
    </Actions>
  );
  const html = await renderRoute({ path: "/treinos", element }, "/treinos");
  const footer = html.match(/class="trainingActions">([\s\S]*?)<\/div>/u)?.[1];

  expect(footer).toContain("Corrigir treino surpresa");
  expect(footer).toContain('href="/aulas"');
  expect(footer).toContain("Voltar à biblioteca");
});
