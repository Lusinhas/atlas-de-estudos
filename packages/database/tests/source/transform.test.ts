import { expect, test } from "bun:test";
import { digest, questionText } from "../../src/source";

test("checksum depende do conteúdo e preserva a ordem das listas", () => {
  expect(digest({ b: 2, a: { x: 1, y: 2 } })).toBe(digest({ a: { y: 2, x: 1 }, b: 2 }));
  expect(digest(["a", "b"])).not.toBe(digest(["b", "a"]));
});

test("pesquisa inclui os blocos, o contexto e as alternativas", () => {
  const text = questionText({
    statement: [{ type: "paragraph", role: "question", text: "Qual capital?" }],
    context: [{ type: "list", ordered: false, items: ["América", "do Sul"] }],
    choices: [
      {
        letter: "A",
        position: 0,
        content: [{ type: "heading", level: 3, text: "Brasília" }],
      },
    ],
  });

  expect(text).toBe("Qual capital? América do Sul Brasília");
});
