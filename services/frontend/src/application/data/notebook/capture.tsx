import { type EntryRevision, readRevision } from "@atlas/notebook";
import { useState } from "react";

import { ClientForm } from "@/application/data/browser";
import { BusyLabel, Button, Icon } from "@/ui";

import { useVault } from "./hooks";
import { object, saveText, useRecord, words } from "./records";

interface CaptureProps {
  collection: "note";
  id: string;
  title: string;
  href: string;
  label: string;
  placeholder?: string;
  submit?: string;
  rows?: number;
  answer?: boolean;
}

export function Capture(props: CaptureProps) {
  const { collection, id, label, placeholder } = props;
  const saved = useRecord(collection, id);
  const fields = object(saved?.value);
  const stored = words(fields.text ?? fields.body);
  const { owner } = useVault();
  const [draft, setDraft] = useState<{
    text: string;
    base: Promise<EntryRevision | undefined>;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const current = draft?.text ?? stored;
  const wordCount = props.answer ? 0 : (current.match(/\S+/gu)?.length ?? 0);

  async function save() {
    if (!draft) {
      return;
    }

    setBusy(true);

    try {
      const base = await draft.base;
      if (!base) {
        throw new Error("O registro mudou durante a edição.");
      }

      await saveText(props, current, base.entry, base.token);

      setDraft(null);
      setMessage(
        current.trim()
          ? "Alterações salvas no caderno."
          : "Registro removido do caderno.",
      );
    } catch {
      setMessage("Não foi possível salvar. Seu texto continua disponível aqui.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ClientForm
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <label className="field">
        <span>{label}</span>
        <textarea
          rows={props.rows ?? 5}
          value={current}
          readOnly={busy}
          placeholder={placeholder}
          maxLength={60000}
          onChange={(event) => {
            const text = event.target.value;
            const base =
              draft?.base ??
              (saved?.revision
                ? Promise.resolve({ token: saved.revision, entry: saved, owner })
                : readRevision(collection, id)
                    .then((snapshot) =>
                      !snapshot.entry && snapshot.owner === (owner ?? null)
                        ? snapshot
                        : undefined,
                    )
                    .catch(() => undefined));

            setDraft({ text, base });
            setMessage("");
          }}
        />
      </label>
      <div className="actions">
        <Button type="submit" disabled={busy || draft === null}>
          {(!props.submit || props.answer) && <Icon name="save" size={17} />}
          <BusyLabel
            busy={busy}
            working="Salvando…"
            idle={props.submit ?? "Salvar anotação"}
          />
        </Button>
        {wordCount > 0 && (
          <small>
            {wordCount} {wordCount === 1 ? "palavra" : "palavras"}
          </small>
        )}
      </div>
      <p role="status">{message}</p>
    </ClientForm>
  );
}
