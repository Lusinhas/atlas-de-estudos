import { Link, useLocation, useParams } from "react-router";
import { Page, Section } from "../../../ui/styles";
import { Assessment } from "../assessment";
import {
  cover,
  firstText,
  identifier,
  object,
  route,
  segment,
  unwrapped,
  useResource,
} from "../data";
import { Material } from "../material";
import { Status } from "../ui";
import { Progress } from "./progress";

export function Lesson({ strategy = false }: { strategy?: boolean }) {
  const { course, lesson = "" } = useParams();
  const { pathname } = useLocation();
  const prefix = strategy ? "/strategies" : "/lessons";
  const path = course ? `${segment(course)}/${segment(lesson)}` : segment(lesson);
  const source = useResource(`${prefix}/${path}`);
  const data = source.data ?? {};
  const current = unwrapped(data, "lesson");
  const stage = object(data.stage);
  const study = object(data.study);
  const title = firstText(current.title, strategy ? "Estratégia de prova" : "Aula");
  const type = strategy ? "strategy" : "lesson";
  const image = cover(current);
  const previous = route(type, object(data.previous));
  const next = route(type, object(data.next));

  return (
    <Page
      title={title}
      description={firstText(current.subtitle, current.excerpt)}
      back={{
        href: strategy ? "/treinos/estrategias" : "/aulas",
        label: strategy ? "Estratégias" : "Biblioteca de aulas",
      }}
    >
      <Status source={source} />
      {source.data ? (
        <>
          <article className="study-reader">
            {stage.title ? (
              <p className="study-meta">{firstText(stage.title)}</p>
            ) : null}
            {image.url ? <img src={image.url} alt={image.alt} /> : null}
            <Material value={current.content ?? data.content} assets={data.assets} />
          </article>
          <Progress id={identifier(current.id)} title={title} href={pathname} />
          <Assessment lesson={identifier(current.id)} />
          <Study data={study} assets={data.assets} />
          {previous || next ? (
            <nav className="study-adjacent" aria-label="Leituras relacionadas">
              {previous ? (
                <Link to={previous}>
                  Voltar para{" "}
                  {firstText(object(data.previous).title, "a leitura anterior")}
                </Link>
              ) : null}
              {next ? (
                <Link to={next}>
                  Continuar para{" "}
                  {firstText(object(data.next).title, "a próxima leitura")}
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      ) : null}
    </Page>
  );
}

function Study({ data, assets }: { data: Record<string, unknown>; assets: unknown }) {
  const groups = [
    { title: "Introdução", value: data.introduction },
    { title: "Resumo e revisão", value: data.summary ?? data.review },
    { title: "Exercícios", value: data.exercises },
  ].filter(({ value }) => value);

  return groups.length ? (
    <Section title="Estudo da aula">
      <div className="study-reader">
        {groups.map(({ title, value }) => (
          <details key={title}>
            <summary>{title}</summary>
            <Material value={value} assets={assets} />
          </details>
        ))}
      </div>
    </Section>
  ) : null;
}
