import { Formulas, Terms } from "~/features/study/reader/materials";
import { Polynomial } from "~/features/study/reader/pilots/polynomial";
import type { Reading } from "~/features/study/reader/publication";
import { RichText } from "~/ui/content";
import { partition } from "./chapters";
import { Fractions, Guided } from "./models";

export function Theory({ data }: { data: Reading }) {
  const { lesson, study } = data;
  const chapters = partition(lesson.content ?? []).theory;
  const strategy = lesson.course?.slug === "estrategias-de-prova";
  const polynomial = lesson.urlSlug === "polinomios-multiplicidade-e-raizes-complexas";
  const division = chapters.find((c) =>
    c.blocks.some((b) => typeof b.text === "string" && b.text.includes("quociente")),
  );
  return (
    <>
      <article className="st-paper st-prose">
        {strategy && <h2>Como aplicar</h2>}
        {!chapters.length && (
          <>
            <h2>Leitura da aula</h2>
            <RichText value={lesson.excerpt} />
            <p>A leitura completa desta aula ainda não está disponível.</p>
          </>
        )}
        {chapters.map((c, i) => (
          <section key={c.id} id={c.id}>
            {i === 0 && !strategy ? <h2>{c.title}</h2> : <h3>{c.title}</h3>}
            <RichText value={c.blocks} />
            {polynomial && c === (division ?? chapters[0]) && <Polynomial />}
            {i === 0 && study.fractionModel && (
              <Fractions model={study.fractionModel} />
            )}
          </section>
        ))}
      </article>
      {study.guided && <Guided model={study.guided} />}
      <Formulas study={study} />
      {study.concept && (
        <section className="st-paper">
          <h2>O assunto em detalhes</h2>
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
        <section className="st-paper">
          <h2>Conceitos da unidade</h2>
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
      <Sources data={data} />
    </>
  );
}

function Sources({ data }: { data: Reading }) {
  const sources =
    data.lesson.content?.filter(
      (b) =>
        b.type === "source" && typeof b.url === "string" && /^https?:\/\//i.test(b.url),
    ) ?? [];
  const links = new Map(sources.map((s) => [s.url, s]));
  return links.size ? (
    <details className="st-box st-summary">
      <summary>Fontes da aula</summary>
      {Array.from(links.values()).map((s) => (
        <a href={s.url} key={s.url} rel="noreferrer" target="_blank">
          {s.text} ↗
        </a>
      ))}
    </details>
  ) : null;
}
