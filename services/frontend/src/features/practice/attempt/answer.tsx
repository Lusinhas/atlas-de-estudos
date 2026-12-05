import type { QuestionDetailDto } from "@atlas/core";
import { ResizingForm } from "@/application/data/browser";
import { ErrorCause } from "@/features/personal/mistakes";
import { Button, Icon } from "@/ui";
import { ReviewOffer } from "../../pilots/revision/catalog";
import { GradeReport } from "../evaluation";
import { SumChoices, type Summation } from "../summation";
import { Choices } from "./choices";
import { useAttempt } from "./draft";

export function Attempt({
  question,
  title,
  sum,
}: {
  question: QuestionDetailDto;
  title: string;
  sum?: Summation;
}) {
  const {
    entry,
    draft,
    feedback,
    stamp,
    busy,
    automatic,
    selected,
    verdict,
    reveal,
    choose,
    confirm,
    canSubmit,
  } = useAttempt(question, title, sum);

  return (
    <>
      <ResizingForm
        className="attemptForm"
        onSubmit={(event) => {
          event.preventDefault();
          void confirm();
        }}
      >
        {sum ? (
          <SumChoices
            sum={sum}
            assets={question.assets}
            value={selected}
            change={choose}
            busy={busy}
            writing={draft.answer}
          />
        ) : (
          <Choices
            question={question}
            {...draft}
            setChoice={choose}
            verdict={verdict}
            stamp={reveal ? stamp : undefined}
          />
        )}
        <div className="attemptBar">
          <Button type="submit" disabled={!canSubmit}>
            {sum
              ? "Conferir soma"
              : entry
                ? "Atualizar resposta"
                : "Registrar resposta"}
          </Button>
          <label className="reviewChoice" data-relief="">
            <input
              type="checkbox"
              checked={draft.marked}
              onChange={(event) => draft.setReview(event.target.checked)}
            />
            <Icon name={draft.marked ? "check" : "bookmark"} size={17} />
            Revisar depois
          </label>
        </div>
        {automatic && (draft.marked || verdict?.outcome === "incorrect") && (
          <ReviewOffer id={question.id} />
        )}
        <div className="attemptNotice" role="status" aria-atomic="true">
          {feedback ? (
            <p className="attemptMessage">{feedback}</p>
          ) : verdict ? (
            <GradeReport
              key={reveal ? stamp : "record"}
              verdict={verdict}
              codes={sum?.codes}
              reveal={reveal}
            />
          ) : !automatic && entry ? (
            <p className="attemptMessage">Resposta registrada no caderno.</p>
          ) : null}
        </div>
      </ResizingForm>
      {verdict?.outcome === "incorrect" && (
        <ErrorCause
          id={question.id}
          title={title}
          href={`/questoes/${encodeURIComponent(question.id)}`}
          subject={question.subject?.name}
          subjectId={question.subject?.slug}
        />
      )}
    </>
  );
}
