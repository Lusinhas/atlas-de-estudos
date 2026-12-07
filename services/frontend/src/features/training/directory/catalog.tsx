import { amount, type Course } from "~/features/study/course";
import { Banner, Section, Trail } from "~/features/study/layout";
import { AtlasIcon } from "~/ui/elements";
import { descriptions } from "./copy";

export function Training({ items }: { items: Course[] }) {
  const activities = items.reduce((sum, track) => sum + (track.itemCount ?? 0), 0);

  return (
    <>
      <Trail items={[["Início", "/"], ["Treinos guiados"]]} />
      <Banner
        area="training"
        eyebrow="Treinos"
        title="Treinos guiados"
        image="/art/sections/tracks.png"
        description="Pratique por disciplina com aulas, questões e redações em sequência."
        facts={[
          amount(items.length, "trilha", "trilhas"),
          amount(activities, "atividade", "atividades"),
        ]}
      />
      <aside className="panel st-feature" aria-labelledby="training-strategies">
        <span className="st-tile" aria-hidden="true">
          <AtlasIcon name="compass" size={32} />
        </span>
        <div>
          <h2 id="training-strategies">Estratégias de prova</h2>
          <p>Pratique a leitura dos enunciados e a escolha de métodos de resolução.</p>
        </div>
        <a className="button" href="/treinos/estrategias">
          Explorar estratégias
          <AtlasIcon name="arrow" size={16} />
        </a>
      </aside>
      <Section title="Escolha seu treino">
        {items.length ? <Tracks items={items} /> : <Pending />}
      </Section>
    </>
  );
}

function Tracks({ items }: { items: Course[] }) {
  return (
    <ul className="grid st-courses">
      {items.map((track) => (
        <li key={track.id}>
          <TrackCard track={track} />
        </li>
      ))}
    </ul>
  );
}

function TrackCard({ track }: { track: Course }) {
  const summary = descriptions[track.slug] ?? track.description?.trim();

  return (
    <a className="card" href={`/treinos/${track.slug}`}>
      <strong>{track.title}</strong>
      {summary && <p>{summary}</p>}
      <span className="meta">
        <span>{amount(track.stageCount, "etapa", "etapas")}</span>
        <span>{amount(track.itemCount, "atividade", "atividades")}</span>
      </span>
      <span className="st-cue" aria-hidden="true">
        <AtlasIcon name="arrow" size={16} />
      </span>
    </a>
  );
}

function Pending() {
  return <p className="panel empty">Nenhum treino publicado ainda.</p>;
}
