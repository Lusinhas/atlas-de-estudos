import { reviewsFor, scheduleReview } from "@atlas/notebook";
import { useResource } from "@/application/data/browser/resource";

import { useOperation } from "@/application/data/controls";
import { useNotebook } from "@/application/data/notebook";
import { Button, OperationNotice } from "@/ui";
import { reviewPool, titleFor } from "./pool";

export function ReviewOffer({
  id,
  expectedOwner,
}: {
  id: string;
  expectedOwner?: string;
}) {
  const entries = useNotebook();
  const { data, failed, refresh } = useResource(reviewPool);
  const skill = data?.items.find((group) =>
    group.questions.some((q) => q.id === id),
  )?.skill;
  const operation = useOperation();

  if (failed) {
    return (
      <Button variant="light" onClick={refresh}>
        Consultar disponibilidade de revisão
      </Button>
    );
  }

  if (!skill) {
    return null;
  }

  const scheduled = reviewsFor(entries).some((item) => item.sourceId === id);

  return (
    <div className="pilotOffer">
      {scheduled ? (
        <Button to="/caderno/revisao" variant="light">
          Abrir revisão agendada
        </Button>
      ) : (
        <Button
          type="button"
          variant="light"
          disabled={operation.busy}
          onClick={() =>
            operation.run(
              () => scheduleReview(skill, id, expectedOwner),
              "Revisão agendada.",
            )
          }
        >
          Agendar revisão de {titleFor(skill).toLocaleLowerCase("pt-BR")}
        </Button>
      )}
      <OperationNotice message={operation.message} />
    </div>
  );
}
