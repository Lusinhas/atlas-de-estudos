import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";
import { Booklet } from "../../src/pages/writing/booklet";

const para = (text: string): ContentBlock => ({
  type: "paragraph",
  role: "body",
  text,
});
const title = (text: string): ContentBlock => ({ type: "heading", level: 3, text });

test("o caderno reúne a epígrafe, o tema e as condições do comando impresso", () => {
  const blocks: ContentBlock[] = [
    title("Apresentação do caderno"),
    para("Uma apresentação da obra."),
    title("Texto 1"),
    title("Capítulo IV — UMA TEORIA NOVA"),
    { type: "quote", text: "O alienista explicou sua ideia." },
    { type: "source", text: "Machado de Assis, O Alienista." },
    title("PRODUÇÃO DE TEXTO"),
    { type: "quote", text: "Contratava-se um homem." },
    { type: "source", text: "(Texto 1, linhas 48 a 60)" },
    {
      type: "paragraph",
      role: "question",
      text: "Redija sobre a liberdade de escolha.",
    },
    para("Em sua escrita, atente para as seguintes considerações:"),
    {
      type: "subitems",
      items: [
        { label: "1", blocks: [para("Privilegie a norma culta.")] },
        { label: "2", blocks: [para("Observe o limite de linhas.")] },
      ],
    },
  ];
  const html = renderToStaticMarkup(<Booklet blocks={blocks} assets={[]} />);
  const assignment = html.slice(html.indexOf('class="bookletAssignment"'));

  expect(html).toContain('class="bookletPassage" open=""');
  expect(html.indexOf("Machado de Assis")).toBeLessThan(
    html.indexOf("PRODUÇÃO DE TEXTO"),
  );
  expect(assignment).toContain("Contratava-se um homem.");
  expect(assignment).toContain("(Texto 1, linhas 48 a 60)");
  expect(assignment).toContain("liberdade de escolha.");
  expect(assignment).toContain('<ol type="1" class="bookletRules">');
  expect(assignment).toContain('value="2" data-marker="2."');
  expect(assignment).not.toContain("Orientação de escrita");
});

test("as instruções do ITA conservam critérios alfabéticos e avisos no mesmo conjunto", () => {
  const blocks: ContentBlock[] = [
    title("Instruções para redação"),
    para("Na avaliação de sua redação, serão considerados:"),
    {
      type: "subitems",
      items: [
        { label: "a)", blocks: [para("Clareza dos argumentos.")] },
        { label: "b)", blocks: [para("Coesão e coerência do texto.")] },
      ],
    },
    para(
      "Atenção: A Banca Examinadora aceitará qualquer posicionamento ideológico do candidato.",
    ),
  ];
  const html = renderToStaticMarkup(<Booklet blocks={blocks} assets={[]} />);

  expect(html).toContain('class="bookletAssignment"');
  expect(html).toContain('<ol type="a" class="bookletRules">');
  expect(html.indexOf("Coesão e coerência")).toBeLessThan(html.indexOf("A Banca"));
  expect(html).toContain("A Banca Examinadora");
});
