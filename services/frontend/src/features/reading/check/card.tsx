import { useEffect, useRef, useState } from "react";
import { QuestionGroup } from "~/features/study/questions";
import { Icon } from "~/ui/elements";
import { type Check, gradeCheck } from "./model";

export function QuickCheck({ check }: { check: Check }) {
  const [answer, setAnswer] = useState<string>();
  const card = useFocusShift(answer);
  const result = answer ? gradeCheck(check, answer) : undefined;

  return (
    <section
      ref={card}
      id="confira"
      className="st-recall"
      aria-labelledby="confira-titulo"
    >
      <h2 id="confira-titulo" className="st-recall-title">
        <Icon name="help" size={16} />
        Confira o que você leu
      </h2>
      <QuestionGroup
        item={check.item}
        number={1}
        title="Pergunta rápida"
        note="Não conta na verificação"
        answer={answer}
        select={setAnswer}
        disabled={!!result}
        result={result}
      >
        {result && (
          <div className="st-recall-again">
            <button
              type="button"
              className="button small quiet"
              onClick={() => setAnswer(undefined)}
            >
              <Icon name="refresh" size={16} />
              Responder de novo
            </button>
          </div>
        )}
      </QuestionGroup>
    </section>
  );
}

function useFocusShift(answer?: string) {
  const card = useRef<HTMLElement>(null);
  const answered = useRef(false);

  useEffect(() => {
    const target = answer ? ".st-response" : "input[type='radio']";

    if (answer || answered.current) {
      card.current?.querySelector<HTMLElement>(target)?.focus();
    }

    answered.current = !!answer;
  }, [answer]);

  return card;
}
