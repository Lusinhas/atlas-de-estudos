import { useParams } from "react-router";
import { Page, Section } from "../../../ui/styles";
import { entries, firstText, identifier, object, segment, useResource } from "../data";
import { Results, Status } from "../ui";

export function Course() {
  const { course = "" } = useParams();
  const source = useResource(`/courses/${segment(course)}`);
  const info = object(source.data?.course);
  const stages = entries(source.data?.stages);
  const complements = entries(source.data?.complements);

  return (
    <Page
      title={firstText(info.title, "Curso por disciplina")}
      description={firstText(info.description)}
      back={{ href: "/aulas", label: "Biblioteca de aulas" }}
    >
      <Status
        source={source}
        empty={
          source.data && !stages.length && !complements.length
            ? "Não há leituras publicadas neste curso."
            : undefined
        }
      />
      {stages.length ? (
        <Section title="Etapas do curso">
          {stages.map((stage, index) => (
            <div className="study-stage" key={identifier(stage.id) || index}>
              <h3>{firstText(stage.title, `Etapa ${index + 1}`)}</h3>
              <p>{firstText(stage.description)}</p>
              <Results items={entries(stage.lessons)} type="lesson" />
            </div>
          ))}
        </Section>
      ) : null}
      {complements.length ? (
        <Section title="Leituras complementares">
          <Results items={complements} type="lesson" />
        </Section>
      ) : null}
    </Page>
  );
}
