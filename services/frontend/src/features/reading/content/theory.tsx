import { Formulas, Terms } from "~/features/reading/materials";
import type { Reading } from "~/features/reading/publication";
import { ProsePage, readingPages } from "~/features/reading/sections";
import { RichText } from "~/ui/content";
import { AtlasIcon } from "~/ui/elements";
import { partition } from "./chapters";

export function Theory({ data }: { data: Reading }) {
  const { lesson, study } = data;
  const chapters = partition(lesson.content ?? [], study.fractionModel?.caption).theory;
  const { main, additional, rows } = readingPages(chapters, study.concept);
  const polynomial = lesson.urlSlug === "polinomios-multiplicidade-e-raizes-complexas";
  const division = chapters.find((c) =>
    c.blocks.some((b) => typeof b.text === "string" && b.text.includes("quociente")),
  );

  const polynomialId = polynomial ? (division ?? chapters[0])?.id : undefined;
  const render = (page: (typeof main)[number]) => (
    <ProsePage
      key={page.chapters[0].id}
      page={page}
      study={study}
      polynomial={polynomialId}
    />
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
      {main.map(render)}
      <Formulas study={study} />
      {study.concept && (
        <section id="materia-em-detalhe" className="st-paper st-concept">
          <span id="conceito-da-aula" />
          <h2>
            <AtlasIcon name="lesson" size={31} />O assunto em detalhes
          </h2>
          <RichText value={study.concept.definition} />
          {rows?.map((s) => (
            <section key={s.title}>
              <h3>{s.title}</h3>
              <RichText value={s.text} />
            </section>
          ))}
        </section>
      )}
      {additional.map(render)}
      {!!study.unit?.terms?.length && (
        <section id="conceitos-da-unidade" className="st-paper st-concept">
          <h2>
            <AtlasIcon name="notebook" size={31} />
            Conceitos da unidade
          </h2>
          <Terms pairs={study.unit.terms} />
        </section>
      )}
    </>
  );
}
