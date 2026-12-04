import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Material } from "../../src/ui/material";
import { AnswerText } from "../../src/ui/material/enumeration/classification";
import { romanItems } from "../../src/ui/material/enumeration/roman";

test("a cena da biblioteca conserva as falas e tem três itens romanos em um cartão", () => {
  const text =
    "Uma biblioteca reabre aos sábados. I. “A biblioteca abrirá às 9h.” II. “O menino [i]devolveu[/i] o livro.” III. “Traga seu cartão.”";
  const html = renderToStaticMarkup(
    <Material blocks={[{ type: "paragraph", role: "lead", text }]} />,
  );
  expect(html).toContain('class="paragraph lead" data-enumerated="roman"');
  expect(html).toContain('<p>Uma biblioteca reabre aos sábados.</p><ol type="I">');
  expect(html.match(/<li>/gu)?.length).toBe(3);
  expect(html).toContain("<em>devolveu</em>");
  expect(html).toContain("“Traga seu cartão.”</li>");
});

test("nomes, séculos, marcas dentro de citações, números isolados ou séries descontínuas não são listas", () => {
  for (const text of [
    "Dom Pedro I. Depois veio Dom Pedro II.",
    "Compare os séculos I e II. Qual ocorreu antes?",
    "Leia as seções I. e II. do índice.",
    "A fala era “I. Comece. II. Termine.” e a leitura prosseguiu.",
    "Caso I. Ninguém respondeu.",
    "I. Primeira afirmação. III. Última afirmação.",
    String.raw`Compare \(I.\) e \(II.\).`,
  ]) {
    expect(romanItems(text)).toBeUndefined();
  }
});

test("a instrução que sucede a última citação continua fora da lista", () => {
  const text = "I) “Quero ler.”\nII) “Quero escrever.” Qual é o verbo de cada fala?";
  const html = renderToStaticMarkup(
    <Material blocks={[{ type: "paragraph", role: "question", text }]} />,
  );
  expect(html).toContain("</ol><p>Qual é o verbo de cada fala?</p>");
});

test("as classificações explícitas da resposta mantêm o comentário conclusivo", () => {
  const html = renderToStaticMarkup(
    <AnswerText text="I informa. II comenta. III convida. Os três textos tratam da biblioteca." />,
  );

  expect(html).toContain("<dt>II</dt><dd>comenta.</dd>");
  expect(html).toContain("</dl><p>Os três textos tratam da biblioteca.</p>");
  expect(
    renderToStaticMarkup(<AnswerText text="Apenas I e III estão corretas." />),
  ).not.toContain("<dl");
});
