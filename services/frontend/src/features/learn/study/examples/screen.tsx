import { Icon } from "@/ui/symbols";
import { ExampleFrame } from "../reveal";
import type { Example } from "../types";
import { WorkedExample } from "./case";
import { usePicker } from "./picker";

export const adaptedTitle = "Exemplo adaptado de vestibular";

export function sourcedExamples(entries: Example[]) {
  return entries.filter(
    (item) => item.board.trim() && (item.questionId || (item.year && item.number)),
  );
}

export function Adapted({ entries }: { entries: Example[] }) {
  const { index, pick } = usePicker(entries);
  const entry = entries[index] ?? entries[0];

  if (!entry) {
    return null;
  }

  return (
    <section className="studyPanel studyCase adaptedCase">
      <header className="studyHead">
        <h2>
          <Icon name="book" size={19} /> {adaptedTitle}
        </h2>
        {entries.length > 1 && (
          <button className="studyControl" type="button" onClick={pick}>
            <Icon name="shuffle" size={16} /> Sortear outro exemplo
          </button>
        )}
      </header>
      <ExampleFrame>
        <WorkedExample key={`${entry.sourceId}:${index}`} item={entry} />
      </ExampleFrame>
    </section>
  );
}
