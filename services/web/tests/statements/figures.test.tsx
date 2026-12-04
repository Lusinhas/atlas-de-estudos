import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";
import { Material } from "../../src/ui/material";
import { FigurePreview, QuestionFigureExam } from "../../src/ui/material/media/frame";
import { question } from "../bank";

test("a figura do enunciado limpa a legenda antiga e conserva o crédito", () => {
  const institution = { name: "Unicamp", shortName: "Unicamp", slug: "unicamp" };
  const exam = { ...question.exam, year: 2005, institution };
  const blocks: ContentBlock[] = [
    {
      type: "figure",
      layout: "wide",
      asset: { key: "media/salto.webp", alt: "Gráfico do salto" },
    },
  ];
  const assets = [
    {
      key: "media/salto.webp",
      url: "/caderno/sem-rede/salto.webp",
      caption:
        "Deslocamento vertical do centro de gravidade em função do tempo · Unicamp 2005",
      credit: "Laboratório de biomecânica",
      width: 740,
      height: 620,
    },
  ];
  const render = (preview: boolean) =>
    renderToStaticMarkup(
      <QuestionFigureExam value={exam}>
        <FigurePreview value={preview}>
          <Material blocks={blocks} assets={assets} />
        </FigurePreview>
      </QuestionFigureExam>,
    );

  expect(render(true)).toContain("tempo · Laboratório de biomecânica</figcaption>");
  expect(render(true)).not.toContain("Unicamp 2005");
  expect(render(true)).toContain(
    'class="figurePreview" href="/caderno/sem-rede/salto.webp"',
  );
  expect(render(false)).not.toContain('class="figurePreview"');
});
