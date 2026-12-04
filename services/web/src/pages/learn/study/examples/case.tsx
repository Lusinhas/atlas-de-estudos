import { SupportingMaterial } from "@/ui/material";
import { ReadingParagraph } from "@/ui/material/enumeration";
import { AnswerText } from "@/ui/material/enumeration/classification";
import { Citation } from "@/ui/metadata/citation";
import { Icon } from "@/ui/symbols";
import { originCaption, useOriginal } from "../exam/origin";
import { ExampleSolution, StartingPoint } from "../reveal";
import { Items, lines, paragraphs } from "../text";
import type { Example } from "../types";
import { ExamplePrompt, supportBlocks } from "./prompt";

export function WorkedExample({ item }: { item: Example }) {
  const label = [
    [item.board, item.year].filter(Boolean).join(" "),
    item.number != null && `Questão ${item.number}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const destination = useOriginal(item.questionId, item.sourceUrl);
  const material = supportBlocks(item);
  const questions = paragraphs(item.prompt);

  return (
    <div className="studyExample">
      <p className="studyOrigin">
        <Citation
          caption={originCaption(destination.href)}
          label={label}
          destination={destination}
          icon="question"
        />
      </p>
      {material.length > 0 && (
        <SupportingMaterial blocks={material} assets={[]} example />
      )}
      {item.situation && (
        <ReadingParagraph className="studyScene" text={item.situation} />
      )}
      <ExamplePrompt text={item.prompt} multiple={item.answerParts.length > 1} />
      <StartingPoint text={item.method} />
      <ExampleSolution>
        {item.steps.length > 0 && (
          <ol className="studySteps">
            <Items text={item.steps} />
          </ol>
        )}
        <section className="studyResult">
          <h3>
            <Icon name="check" size={17} /> Resposta
          </h3>
          {item.answerParts.length > 1 &&
          questions.length === item.answerParts.length ? (
            <ol type="a">
              <Items text={item.answerParts} />
            </ol>
          ) : (
            lines(paragraphs(item.answer)).map(({ value, key }) => (
              <AnswerText key={key} text={value} />
            ))
          )}
        </section>
      </ExampleSolution>
    </div>
  );
}
