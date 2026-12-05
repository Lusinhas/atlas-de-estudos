import { useParams } from "react-router";
import { Page, Section } from "../../../ui/styles";
import { entries, firstText, identifier, object, segment, useResource } from "../data";
import { Status } from "../ui";
import { Activity } from "./activity";

export function Track() {
  const { track = "" } = useParams();
  const source = useResource(`/training/${segment(track)}`);
  const current = object(source.data?.track);
  const stages = entries(source.data?.stages);

  return (
    <Page
      title={firstText(current.title, "Treino guiado")}
      description={firstText(current.description)}
      back={{ href: "/treinos", label: "Treinos guiados" }}
    >
      <Status
        source={source}
        empty={
          source.data && !stages.length
            ? "Nenhuma etapa publicada para este treino."
            : undefined
        }
      />
      {stages.length ? (
        <Section title="Etapas do treino">
          {stages.map((stage, index) => (
            <section className="study-stage" key={identifier(stage.id) || index}>
              <h3>{firstText(stage.title, `Etapa ${index + 1}`)}</h3>
              {stage.description ? <p>{firstText(stage.description)}</p> : null}
              {entries(stage.items).length ? (
                <ol>
                  {entries(stage.items).map((item, i) => (
                    <Activity item={item} key={identifier(item.id) || i} />
                  ))}
                </ol>
              ) : (
                <p>Nenhuma atividade publicada nesta etapa.</p>
              )}
            </section>
          ))}
        </Section>
      ) : null}
    </Page>
  );
}
