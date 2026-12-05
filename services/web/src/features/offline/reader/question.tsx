import { entries, firstText, object, type RecordData } from "../../study/data";
import { Material } from "../../study/material";
import { Answer } from "../../study/practice";

export function OfflineQuestion({
  question,
  position,
}: {
  question: RecordData;
  position: number;
}) {
  const title = `Questão ${position}`;
  const solution = object(question.solution);
  const parts = entries(solution.parts);

  return (
    <section className="study-reader">
      <h3>{title}</h3>
      <Material value={question.context} assets={question.assets} />
      <Material value={question.statement} assets={question.assets} />
      <Answer question={question} assets={question.assets} title={title} />
      <details>
        <summary>Ver resolução</summary>
        <Material value={solution.steps} assets={question.assets} />
        {parts.map((part, index) => (
          <section key={firstText(part.id, `parte-${index}`)}>
            <Material
              value={part.content ?? part.steps ?? part.blocks}
              assets={question.assets}
            />
          </section>
        ))}
        <Material value={solution.why} assets={question.assets} />
      </details>
    </section>
  );
}
