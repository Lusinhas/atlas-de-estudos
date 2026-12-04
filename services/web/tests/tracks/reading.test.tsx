import { expect, test } from "bun:test";

import Track from "../../src/pages/learn/track/screen";
import { renderRoute } from "../render";
import { track } from "./index";

test("a discipline track shows one row per activity with independent navigation and completion", async () => {
  const html = await renderRoute(
    { path: "/treinos/:slug", Component: Track, loader: () => track },
    "/treinos/mapas?etapa=ler",
  );
  const rows = [...html.matchAll(/class="trackActivities"[^>]*>[\s\S]*?<\/ol>/gu)]
    .map((match) => match[0])
    .join("");

  expect(html).toContain('data-siblings="stages"');
  expect(html).toContain("0 de 3 atividades");
  expect(html).toContain('<span class="trackAmount"><b>3</b> atividades</span>');
  expect(html).toContain("Questões de vestibular");
  expect(html).toContain('id="grupo-essays">Redações</h3>');
  expect(rows.match(/<li[\s>]/gu)).toHaveLength(3);
  expect(rows.match(/<\/a><button /gu)).toHaveLength(3);
  expect(rows).toContain('href="/aulas/geografia/mapa"');
  expect(rows).toContain('href="/questoes/q"');
  expect(rows).toContain('href="/redacoes/redacao"');
  expect(rows).toContain("Compare as medidas.");
});

test("o exercício da mesma leitura abre a aba correta com conclusão independente", async () => {
  const [stage] = track.stages;
  const reading = stage?.items[0];

  if (!stage || !reading) {
    throw new Error("Faltou uma atividade no treino de teste.");
  }

  const practice = {
    ...reading,
    id: "pratica",
    note: "Exercício do Atlas",
    position: 1,
  };
  const data = {
    ...track,
    stages: [
      {
        ...stage,
        description: `Etapa até ${reading.lesson?.title}.`,
        items: [reading, practice],
      },
    ],
  };
  const html = await renderRoute(
    { path: "/treinos/:slug", Component: Track, loader: () => data },
    "/treinos/mapas",
  );

  expect(html).toContain('href="/aulas/geografia/mapa?modo=exercicios"');
  expect(html).toContain("Exercícios do Atlas");
  expect(html).not.toContain('id="grupo-questions"');
  expect(html).not.toContain("Etapa até");
});
