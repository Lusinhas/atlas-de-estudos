import { Link, useLoaderData } from "react-router";

import { count, route } from "@/application/data";
import { Icon, Page, Section } from "@/ui";
import { trackPresentation } from "@/ui/art/tracks";
import { Art } from "@/ui/layout/picture";
import { StrategyEntry } from "../strategies/entry";
import type { loader } from "./index";

export default function Tracks() {
  const { items } = useLoaderData<typeof loader>();

  return (
    <Page
      title="Treinos guiados"
      description="Pratique por disciplina com aulas, questões e redações em sequência."
    >
      <StrategyEntry />
      <Section title="Escolha seu treino">
        <ul className="trackDirectory">
          {items.map((track) => {
            const info = trackPresentation(track);

            return (
              <li key={track.id}>
                <Link data-relief="" to={route("treinos", track.slug)} viewTransition>
                  <span className="trackCardHead">
                    <span className="trackMark">
                      {info.art ? (
                        <Art name={info.art} cover={track.cover} />
                      ) : (
                        <Icon name="track" size={23} />
                      )}
                    </span>
                    <strong>{track.title}</strong>
                    <Icon name="arrow" size={17} />
                  </span>
                  {info.summary && <p>{info.summary}</p>}
                  <small>
                    {count(track.stageCount, "etapa", "etapas")} ·{" "}
                    {count(track.itemCount, "atividade", "atividades")}
                  </small>
                </Link>
              </li>
            );
          })}
        </ul>
        {!items.length && <p>Nenhum treino publicado ainda.</p>}
      </Section>
    </Page>
  );
}
