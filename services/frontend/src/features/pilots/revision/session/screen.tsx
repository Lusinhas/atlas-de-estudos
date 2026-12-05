import { openReview, type ReviewTask } from "@atlas/notebook";
import { useState } from "react";

import { useOperation } from "@/application/data/controls";
import { BusyLabel, Button, OperationNotice } from "@/ui";
import { FilterResults } from "@/ui/motion";
import { Pilot } from "../../common";
import { ReviewItem } from "./exercise";

export function ReviewSession() {
  const [tasks, schedule] = useState<ReviewTask[]>([]);
  const [step, select] = useState(0);
  const [consultations, consulted] = useState(0);
  const opened = consultations > 0;
  const operation = useOperation();
  const task = tasks[step];

  const stage =
    task?.questionId ?? (opened ? (tasks.length ? "finished" : "empty") : "intro");
  const selection = operation.message ? "error" : stage;

  async function begin() {
    const due = await openReview();
    schedule(due);
    select(0);
    consulted((value) => value + 1);
  }

  return (
    <Pilot title="Praticar o que está na hora">
      <FilterResults
        className="reviewSession"
        selection={selection}
        resizeOnInteraction
      >
        {task ? (
          <ReviewItem
            key={task.questionId}
            task={task}
            index={step}
            count={tasks.length}
            next={() => select(step + 1)}
          />
        ) : (
          <>
            <p role={opened ? "status" : undefined}>
              <span className={opened ? "reviewResult" : undefined} key={consultations}>
                {opened
                  ? tasks.length
                    ? "Você terminou esta sessão."
                    : "Nenhuma revisão vence hoje."
                  : "Cada sessão traz até três questões diferentes das já apresentadas."}
              </span>
            </p>
            <Button disabled={operation.busy} onClick={() => operation.run(begin)}>
              <BusyLabel
                busy={operation.busy}
                working="Consultando revisões…"
                idle="Consultar revisões de hoje"
              />
            </Button>
          </>
        )}
        <OperationNotice message={operation.message} />
      </FilterResults>
    </Pilot>
  );
}
