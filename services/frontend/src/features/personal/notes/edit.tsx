import type { NotebookEntry } from "@atlas/notebook";
import { useId, useState } from "react";

import { localHref, object, saveText, words } from "@/application/data/notebook";
import { Button, OperationNotice } from "@/ui";

export function EditNote({ entry, title }: { entry: NotebookEntry; title: string }) {
  const content = useId();
  const [base, start] = useState<NotebookEntry>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (!base) {
    return (
      <Button variant="light" onClick={() => start(entry)}>
        Editar anotação
      </Button>
    );
  }

  const value = object(base.value);

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const label = String(values.get("title") ?? "").trim();
        const body = String(values.get("text") ?? "").trim();

        if (!label || !body || busy || !base.revision) {
          return;
        }

        setBusy(true);
        void saveText(
          {
            collection: "note",
            id: base.recordId,
            title: label,
            href: localHref(value.href) ?? "/caderno",
          },
          body,
          base,
          base.revision,
        )
          .then(
            () => {
              start(undefined);
              setMessage("");
            },
            () =>
              setMessage(
                "Não foi possível salvar. Seu texto continua disponível aqui.",
              ),
          )
          .finally(() => setBusy(false));
      }}
    >
      <label className="field">
        Título
        <input
          name="title"
          defaultValue={words(value.anchorLabel ?? value.title) || title}
          required
          maxLength={150}
        />
      </label>
      <div className="field">
        <label htmlFor={content}>Anotação</label>
        <textarea
          id={content}
          name="text"
          defaultValue={words(value.body ?? value.text)}
          required
          maxLength={24000}
          rows={4}
        />
      </div>
      <div className="actions">
        <Button type="submit" disabled={busy}>
          Salvar alterações
        </Button>
        <Button
          variant="light"
          disabled={busy}
          onClick={() => {
            start(undefined);
            setMessage("");
          }}
        >
          Cancelar edição
        </Button>
      </div>
      <OperationNotice message={message} />
    </form>
  );
}
