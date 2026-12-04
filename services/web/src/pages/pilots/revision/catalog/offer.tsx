import { reviewsFor, scheduleReview } from "@atlas/notebook";
import { useResource } from "@/data/browser/resource";

import { useOperation } from "@/data/controls";
import { useNotebook } from "@/data/notebook";
import { Button, OperationNotice } from "@/ui";
import { reviewPool, titleFor } from "./pool";

export function ReviewOffer({ id }: { id: string }) {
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
            operation.run(() => scheduleReview(skill, id), "Revisão agendada.")
          }
        >
          Agendar revisão de {titleFor(skill).toLocaleLowerCase("pt-BR")}
        </Button>
      )}
      <OperationNotice message={operation.message} />
    </div>
  );
}
