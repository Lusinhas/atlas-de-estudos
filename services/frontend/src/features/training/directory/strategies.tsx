import { amount, type Collection, groups } from "~/features/study/course";
import { Directory } from "~/features/study/curriculum";
import { Banner, Section, Trail } from "~/features/study/layout";

export function Strategies({ data }: { data: Collection }) {
  const modules = groups(data.items, (lesson) => lesson.module?.title ?? "Estratégias");

  return (
    <>
      <Trail
        items={[
          ["Início", "/"],
          ["Treinos guiados", "/treinos"],
          ["Estratégias de prova"],
        ]}
      />
      <Banner
        area="training"
        eyebrow="Treinos · Método"
        title="Estratégias de prova"
        image="/art/sections/strategy.png"
        description="Aprenda a interpretar comandos, comparar alternativas e revisar suas respostas antes de entregar a prova."
      />
      <Section
        title={amount(data.total, "estratégia", "estratégias")}
        meta={amount(modules.length, "módulo", "módulos")}
      >
        {modules.map(([title, lessons], index) => (
          <Directory
            key={title}
            course="estrategias-de-prova"
            title={title}
            slug={lessons[0].module?.slug ?? "estrategias"}
            lessons={lessons}
            open={index === 0}
            strategy
          />
        ))}
      </Section>
    </>
  );
}
