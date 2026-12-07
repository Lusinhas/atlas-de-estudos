import { amount, type Collection, groups } from "~/features/study/course";
import { Directory } from "~/features/study/curriculum";
import { Banner, Blank, Panel } from "~/features/study/layout";
import { places } from "~/features/study/routing";
import { Crumb } from "~/ui/page";

export function Strategies({ data }: { data: Collection }) {
  const modules = groups(data.items, (lesson) => lesson.module?.title ?? "Estratégias");
  const meta = [
    amount(data.total, "estratégia", "estratégias"),
    amount(modules.length, "módulo", "módulos"),
  ];

  return (
    <>
      <Crumb trail={[places.training, { label: places.strategies.label }]} />
      <Banner
        area="training"
        eyebrow="Treinos · Método"
        title={places.strategies.label}
        image="/art/sections/strategy.png"
        description="Aprenda a interpretar comandos, comparar alternativas e revisar suas respostas antes de entregar a prova."
      />
      <Panel title="Estratégias por módulo" meta={meta.join(" · ")}>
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
        {!modules.length && <Blank>Nenhuma estratégia publicada ainda.</Blank>}
      </Panel>
    </>
  );
}
