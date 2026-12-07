import { type Collection, groups } from "~/features/study/course";
import { Directory } from "~/features/study/curriculum";
import { Blank, Panel } from "~/features/study/layout";
import { useCompletedLessons } from "~/features/study/progress";
import { places } from "~/features/study/routing";
import { Crumb, PageHeader } from "~/ui/page";
import { Sections } from "./tabs";

const description =
  "Aprenda a interpretar comandos, comparar alternativas e revisar suas respostas antes de entregar a prova.";

export function Strategies({ data }: { data: Collection }) {
  const modules = groups(data.items, (lesson) => lesson.module?.title ?? "Estratégias");
  const completed = useCompletedLessons();

  return (
    <>
      <Crumb trail={[places.training, { label: places.strategies.label }]} />
      <PageHeader
        area="training"
        title={places.strategies.label}
        description={description}
      />
      <Sections current={places.strategies.href} />
      <Panel title="Estratégias por módulo">
        {modules.map(([title, lessons], index) => (
          <Directory
            key={title}
            course="estrategias-de-prova"
            title={title}
            slug={lessons[0].module?.slug ?? "estrategias"}
            lessons={lessons}
            open={index === 0}
            completed={completed}
            strategy
          />
        ))}
        {!modules.length && <Blank>Nenhuma estratégia publicada ainda.</Blank>}
      </Panel>
    </>
  );
}
