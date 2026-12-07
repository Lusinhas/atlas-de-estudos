import { type Collection, groups } from "~/features/study/course";
import { Directory } from "~/features/study/curriculum";
import { Blank } from "~/features/study/layout";
import { useCompletedLessons, useMember } from "~/features/study/progress";
import { places } from "~/features/study/routing";
import { Crumb, PageHeader } from "~/ui/page";
import { Sections } from "./tabs";

const description =
  "Estratégias são roteiros curtos para ler comandos, comparar alternativas e revisar as respostas antes de entregar a prova.";

export function Strategies({ data }: { data: Collection }) {
  const modules = groups(data.items, (lesson) => lesson.module?.title ?? "Estratégias");
  const member = useMember();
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
      <div className="st-modules">
        {modules.map(([title, lessons], index) => (
          <section key={title} className="st-panel" aria-label={title}>
            <Directory
              course="estrategias-de-prova"
              title={title}
              slug={lessons[0].module?.slug ?? "estrategias"}
              lessons={lessons}
              number={modules.length > 1 ? index + 1 : undefined}
              completed={member ? completed : undefined}
              open
              strategy
            />
          </section>
        ))}
        {!modules.length && (
          <div className="st-panel">
            <Blank>Nenhuma estratégia publicada ainda.</Blank>
          </div>
        )}
      </div>
    </>
  );
}
