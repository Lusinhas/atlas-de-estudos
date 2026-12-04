import { Inline } from "../content/inline";
import { ReadingParagraph } from "./paragraph";

const statement =
  /^I\s+([^.!?\n]+[.!?])\s+II\s+([^.!?\n]+[.!?])\s+III\s+([^.!?\n]+[.!?])(?:\s+([\s\S]*))?$/u;

export function AnswerText({ text }: { text: string }) {
  const match = statement.exec(text.trim());

  if (!match || /^IV\b/u.test(match[4] ?? "")) {
    return <ReadingParagraph text={text} />;
  }

  return (
    <>
      <dl className="answerClasses">
        {["I", "II", "III"].map((marker, index) => (
          <div key={marker}>
            <dt>{marker}</dt>
            <dd>
              <Inline text={match[index + 1] ?? ""} />
            </dd>
          </div>
        ))}
      </dl>
      {match[4] && <ReadingParagraph text={match[4]} />}
    </>
  );
}
