import { expect, test } from "bun:test";
import { question } from "../bank";
import { renderQuestionCard } from "./index";

test("a question without a topic leads with the prompt in its language", () => {
  const html = renderQuestionCard({
    number: 23,
    exam: {
      ...question.exam,
      year: 2027,
      institution: { slug: "uerj", name: "UERJ", shortName: "UERJ" },
      booklet: "2º Exame de Qualificação · Espanhol",
    },
    subject: {
      id: question.id,
      slug: "espanhol",
      name: "Espanhol",
      area: "linguagens",
    },
    statementPreview: "¿Qué significa esta expresión?",
  });

  expect(html).toContain("<h3>¿Qué significa esta expresión?</h3>");
  expect(html).toContain("<span>2º Exame de Qualificação</span>");
  expect(html).toContain("<span>Questão 23</span>");
  expect(html.match(/Espanhol/gu)).toHaveLength(1);
  expect(html).toContain(
    "<span>Espanhol</span><span>Objetiva</span><span>Com resolução</span>",
  );
});

test("topics, missing text and mathematical prompts keep a meaningful heading", () => {
  const topic = { id: question.id, slug: "narrador", name: "Narrador" };
  const named = renderQuestionCard({ topic });
  const empty = renderQuestionCard({ statementPreview: " ", hasSolution: false });
  const formula = renderQuestionCard({ statementPreview: "Determine \\(x^2\\)." });

  expect(named).toContain("<h3>Narrador</h3>");
  expect(named).toContain("<span>Questão 2</span>");
  expect(empty).toContain("<h3>Questão 2</h3>");
  expect(empty.match(/Questão 2/gu)).toHaveLength(1);
  expect(empty).not.toContain("Com resolução");
  expect(formula.match(/<h3>[\s\S]*?<\/h3>/u)?.[0]).toContain('class="katex"');
});
