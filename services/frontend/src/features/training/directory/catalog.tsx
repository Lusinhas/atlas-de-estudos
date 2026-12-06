import type { Course } from "~/features/study/course";
import { Banner, Link, Section, Trail } from "~/features/study/layout";
import { AtlasIcon, Illustration } from "~/ui/elements";
import { DrawIcon } from "~/ui/elements/symbols";
import { descriptions } from "./copy";

const arrow = "M4 12h15 m-6-6 6 6-6 6";

export function Training({ items }: { items: Course[] }) {
  return (
    <>
      <Trail items={[["Início", "/"], ["Treinos"]]} />
      <Banner
        large
        title="Treinos guiados"
        image="/art/sections/tracks.png"
        description="Pratique por disciplina com aulas, questões e redações em sequência."
      />
      <aside className="st-strategylink st-box">
        <DrawIcon
          stroke="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M15.5 8.5 13 14l-4.5 2 2-5Z"
          size={26}
          weight={1.65}
        />
        <div>
          <h2>Estratégias de prova</h2>
          <p>Pratique a leitura dos enunciados e a escolha de métodos de resolução.</p>
        </div>
        <Link href="/treinos/estrategias" primary>
          Explorar estratégias
          <DrawIcon stroke={arrow} size={15} weight={1.65} />
        </Link>
      </aside>
      <Section title="Escolha seu treino">
        <ul className="st-tracks">
          {items.map((track) => (
            <li key={track.id}>
              <a href={`/treinos/${track.slug}`}>
                <div className="st-track-head">
                  <div className="st-track-art" aria-hidden="true">
                    <Illustration as="div" src={`/art/tracks/${track.slug}.webp`} />
                    <AtlasIcon name="track" size={20} />
                  </div>
                  <strong>{track.title}</strong>
                  <DrawIcon stroke={arrow} size={17} weight={1.65} />
                </div>
                <p>{descriptions[track.slug] ?? track.description}</p>
                <small>
                  {countLabel(track.stageCount, "etapa", "etapas")} ·{" "}
                  {countLabel(track.itemCount, "atividade", "atividades")}
                </small>
              </a>
            </li>
          ))}
        </ul>
        {!items.length && <p>Nenhum treino publicado ainda.</p>}
      </Section>
    </>
  );
}

function countLabel(value: number | undefined, singular: string, plural: string) {
  const count = value ?? 0;
  return `${count.toLocaleString("pt-BR")} ${count === 1 ? singular : plural}`;
}
