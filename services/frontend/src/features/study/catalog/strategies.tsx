import { type Collection, groups } from "~/features/study/course";
import { Banner, Section, Trail } from "~/features/study/layout";
import { Listing } from "./results";

export function Strategies({ data }: { data: Collection }) {
  return (
    <>
      <Trail
        items={[
          ["Início", "/"],
          ["Treinos guiados", "/treinos"],
        ]}
      />
      <Banner
        title="Estratégias de prova"
        image="/art/sections/strategy.png"
        description="Aprenda a interpretar comandos, comparar alternativas e revisar suas respostas antes de entregar a prova."
      />
      <Section title={`${data.total} estratégias`}>
        {groups(data.items, (l) => l.module?.title ?? "Estratégias").map(
          ([title, list], i) => (
            <details
              key={title}
              className="st-module"
              open={i === 0}
              name="strategy-modules"
            >
              <summary>{title}</summary>
              <div>
                {list.map((lesson) => (
                  <Listing key={lesson.id} lesson={lesson} strategy />
                ))}
              </div>
            </details>
          ),
        )}
      </Section>
    </>
  );
}
