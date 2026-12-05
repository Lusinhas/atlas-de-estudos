import { Icon } from "@/ui";
import { Inline } from "@/ui/material";

import { labeled, lines } from "../text";
import type { TopicReading } from "./topics";

export function Concept({
  definition,
  readings,
}: {
  definition: string;
  readings: TopicReading[];
}) {
  return (
    <section className="studyPanel studyTheory">
      <h2>
        <Icon name="book" size={21} />O assunto em detalhes
      </h2>
      {definition && (
        <p className="studyDefinition">
          <Inline text={definition} />
        </p>
      )}
      {labeled(readings, (item) => item.title).map(({ value: item, key }) => (
        <section className="studyTopic" key={key}>
          <h3>
            <Inline text={item.title} />
          </h3>
          {lines(item.text).map(({ value, key }) => (
            <p key={key}>
              <Inline text={value} />
            </p>
          ))}
        </section>
      ))}
    </section>
  );
}
