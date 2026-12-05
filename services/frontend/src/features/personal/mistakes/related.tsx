import { useState } from "react";
import { Button } from "@/ui";

export function Related({ id, subject }: { id: string; subject: string }) {
  const [href, setHref] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function find() {
    setBusy(true);
    setMessage("");
    try {
      const query = new URLSearchParams({ subjects: subject, pageSize: "20" });
      const response = await fetch(`/api/questions?${query}`);
      if (!response.ok) {
        throw new Error();
      }

      const data = (await response.json()) as { items: Array<{ id: string }> };
      const question = data.items.find((item) => item.id !== id);

      if (question) {
        setHref(`/questoes/${encodeURIComponent(question.id)}`);
      } else {
        setMessage("Nenhuma outra questão do assunto foi encontrada.");
      }
    } catch {
      setMessage("Não foi possível consultar o banco de questões.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {href ? (
        <Button to={href} variant="light">
          Resolver questão do mesmo assunto
        </Button>
      ) : (
        <Button onClick={() => void find()} disabled={busy} variant="light">
          Buscar outra questão do assunto
        </Button>
      )}
      {message && <p role="status">{message}</p>}
    </>
  );
}
