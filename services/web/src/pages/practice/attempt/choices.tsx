import type { QuestionDetailDto } from "@atlas/core";

import { Option } from "../evaluation";
import type { Verdict } from "../grading";
import { Rating } from "../writing";

interface ChoiceProps {
  question: QuestionDetailDto;
  selected: string;
  verdict?: Verdict;
  stamp?: string;
  answer: string;
  rating: string;
  setChoice: (value: string) => void;
  setWriting: (value: string) => void;
  setAssessment: (value: string) => void;
}

export function Choices(props: ChoiceProps) {
  const { question, selected, answer, rating, setChoice, setWriting, setAssessment } =
    props;
  const objective = question.choices.length > 0;

  return (
    <>
      {objective ? (
        <fieldset className="choices">
          <legend>Escolha uma alternativa</legend>
          {question.choices.map((option) => (
            <Option
              key={option.id}
              option={option}
              assets={question.assets}
              selected={selected}
              choose={setChoice}
              verdict={props.verdict}
              stamp={props.stamp}
            />
          ))}
        </fieldset>
      ) : (
        <fieldset className="writtenFields" aria-label="Resposta discursiva">
          <label className="field">
            Escreva sua resposta
            <textarea
              value={answer}
              onChange={(event) => setWriting(event.target.value)}
              maxLength={20000}
              rows={6}
              required
            />
          </label>
          <Rating value={rating} onChange={setAssessment} />
        </fieldset>
      )}
    </>
  );
}
