import { expect, test } from "bun:test";

import { body, heading, renderTheory } from "./index";

test("a unit guide keeps its lead, each topic's paragraphs and the glossary in order", () => {
  const { html, list } = renderTheory(
    [
      { type: "paragraph", role: "lead", text: "A célula é a unidade estrutural." },
      heading("Superfície, volume e distância"),
      body("O volume corresponde ao espaço ocupado."),
      body("A distância afeta o transporte."),
      heading("Bicamada e transporte passivo"),
      body("Os fosfolipídios se organizam em duas camadas."),
      { type: "table", headers: ["Termo", "Definição"], rows: [["ATP", "Energia"]] },
      body("Considere duas células."),
    ],
    "unit",
  );

  expect(list.match(/<li>/g)).toHaveLength(2);
  expect(list).toContain("A distância afeta o transporte.");
  expect(list).toContain('id="aula-secao-5"');
  expect(html.indexOf("A célula é")).toBeLessThan(html.indexOf(list));
  expect(html.indexOf("<table")).toBeGreaterThan(html.indexOf("</ul>"));
  expect(html).toContain("Considere duas células.");
});

test("strategies group the rules only and preserve the separate reasoning and example", () => {
  const { html, list } = renderTheory(
    [
      heading("Reformular o comando"),
      body("Transforme o comando numa pergunta."),
      heading("Delimitar a fonte"),
      body("Procure a resposta no trecho indicado."),
      heading("O que contaria como resposta?"),
      body("Localizar o nome da medida resolve só parte da leitura."),
      heading("A medida citada pela autora"),
      body("Justifique a relação."),
      { type: "paragraph", role: "question", text: "Qual é a causa da mudança?" },
      { type: "callout", tone: "success", title: "Resposta", text: "Os novos turnos." },
    ],
    "strategy",
  );

  expect(html).toContain('id="resumo-da-aula"');
  expect(html).toContain("Como aplicar");
  expect(list.match(/<li>/g)).toHaveLength(2);
  expect(list).toContain('id="aula-secao-1"');
  expect(list).toContain("Delimitar a fonte");
  expect(list).not.toContain("O que contaria como resposta?");
  expect(html.indexOf("O que contaria")).toBeGreaterThan(html.indexOf("</ul>"));
  expect(html).toContain("A medida citada pela autora");
  expect(html).not.toContain("Qual é a causa da mudança?");
  expect(html).not.toContain("Os novos turnos.");
});
