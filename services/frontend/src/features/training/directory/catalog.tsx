import { amount, type Course } from "~/features/study/course";
import { Banner, Blank, Group, Line, Panel, Trail } from "~/features/study/layout";
import { descriptions } from "./copy";

const summary = "Pratique por disciplina com aulas, questões e redações em sequência.";
const method = "Pratique a leitura dos enunciados e a escolha de métodos de resolução.";

export function Training({ items }: { items: Course[] }) {
  const activities = items.reduce((sum, track) => sum + (track.itemCount ?? 0), 0);
  const tracks = amount(items.length, "trilha", "trilhas");

  return (
    <>
      <Trail items={[["Início", "/"], ["Treinos guiados"]]} />
      <Banner
        area="training"
        eyebrow="Treinos"
        title="Treinos guiados"
        image="/art/sections/tracks.png"
        description={summary}
        facts={[tracks, amount(activities, "atividade", "atividades")]}
      />
      <Panel title="Escolha seu treino">
        <div className="st-set">
          <Group title="Por disciplina" meta={tracks} />
          {items.length ? <Tracks items={items} /> : <Pending />}
        </div>
        <div className="st-set">
          <Group title="Método de prova" />
          <Line
            href="/treinos/estrategias"
            title="Estratégias de prova"
            detail={method}
            cue="Explorar estratégias"
          />
        </div>
      </Panel>
    </>
  );
}

function Tracks({ items }: { items: Course[] }) {
  return (
    <ul className="st-rows">
      {items.map((track) => (
        <li key={track.id}>
          <Line
            href={`/treinos/${track.slug}`}
            title={track.title}
            detail={descriptions[track.slug] ?? track.description?.trim()}
            facts={[
              amount(track.stageCount, "etapa", "etapas"),
              amount(track.itemCount, "atividade", "atividades"),
            ]}
            cue="Abrir treino"
          />
        </li>
      ))}
    </ul>
  );
}

function Pending() {
  return <Blank>Nenhum treino publicado ainda.</Blank>;
}
