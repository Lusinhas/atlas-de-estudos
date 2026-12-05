import { useState } from "react";
import { Button } from "../../../../ui/styles";
import type { Mistake } from "../mistakes";

type Question = { id?: string; sourceKey?: string };

export function RelatedQuestion({ entry }: { entry: Mistake }) {
  const [href, setHref] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function find() {
    if (!entry.subjectId) {
      return;
    }
    setBusy(true);
    setNote("");

    try {
      const params = new URLSearchParams({ subjects: entry.subjectId, pageSize: "20" });
      const response = await fetch(`/api/questions?${params}`);
      if (!response.ok) {
        throw new Error();
      }
      const result: { items?: Question[] } = await response.json();
      const items = Array.isArray(result.items) ? result.items : [];
      const exclude = decodeURIComponent(
        entry.href.replace(/^\/questoes\//, "").split(/[/?#]/)[0],
      );
      const question = items.find(
        (item) =>
          item.id &&
          item.id !== entry.id &&
          item.id !== exclude &&
          item.sourceKey !== exclude,
      );
      if (question?.id) {
        setHref(`/questoes/${encodeURIComponent(question.id)}`);
      } else {
        setNote("Nenhuma outra questão do assunto foi encontrada.");
      }
    } catch {
      setNote("Não foi possível consultar o banco de questões.");
    } finally {
      setBusy(false);
    }
  }

  if (!entry.subjectId) {
    return null;
  }

  return (
    <div>
      {href ? (
        <Button href={href} variant="secondary">
          Resolver questão do mesmo assunto
        </Button>
      ) : (
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => void find()}
        >
          {busy ? "Buscando questão…" : "Buscar outra questão do assunto"}
        </Button>
      )}
      {note && <p role="status">{note}</p>}
    </div>
  );
}
