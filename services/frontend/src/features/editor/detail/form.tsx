import { type FormEvent, useRef } from "react";
import { fieldSets, values } from "~/features/editor/fields";
import { Commands, Conflict, Status, useDraft } from "~/features/editor/revision";
import {
  type EditorState,
  request,
  resources,
  useAction,
} from "~/features/editor/session";
import { Toast } from "~/ui/elements";
import { Fields } from "./fields";

export function RecordForm({ state }: { state: EditorState }) {
  const { section, token = "", item } = state;
  const resource = resources[section][0];
  const path = resource + (item ? `/${encodeURIComponent(state.id)}` : "");
  const action = useAction();
  const draft = useDraft(item);
  const formRef = useRef<HTMLFormElement>(null);
  const fields = fieldSets[resource];
  const back = `/admin/${section}`;
  const hints = item && resource === "questions";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    action.run(async () => {
      const changes = values(form, fields, draft.baseline);
      const result = await draft.save(path, token, changes);

      if (!item) {
        location.assign(`${back}/${encodeURIComponent(result.id)}`);
      }

      return "Registro salvo.";
    });
  }

  function remove() {
    action.run(async () => {
      await request(path, "DELETE", token);
      location.assign(back);

      return undefined;
    });
  }

  function adopt() {
    if (formRef.current) {
      draft.reconcile(values(new FormData(formRef.current), fields, draft.baseline));
    }
  }

  return (
    <form
      key={draft.version}
      ref={formRef}
      method="post"
      aria-labelledby="editor-record-heading"
      aria-busy={action.pending}
      className="editor-record"
      onSubmit={submit}
    >
      <Fields state={state} fields={fields} draft={draft.fields} />
      <aside className="editor-record-side" aria-label="Situação e ações do registro">
        <Status resource={resource} baseline={draft.baseline} fields={draft.fields} />
        {draft.remote && (
          <Conflict remote={draft.remote} fields={fields} adopt={adopt} />
        )}
        <Commands
          editing={!!item}
          pending={action.pending}
          blocked={!!draft.remote}
          back={back}
          hints={hints ? `${back}/${encodeURIComponent(state.id)}/pistas` : undefined}
          remove={remove}
        />
        <Toast {...action.notice} />
      </aside>
    </form>
  );
}
