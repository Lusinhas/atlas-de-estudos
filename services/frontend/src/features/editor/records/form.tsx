import { type FormEvent, useRef } from "react";
import { fieldSets, Input, values } from "~/features/editor/fields";
import { Commands, Conflict, Status, useDraft } from "~/features/editor/revision";
import {
  type EditorState,
  request,
  resources,
  useAction,
} from "~/features/editor/session";
import { Toast } from "~/ui/elements";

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
    <section className="editor-record" aria-labelledby="editor-record-heading">
      <h2 id="editor-record-heading">{item ? "Editar registro" : "Criar registro"}</h2>
      <form
        key={draft.version}
        ref={formRef}
        method="post"
        aria-labelledby="editor-record-heading"
        aria-busy={action.pending}
        className="editor-form editor-record-form"
        onSubmit={submit}
      >
        <div className="editor-record-fields">
          {fields
            .filter((key) => key !== "publication")
            .map((key) => (
              <Input
                key={key}
                name={key}
                section={section}
                options={state.options}
                choices={draft.fields?.choices}
                value={draft.fields?.[key]}
              />
            ))}
        </div>
        <div className="editor-record-side">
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
        </div>
      </form>
    </section>
  );
}
