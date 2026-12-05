import { useState } from "react";
import { Button } from "../../../../../ui/styles";
import { schedule } from "../data";

const status = {
  already: "Esta questão já tem um plano de revisão.",
  ineligible: "O catálogo ainda não oferece uma revisão para esta questão.",
  empty: "Não há outras questões inéditas deste assunto no catálogo.",
  scheduled: "Revisão agendada. Consulte as próximas tarefas no caderno.",
};

export function ReviewOffer({
  id,
  title,
  expectedOwner,
}: {
  id: string;
  title: string;
  expectedOwner?: string;
}) {
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);

  async function start() {
    setWorking(true);
    try {
      setMessage(status[await schedule(id, title, expectedOwner)]);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Não foi possível agendar a revisão.",
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="atlas-review-offer">
      <Button
        type="button"
        variant="secondary"
        disabled={working}
        onClick={() => void start()}
      >
        {working ? "Consultando catálogo…" : "Agendar revisão espaçada"}
      </Button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
