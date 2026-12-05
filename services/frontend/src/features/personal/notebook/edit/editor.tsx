import { Button } from "../../../../ui/styles";
import type { Entry } from "../../state";
import { ConfirmRemoval } from "./confirm";
import { NoteForm } from "./form";
import { useNoteEditor } from "./state";

export function EditNote({ entry }: { entry: Entry }) {
  const { draft, setDraft, removing, setRemoving, error, busy, edit, commit, remove } =
    useNoteEditor(entry);

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {draft ? (
        <NoteForm
          draft={draft}
          setDraft={setDraft}
          busy={busy}
          submit={commit}
          cancel={() => setDraft(undefined)}
        />
      ) : (
        <div className="actions">
          <Button type="button" variant="secondary" onClick={edit}>
            Editar anotação
          </Button>
          <Button type="button" variant="secondary" onClick={() => setRemoving(entry)}>
            Remover anotação
          </Button>
        </div>
      )}
      {removing && (
        <ConfirmRemoval
          busy={busy}
          remove={remove}
          cancel={() => setRemoving(undefined)}
        />
      )}
    </>
  );
}
