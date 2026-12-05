import {
  type AssessmentResultDto,
  assessmentSubmissionDtoSchema,
  type LessonAssessmentDto,
} from "@atlas/core";
import { gradeSurprise, type SurpriseChallenge } from "@atlas/notebook";
import { useState } from "react";

import { useOperation } from "@/application/data/controls";
import { BusyLabel, Button, Icon } from "@/ui";
import { Feedback } from "../../../learn/mastery/challenge/feedback";
import { Actions } from "../presentation";
import { TrainingCard } from "./card";
import { useSelection } from "./selection";

interface Props {
  course: string;
  plan: LessonAssessmentDto;
  challenge: SurpriseChallenge;
  refresh(): void;
  reload(): void;
}

export function Submission({ course, plan, challenge, refresh, reload }: Props) {
  const [result, grade] = useState<AssessmentResultDto>();
  const operation = useOperation();
  const { answers } = challenge;
  const selection = useSelection(course, challenge);
  const error = operation.message || selection.error;
  const complete = plan.items.every((item) => answers[item.id]);

  async function submit() {
    const choices = plan.items.map(({ id }) => ({ id, choice: answers[id] ?? "" }));
    const submission = assessmentSubmissionDtoSchema.parse({
      version: plan.version,
      answers: choices,
    });
    const response = await gradeSurprise(course, challenge.id, submission);
    grade(response);

    if (response.passed) {
      refresh();
    }
  }

  return (
    <>
      {plan.items.map((item, index) => (
        <TrainingCard
          key={item.id}
          item={item}
          index={index}
          total={plan.items.length}
          busy={operation.busy}
          value={selection.pending.get(item.id)?.choice ?? answers[item.id]}
          select={(choice) => {
            grade(undefined);
            selection.choose(item.id, choice);
          }}
        />
      ))}
      <footer className="trainingFooter">
        {result && (
          <div className="trainingOutcome">
            <Feedback result={result} plan={plan} />
          </div>
        )}
        {error && (
          <div className="trainingOutcome" role="alert">
            <p>{error}</p>
            <Button variant="light" onClick={reload}>
              Recarregar as questões do treino
            </Button>
          </div>
        )}
        <Actions>
          <Button
            disabled={!complete || operation.busy || selection.pending.size > 0}
            onClick={() => operation.run(submit)}
          >
            <Icon name="check" size={16} />
            <BusyLabel
              busy={operation.busy}
              working="Corrigindo…"
              idle="Corrigir treino surpresa"
            />
          </Button>
        </Actions>
      </footer>
    </>
  );
}
