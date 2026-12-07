import { partition } from "~/features/reading/content/chapters";
import { marginNotes } from "~/features/reading/margin";
import { Formulas, Terms } from "~/features/reading/materials";
import type { Reading } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Empty, Icon } from "~/ui/elements";
import { readingPages } from "./pages";
import { ProsePage } from "./prose";

export function Theory({ data }: { data: Reading }) {
  const { lesson, study } = data;
  const chapters = partition(lesson.content ?? [], study.fractionModel?.caption).theory;
  const { main, additional, rows } = readingPages(chapters, study.concept);
  const polynomial = lesson.urlSlug === "polinomios-multiplicidade-e-raizes-complexas";
  const division = chapters.find((c) =>
    c.blocks.some((b) => typeof b.text === "string" && b.text.includes("quociente")),
  );

  const polynomialId = polynomial ? (division ?? chapters[0])?.id : undefined;
  const margin = marginNotes(lesson);
  const render = (page: (typeof main)[number]) => (
    <ProsePage
      key={page.chapters[0].id}
      page={page}
      study={study}
      polynomial={polynomialId}
      margin={margin}
    />
  );

  return (
    <>
      {!chapters.length && (
        <Empty title="Leitura da aula">
          <RichText value={lesson.excerpt} />
          <p>A leitura completa desta aula ainda não está disponível.</p>
        </Empty>
      )}
      {main.map(render)}
      <Formulas study={study} />
      {study.concept && (
        <section id="materia-em-detalhe" className="st-panel st-paper">
          <span id="conceito-da-aula" />
          <header className="st-head">
            <h2>
              <Icon name="lesson" size={16} />O assunto em detalhes
            </h2>
          </header>
          <div className="st-concept-body">
            <RichText value={study.concept.definition} />
            {rows?.map((s) => (
              <section key={s.title}>
                <h3>{s.title}</h3>
                <RichText value={s.text} />
              </section>
            ))}
          </div>
        </section>
      )}
      {additional.map(render)}
      {!!study.unit?.terms?.length && (
        <section id="conceitos-da-unidade" className="st-panel st-paper">
          <header className="st-head">
            <h2>
              <Icon name="notebook" size={16} />
              Conceitos da unidade
            </h2>
          </header>
          <div className="st-concept-body">
            <Terms pairs={study.unit.terms} />
          </div>
        </section>
      )}
    </>
  );
}
