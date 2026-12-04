import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { SavedQuestions } from "../../src/pages/learn/study/exam/origin";
import { examples } from "../../src/pages/learn/study/plan/sections";
import { study } from "../study";
import { reference } from "./index";

const example = study.examples[0];

if (!example) {
  throw new Error("Faltou a adaptação na aula de teste.");
}

const base = { examples: [], concept: null, unit: null, guided: null };

test("somente adaptações editoriais com origem entram no cartão da aula", () => {
  expect(examples({ ...base, bankExamples: [reference] }, null, [])).toEqual([]);
  expect(
    examples(
      { ...base, examples: [{ ...example, board: "", questionId: null }] },
      null,
      [],
    ),
  ).toEqual([]);
});

test("a adaptação apresenta o novo problema e mantém a resolução recolhida", () => {
  const [part] = examples({ ...base, examples: [example, example] }, null, []);
  const html = renderToStaticMarkup(<MemoryRouter>{part?.content}</MemoryRouter>);
  const [initial, solution] = html.split('<details class="exampleSolution">');

  expect(part?.title).toBe("Exemplo adaptado de vestibular");
  expect(initial).toContain("Sortear outro exemplo");
  expect(initial).toContain('href="/questoes/questao"');
  expect(initial).toContain("Unesp 2016 · Questão 12");
  expect(initial).toContain("Questão de origem");
  expect(initial).toContain("Uma carta do vale.");
  expect(initial).toContain("Arquivo público");
  expect(initial).toContain("Qual a escala?");
  expect(initial).toContain("Observe a régua.");
  expect(initial).not.toContain("Escala de um metro.");
  expect(solution).toContain("Conte as marcas.");
  expect(solution).toContain("Escala de um metro.");
  expect(solution).toContain("Duas marcas.");
});

test("a origem permanece legível sem link publicado e pode ser lida sem roteador", () => {
  const offline = (id: string | null) => {
    const [part] = examples(
      {
        ...base,
        examples: [{ ...example, questionId: id }],
      },
      null,
      [],
    );

    return renderToStaticMarkup(part?.content);
  };
  const independent = offline(null);

  expect(independent).toContain("Unesp 2016 · Questão 12");
  expect(independent).not.toContain("href=");
  expect(offline(reference.questionId)).toContain(
    `href="/questoes/${reference.questionId}"`,
  );
});

test("alternativas de leitura e crédito da adaptação preservam sua ordem", () => {
  const item = {
    ...example,
    support: "Crônica\n\nUma história contextualizada.",
    credit: "([i]Dicionário de comunicação[/i], 1978.)",
    prompt: "Qual seria o foco da reportagem?\nA) O acontecimento.\nB) O julgamento.",
    answerParts: [],
    answer: "O acontecimento.",
  };
  const [part] = examples({ ...base, examples: [item] }, null, []);
  const html = renderToStaticMarkup(part?.content);

  expect(html).toContain('class="documentTitle">Crônica');
  expect(html).toContain("<em>Dicionário de comunicação</em>, 1978.)");
  expect(html).toContain('class="exampleOptions"');
  expect(html).toContain("<li>O julgamento.</li>");
  expect(html).not.toContain('type="radio"');
});

test("a cópia sem rede remete apenas à questão que está dentro do mesmo pacote", () => {
  const [part] = examples({ ...base, examples: [example] }, null, []);
  const render = (ids: string[]) =>
    renderToStaticMarkup(
      <SavedQuestions value={new Set(ids)}>{part?.content}</SavedQuestions>,
    );

  expect(render(["questao"])).toContain('href="#questao-questao"');
  expect(render([])).not.toContain("href=");
});

test("as duas perguntas da adaptação usam alíneas e preservam a lista da resposta", () => {
  const item = {
    ...example,
    prompt: "Que fração do prêmio coube a cada vencedor?\n\nQuantos reais recebeu?",
    answerParts: ["Um oitavo.", "Sessenta reais."],
  };
  const [part] = examples({ ...base, examples: [item] }, null, []);
  const html = renderToStaticMarkup(part?.content);

  expect(html).toContain('class="promptSubitems"');
  expect(html).toContain('<dt>a</dt><dd><p class="paragraph question">Que fração');
  expect(html).toContain('<dt>b</dt><dd><p class="paragraph question">Quantos reais');
  expect(html).toContain('<ol type="a"><li>Um oitavo.</li>');
});

test("a fonte prioriza a questão pública e conserva o PDF com a página da prova", () => {
  const sourceUrl =
    "https://www.fuvest.br/wp-content/uploads/fuvest_2012_1fase_prova_V.pdf#page=15";
  const render = (questionId: string | null, source = sourceUrl) => {
    const item = { ...example, sourceUrl: source, questionId };
    const [part] = examples({ ...base, examples: [item] }, null, []);

    return renderToStaticMarkup(part?.content);
  };

  expect(render(null)).toContain(`class="citationLink" href="${sourceUrl}"`);
  expect(render(null)).toContain("Questão de origem · PDF da prova");
  expect(render(reference.questionId)).toContain(
    `href="/questoes/${reference.questionId}"`,
  );
  expect(render(null, "javascript:alert(1)")).not.toContain("href=");
});
