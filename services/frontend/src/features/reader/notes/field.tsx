import { Icon, Toast } from "~/ui/elements";
import type { useDraft } from "./draft";

export type Note = ReturnType<typeof useDraft>;

interface FieldProps {
  note: Note;
  label: string;
  placeholder: string;
  compact?: boolean;
}

interface SaveProps {
  note: Note;
  label: string;
  variant: "primary" | "small";
}

export function Field({ note, label, placeholder, compact }: FieldProps) {
  return (
    <div className="st-notes" aria-busy={note.busy}>
      <label className="st-entry">
        <span className="visually-hidden">{label}</span>
        <textarea
          className={compact ? undefined : "ruled-paper"}
          rows={compact ? 2 : 5}
          value={note.draft ?? ""}
          readOnly={note.draft === null || note.busy}
          onChange={(event) => note.write(event.target.value)}
          placeholder={placeholder}
        />
      </label>
      {note.conflict && (
        <p className="hint" role="status">
          Esta anotação mudou em outro aparelho. Ao salvar, o texto daqui fica na
          anotação e o outro vira uma cópia no seu caderno.
        </p>
      )}
      {note.unavailable && (
        <p className="hint" role="status">
          Recarregue a página para abrir este registro.
        </p>
      )}
      <Toast
        message={note.notice?.message ?? ""}
        tone={note.notice?.tone}
        dismiss={note.dismiss}
      />
    </div>
  );
}

export function Save({ note, label, variant }: SaveProps) {
  return (
    <button
      type="button"
      className={`button ${variant}`}
      disabled={!note.draft?.trim() || note.busy}
      aria-busy={note.busy || undefined}
      onClick={note.save}
    >
      <Icon name="save" size={16} />
      <span className="swap">
        <span data-hidden={note.busy || undefined}>{label}</span>
        <span data-hidden={note.busy ? undefined : ""}>Salvando…</span>
      </span>
    </button>
  );
}
