import type { AssessmentResultDto, LessonAssessmentDto } from "@atlas/core";
import { Button } from "@/ui";
import { Inline } from "@/ui/material";

export function Feedback({
  result,
  plan,
}: {
  result: AssessmentResultDto;
  plan: LessonAssessmentDto;
}) {
  return (
    <div className="masteryFeedback">
      <h3 role="status">
        {result.passed ? "Verificação concluída" : "Revise e tente novamente"}
      </h3>
      <p>
        {result.correct} de {result.total} respostas corretas.
      </p>
      {result.passed ? (
        <ol>
          {plan.items.map(({ id }, i) => {
            const answer = result.items.find((item) => item.id === id);

            return (
              answer && (
                <li key={id}>
                  <strong>
                    Questão {i + 1} · {answer.correct ? "Correta" : "Incorreta"}
                  </strong>
                  <span>Resposta: {answer.answer}.</span>
                  {answer.explanation && (
                    <p>
                      <Inline text={answer.explanation} />
                    </p>
                  )}
                </li>
              )
            );
          })}
        </ol>
      ) : (
        <p>{reviewQuestions(plan, result.items)}</p>
      )}
    </div>
  );
}

function reviewQuestions(
  plan: LessonAssessmentDto,
  items: readonly { id: string; correct: boolean }[],
) {
  const missed = new Set(items.filter((item) => !item.correct).map((item) => item.id));
  const numbers = plan.items.flatMap(({ id }, i) =>
    missed.has(id) ? [String(i + 1)] : [],
  );

  return `Reveja as questões ${new Intl.ListFormat("pt-BR").format(numbers)}.`;
}

interface Actions {
  passed: boolean;
  busy: boolean;
  failed: boolean;
  completed: boolean;
  href: string;
  save(): void;
  restart(): void;
}

export function CorrectionActions({
  passed,
  busy,
  failed,
  completed,
  href,
  save,
  restart,
}: Actions) {
  return (
    <>
      {failed ? (
        <Button disabled={busy} onClick={save}>
          Tentar salvar o resultado
        </Button>
      ) : (
        !busy && (
          <Button to={passed && completed ? `${href}?modo=rapida` : href}>
            {passed && completed ? "Abrir Aula rápida" : "Voltar à teoria"}
          </Button>
        )
      )}
      <Button disabled={busy} variant="light" onClick={restart}>
        Refazer verificação
      </Button>
    </>
  );
}
