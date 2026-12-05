import { ClientForm } from "@/data/browser";
import { BusyLabel, Button, Icon } from "@/ui";

import { useNote } from "./note";
import { entryText } from "./records";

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
  const { label, placeholder } = props;
  const { current, dirty, conflict, busy, ready, message, save, edit, retain } =
    useNote(props);
  const wordCount = props.answer ? 0 : (current.match(/\S+/gu)?.length ?? 0);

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
          readOnly={busy || !ready}
          placeholder={placeholder}
          maxLength={60000}
          onChange={(event) => edit(event.target.value)}
        />
      </label>
      {conflict && (
        <div>
          <details>
            <summary>Consultar versão do caderno</summary>
            <p>{entryText(conflict.entry?.value) || "O registro foi removido."}</p>
          </details>
          <Button variant="light" onClick={() => retain(conflict.token)}>
            Manter meu texto para salvar
          </Button>
        </div>
      )}
      <div className="actions">
        <Button type="submit" disabled={busy || !dirty || Boolean(conflict)}>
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
