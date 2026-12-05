import { readRevision } from "@atlas/notebook";
import { useState } from "react";

import { saveText, useVault } from "@/application/data/notebook";
import { Button, Disclosure, OperationNotice } from "@/ui";

export function NewNote() {
  const { owner } = useVault();
  const [started, start] = useState<{ owner: typeof owner }>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <Disclosure title="Escrever uma anotação" className="stack">
      <form
        className="stack"
        onInput={() => {
          if (!started) {
            start({ owner });
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const values = new FormData(form);
          const title = String(values.get("title") ?? "").trim();
          const body = String(values.get("body") ?? "").trim();
          if (!title || !body || busy) {
            return;
          }

          const id = crypto.randomUUID();
          setBusy(true);
          void readRevision("note", id)
            .then(async (base) => {
              if ((base.owner ?? null) !== (started?.owner ?? owner ?? null)) {
                throw new Error("O caderno mudou.");
              }

              await saveText(
                { collection: "note", id, title, href: "/caderno" },
                body,
                base.entry,
                base.token,
              );
              form.reset();
              start(undefined);
              setMessage("Anotação salva.");
            })
            .catch(() => {
              setMessage(
                "Não foi possível salvar. Seu texto continua disponível aqui.",
              );
            })
            .finally(() => setBusy(false));
        }}
      >
        <label className="field">
          Título
          <input name="title" maxLength={150} required />
        </label>
        <label className="field">
          Anotação
          <textarea name="body" maxLength={24000} rows={4} required />
        </label>
        <Button type="submit" disabled={busy}>
          Salvar anotação
        </Button>
        <OperationNotice message={message} />
      </form>
    </Disclosure>
  );
}
