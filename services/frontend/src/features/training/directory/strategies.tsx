import { type Collection, groups } from "~/features/study/course";
import { Directory } from "~/features/study/curriculum";
import { useCompletedLessons, useMember } from "~/features/study/progress";
import { places } from "~/features/study/routing";
import { EmptyState, PageHeader } from "~/ui/page";
import { Sections } from "./tabs";

const description =
  "Roteiros curtos para ler comandos, comparar alternativas e revisar a prova.";

export function Strategies({ data }: { data: Collection }) {
  const modules = groups(data.items, (lesson) => lesson.module?.title ?? "Estratégias");
  const member = useMember();
  const completed = useCompletedLessons();

  return (
    <>
      <PageHeader
        cover="compass"
        area="training"
        title={places.strategies.label}
        description={description}
      />
      <Sections current={places.strategies.href} />
      <div className="st-modules">
        {modules.map(([title, lessons], index) => (
          <section key={title} className="sheet" aria-label={title}>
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
          <div className="sheet">
            <div className="sheet-body">
              <EmptyState status icon="compass" title="Nenhuma estratégia publicada">
                As estratégias de prova aparecem aqui assim que forem publicadas.
              </EmptyState>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
