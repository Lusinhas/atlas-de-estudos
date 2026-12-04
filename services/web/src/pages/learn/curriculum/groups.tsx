import type { CourseOutlineDto } from "@atlas/core";
import { useSearchParams } from "react-router";

import { Section } from "@/ui";
import { Readings } from "./list";
import { CourseSummary, StageCard } from "./stage";

export function Curriculum({ stages, complements }: CourseOutlineDto) {
  const [params] = useSearchParams();
  const selected =
    stages.find((stage) => stage.slug === params.get("etapa")) ?? stages[0];
  const modules = groups(complements);

  return (
    <>
      {stages.length > 0 && (
        <Section title="Etapas do curso">
          {stages.map((stage) => (
            <StageCard stage={stage} key={stage.id} open={stage.id === selected?.id} />
          ))}
        </Section>
      )}
      {modules.size > 0 && (
        <Section
          title={
            stages.length ? "Aulas complementares por unidade" : "Unidades do curso"
          }
        >
          <div className="courseUnits">
            {Array.from(modules, ([id, lessons], i) => (
              <details className="courseUnit" key={id} open={!stages.length && i === 0}>
                <CourseSummary
                  title={lessons[0]?.module.title ?? ""}
                  readings={lessons}
                />
                <div className="foldBody">
                  <Readings readings={lessons} />
                </div>
              </details>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

function groups(readings: CourseOutlineDto["complements"]) {
  const groups = new Map<string, CourseOutlineDto["complements"]>();

  for (const reading of readings) {
    const group = groups.get(reading.module.id);

    if (group) {
      group.push(reading);
    } else {
      groups.set(reading.module.id, [reading]);
    }
  }

  return groups;
}
