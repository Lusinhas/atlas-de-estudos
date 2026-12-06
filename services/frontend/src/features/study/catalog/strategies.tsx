import { type Collection, groups } from "~/features/study/course";
import { Banner, Section, Trail } from "~/features/study/layout";
import { PanelSummary } from "~/ui/elements";
import { DrawIcon } from "~/ui/elements/symbols";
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
      <Section
        title={`${data.total} ${data.total === 1 ? "estratégia" : "estratégias"}`}
      >
        {groups(data.items, (l) => l.module?.title ?? "Estratégias").map(
          ([title, list], i) => (
            <details
              key={title}
              className="st-module disclosure"
              data-panel-colors
              open={i === 0}
            >
              <PanelSummary className="press-feedback">
                {title}
                <DrawIcon stroke="m6 9 6 6 6-6" size={16} weight={1.65} />
              </PanelSummary>
              <div className="disclosure-content">
                <ul className="st-catalog-list" aria-label="Estratégias disponíveis">
                  {list.map((lesson) => (
                    <li key={lesson.id}>
                      <Listing lesson={lesson} strategy />
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ),
        )}
      </Section>
    </>
  );
}
