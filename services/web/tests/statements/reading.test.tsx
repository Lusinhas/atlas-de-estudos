import { expect, test } from "bun:test";

import Question from "../../src/pages/practice/question/screen";
import { questionStatement } from "../../src/ui/material/statements";
import { question } from "../bank";
import { renderRoute } from "../render";
import { context, jump } from "./index";

test("the Unicamp 2005 jump retains both figures, the common instruction and items a–c", async () => {
  const blocks = questionStatement({ kind: "discursiva", statement: jump });
  const html = await renderRoute(
    {
      path: "/questoes/:id",
      loader: () => ({
        ...question,
        kind: "discursiva",
        statement: jump,
        context,
        choices: [],
      }),
      Component: Question,
    },
    `/questoes/${question.id}`,
  );
  const support = html.split('class="exerciseStatement"')[0];
  const list = html
    .split('<dl class="materialParts" data-lettered="true">')[1]
    ?.split("</dl>")[0];

  expect(blocks.map((block) => block.type)).toEqual([
    "paragraph",
    "figure",
    "paragraph",
    "subitems",
    "figure",
  ]);
  expect(blocks[0]).toBe(jump[0]);
  expect(blocks[1]).toBe(jump[1]);
  expect(blocks[2]).toHaveProperty("text", "De acordo com o gráfico");
  expect(blocks.at(-1)).toBe(jump.at(-1));
  expect(list?.match(/<dt>[abc]<\/dt>/gu)).toEqual([
    "<dt>a</dt>",
    "<dt>b</dt>",
    "<dt>c</dt>",
  ]);
  expect(list).toContain("A altura máxima atingida");
  expect(list).toContain("1,3 m.");
  expect(list).toContain("A velocidade vertical de saída do solo.");
  expect(html.indexOf("521974746f96c3bd2b4a340e.webp")).toBeLessThan(
    html.indexOf("De acordo"),
  );
  expect(html.indexOf("846b975ab874ddc739263d6c.webp")).toBeGreaterThan(
    html.indexOf("</dl>"),
  );
  expect(support).not.toContain("materialParts");
  expect(support).toContain("10 m/s<sup>2</sup>");
  expect(questionStatement({ kind: "discursiva", statement: blocks })).toBe(blocks);
});

test("a chamada do gráfico é projetada depois de agrupar os subitens impressos", () => {
  const item = { kind: "discursiva" as const, statement: jump };
  const result = questionStatement(item);

  expect(result[2]).toEqual({
    type: "paragraph",
    role: "body",
    text: "De acordo com o gráfico",
  });
  expect(jump[2]).toHaveProperty("text", "De acordo com o gráfico ao lado, determine:");
  expect(result[3]?.type).toBe("subitems");
});
