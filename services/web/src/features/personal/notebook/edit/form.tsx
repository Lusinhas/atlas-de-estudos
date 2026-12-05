import type { FormEventHandler } from "react";
import { Button } from "../../../../ui/styles";
import type { Draft } from "./state";

export function NoteForm({
  draft,
  setDraft,
  busy,
  submit,
  cancel,
}: {
  draft: Draft;
  setDraft: (draft: Draft) => void;
  busy: boolean;
  submit: FormEventHandler<HTMLFormElement>;
  cancel: () => void;
}) {
  return (
    <form className="atlas-personal-form" onSubmit={submit}>
      <label className="field">
        Título
        <input
          required
          value={draft.title}
          maxLength={150}
          onChange={(event) => setDraft({ ...draft, title: event.currentTarget.value })}
        />
      </label>
      <label className="field">
        Anotação
        <textarea
          rows={4}
          required
          value={draft.text}
          maxLength={24000}
          onChange={(event) => setDraft({ ...draft, text: event.currentTarget.value })}
        />
      </label>
      <div className="actions">
        <Button type="submit" disabled={busy}>
          Salvar alterações
        </Button>
        <Button type="button" variant="secondary" onClick={() => cancel()}>
          Cancelar edição
        </Button>
      </div>
    </form>
  );
}
