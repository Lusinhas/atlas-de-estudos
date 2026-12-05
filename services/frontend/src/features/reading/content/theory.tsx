import { Formulas, readingBlocks, Terms } from "~/features/reading/materials";
import { Polynomial } from "~/features/reading/pilots/polynomial";
import type { Reading } from "~/features/reading/publication";
import { Method } from "~/features/reading/sections";
import { groups } from "~/features/study/course";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";
import { partition } from "./chapters";
import { Fractions } from "./models";

export function Theory({ data }: { data: Reading }) {
  const { lesson, study } = data;
  const chapters = partition(lesson.content ?? [], study.fractionModel?.caption).theory;
  const pages = groups(chapters, (chapter) => String(chapter.group ?? 0));
  const polynomial = lesson.urlSlug === "polinomios-multiplicidade-e-raizes-complexas";
  const division = chapters.find((c) =>
    c.blocks.some((b) => typeof b.text === "string" && b.text.includes("quociente")),
  );

  return (
    <>
      {!chapters.length && (
        <article className="st-paper st-prose">
          <h2>Leitura da aula</h2>
          <RichText value={lesson.excerpt} />
          <p>A leitura completa desta aula ainda não está disponível.</p>
        </article>
      )}
      {pages.map(([key, parts], page) =>
        parts[0].title === "Como escolher o método" ? (
          <Method key={key} chapters={parts} />
        ) : (
          <article
            key={key}
            className="st-paper st-prose"
            data-introduction={page === 0 || undefined}
          >
            {parts.map((chapter, i) => {
              const Heading =
                i === 0 && page === 0 ? "h2" : chapter.level === 4 ? "h4" : "h3";

              return (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  data-lead={
                    i === 0 &&
                    (chapter.level === 2 ||
                      !chapter.blocks.length ||
                      parts.length === 1)
                      ? true
                      : undefined
                  }
                >
                  <Heading>{chapter.title}</Heading>
                  <RichText value={readingBlocks(chapter.blocks, study.formulaGuide)} />
                  {polynomial && chapter === (division ?? chapters[0]) && (
                    <Polynomial />
                  )}
                  {page === 0 && i === 0 && study.fractionModel && (
                    <Fractions model={study.fractionModel} />
                  )}
                </section>
              );
            })}
          </article>
        ),
      )}
      <Formulas study={study} />
      {study.concept && (
        <section id="materia-em-detalhe" className="st-paper st-concept">
          <span id="conceito-da-aula" />
          <h2>
            <Icon name="lesson" />O assunto em detalhes
          </h2>
          <RichText value={study.concept.definition} />
          {study.concept.sections.map((s) => (
            <section key={s.title}>
              <h3>{s.title}</h3>
              <RichText value={s.text} />
            </section>
          ))}
        </section>
      )}
      {!!study.unit?.terms?.length && (
        <section id="conceitos-da-unidade" className="st-paper st-concept">
          <h2>
            <Icon name="lesson" />
            Conceitos da unidade
          </h2>
          <Terms pairs={study.unit.terms} />
        </section>
      )}
      {study.application && (
        <a
          className="st-box st-listing"
          href={`/questoes/${study.application.questionId}`}
        >
          {study.application.title}
        </a>
      )}
    </>
  );
}
