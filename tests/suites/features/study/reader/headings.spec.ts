import { expect, type Locator } from "@playwright/test";
import { lesson } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

type Site = Parameters<Parameters<typeof test>[2]>[0]["site"];

const address = "/aulas/matematica/unidades";
const table = {
  type: "table",
  headers: ["Filósofo", "Arché"],
  rows: [
    ["Tales", "Água"],
    ["Anaxímenes", "Ar"],
  ],
};
const content = [
  { type: "heading", level: 3, text: "Do mito à razão" },
  { type: "paragraph", text: "A novidade foi exigir razões." },
  { type: "heading", level: 3, text: "Os filósofos de Mileto" },
  { type: "paragraph", text: "Cada um deu uma resposta diferente." },
  { ...table, caption: "A resposta de cada milésio" },
  { type: "paragraph", text: "Outra leitura aparece logo abaixo." },
  { type: "paragraph", text: "Compare as respostas na tabela." },
  { ...table, caption: "Outra comparação" },
  { type: "heading", level: 3, text: "Partes do argumento" },
  { type: "heading", level: 4, text: "A premissa" },
  { type: "paragraph", text: "A premissa é o ponto de partida." },
  { type: "heading", level: 4, text: "A conclusão" },
  { type: "paragraph", text: "A conclusão decorre das premissas." },
];

test("um subtítulo logo abaixo de um título fica tão perto quanto o texto", async ({
  page,
  site,
}) => {
  await publish(site, content);
  await page.goto(`${site.origin}${address}`);
  const stage = page.locator(".st-stage");
  const title = heading(stage, "Do mito à razão");
  const text = await gap(title, stage.getByText("A novidade foi exigir razões."));
  const caption = await gap(
    heading(stage, "Os filósofos de Mileto"),
    heading(stage, "A resposta de cada milésio"),
  );
  const subsection = await gap(
    heading(stage, "Partes do argumento"),
    heading(stage, "A premissa"),
  );
  const middle = await gap(
    stage.getByText("Outra leitura aparece logo abaixo."),
    heading(stage, "Outra comparação"),
  );
  const next = await gap(
    stage.getByText("A premissa é o ponto de partida."),
    heading(stage, "A conclusão"),
  );

  expect(caption).toBeLessThan(middle - 4);
  expect(subsection).toBeLessThan(next - 4);
  expect(Math.abs(caption - subsection)).toBeLessThanOrEqual(1);

  await publish(site, content.slice(8));
  await page.reload();
  const opening = await gap(
    heading(stage, "Partes do argumento"),
    heading(stage, "A premissa"),
  );

  expect(Math.abs(opening - text)).toBeLessThanOrEqual(1);
});

async function publish(site: Site, blocks: object[]) {
  const db = await site.host.getD1Database("DB", "atlas-backend");

  await db
    .prepare("UPDATE lessons SET content = ? WHERE id = ?")
    .bind(JSON.stringify(blocks), lesson)
    .run();
}

function heading(stage: Locator, name: string) {
  return stage.getByRole("heading", { name, exact: true });
}

async function gap(above: Locator, below: Locator) {
  const [top, bottom] = await Promise.all([above, below].map(edges));
  return bottom.top - top.bottom;
}

function edges(part: Locator) {
  return part.evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);
}
