import { expect, test } from "bun:test";

import { documentLabel } from "../../src/pages/practice/booklet/document";
import Question from "../../src/pages/practice/question/screen";
import { renderRoute } from "../render";
import { question } from "./index";

test("staff edit and exam links share the booklet button; visitors see only the exam", async () => {
  const path = `/questoes/${question.id}`;
  const route = {
    path: "/questoes/:id",
    loader: () => ({ ...question, sourceUrl: "https://example.org/prova.pdf" }),
    Component: Question,
  };

  for (const editor of [false, true]) {
    const root = { id: "root", loader: () => ({ editor }), children: [route] };
    const html = await renderRoute(root, path);
    const aside = html.split('class="examBookmark"')[1] ?? "";
    const links = Array.from(aside.matchAll(/<a\s[^>]*>/gu), ([anchor]) => [
      anchor,
      anchor.match(/class="([^"]+)"/u)?.[1],
      anchor.match(/href="([^"]+)"/u)?.[1],
    ]);

    expect(links).toHaveLength(editor ? 3 : 2);
    expect(links[0]?.[2]).toContain("/provas/fuvest/2026?caderno=");
    expect(links[0]?.[1]?.trim()).toBe("button light compact");

    expect(links[1]?.[2]).toBe("https://example.org/prova.pdf");
    expect(aside).toContain("Abrir PDF da prova");
    expect(html.match(/href="https:\/\/example.org\/prova.pdf"/gu)).toHaveLength(1);
    expect(html).not.toContain("Fonte da prova");

    if (editor) {
      expect(links[2]?.[1]).toBe(links[0]?.[1]);
      expect(links[2]?.[2]).toBe(`/admin/questoes?id=${question.id}`);
      expect(aside).toContain("Editar conteúdo");
    } else {
      expect(aside).not.toContain("Editar conteúdo");
    }
  }
});

test("only partial booklets describe their coverage against the original edition", async () => {
  const { partialCoverage } = await import("../../src/pages/practice/exam/coverage");
  const note =
    "Seção integral de Matemática do caderno multidisciplinar: questões 17–32.";
  const summary = "16 de 64 questões disponíveis.";

  expect(
    partialCoverage({
      metadata: {
        totalOriginal: 64,
        questionCount: 16,
        nativeCoverage: note,
        includedRange: [17, 32],
      },
      questionCount: 16,
    }),
  ).toBe(`${summary} ${note}`);
  expect(
    partialCoverage({
      metadata: { originalQuestionCount: "64", includedRange: [17, 32] },
      questionCount: 16,
    }),
  ).toBe(`${summary} Questões 17 a 32.`);
  expect(
    partialCoverage({
      metadata: { totalOriginal: 64, questionCount: 15, nativeCoverage: note },
      questionCount: 16,
    }),
  ).toBe(summary);
  expect(
    partialCoverage({ metadata: { totalOriginal: 64 }, questionCount: 64 }),
  ).toBeUndefined();
  expect(partialCoverage({ metadata: {}, questionCount: 16 })).toBeUndefined();
});

test("the external document action names the format supplied by the examination", () => {
  expect(documentLabel("https://example.org/arquivo.RAR")).toBe(
    "Abrir arquivo da prova",
  );
  expect(documentLabel("https://example.org/arquivo.zip?versao=1")).toBe(
    "Abrir arquivo da prova",
  );
  expect(documentLabel("https://example.org/prova.pdf#page=17")).toBe(
    "Abrir PDF da prova",
  );
  expect(documentLabel("https://documento.vunesp.com.br/documento/stream/123")).toBe(
    "Abrir PDF da prova",
  );
  expect(documentLabel("https://www.cops.uel.br/v2/download.php?Acesso=123")).toBe(
    "Abrir PDF da prova",
  );
  expect(documentLabel("https://example.org/processo-seletivo/")).toBe(
    "Consultar prova original",
  );
});

test("o detalhe parcial omite o aviso antigo de completude e conserva a nota editorial", async () => {
  const { partialCoverage } = await import("../../src/pages/practice/exam/coverage");
  const legacy =
    "Bloco disciplinar completo, com 3 questões discursivas e expectativa de resposta da Cops no mesmo documento.";
  const note = "A questão disponível utiliza o texto-base da primeira página.";
  const booklet = (nativeCoverage: string) => ({
    metadata: { totalOriginal: 3, nativeCoverage },
    questionCount: 1,
  });

  expect(partialCoverage(booklet(legacy))).toBe("1 de 3 questões disponíveis.");
  expect(partialCoverage(booklet(note))).toBe(`1 de 3 questões disponíveis. ${note}`);
  expect(partialCoverage(booklet(`${legacy} ${note}`))).toBe(
    `1 de 3 questões disponíveis. ${note}`,
  );
});
