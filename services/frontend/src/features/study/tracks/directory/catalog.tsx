import { Compass } from "lucide-react";
import type { Course } from "~/features/study/course";
import { Banner, Link, Section, Trail } from "~/features/study/layout";
import { Icon } from "~/ui/elements";
import { descriptions } from "./copy";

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
      <section className="st-strategylink st-box">
        <Compass size={24} aria-hidden="true" />
        <div>
          <h2>Estratégias de prova</h2>
          <p>Pratique a leitura dos enunciados e a escolha de métodos de resolução.</p>
        </div>
        <Link href="/treinos/estrategias">
          Explorar estratégias
          <Icon name="arrow" size={16} />
        </Link>
      </section>
      <Section title="Escolha seu treino">
        <div className="st-tracks">
          {items.map((t) => (
            <a className="st-box" key={t.id} href={`/treinos/${t.slug}`}>
              <h3>
                <img src={`/art/tracks/${t.slug}.webp`} alt="" />
                {t.title}
                <span aria-hidden="true">
                  <Icon name="arrow" size={16} />
                </span>
              </h3>
              <p>{descriptions[t.slug] ?? t.description}</p>
              <small>
                {t.stageCount} etapas · {t.itemCount} atividades
              </small>
            </a>
          ))}
        </div>
      </Section>
    </>
  );
}
