import { type FormEvent, useRef } from "react";
import { fieldSets, values } from "~/features/editor/fields";
import { keptPreview } from "~/features/editor/icons";
import { Commands, Conflict, Status, useDraft } from "~/features/editor/revision";
import {
  type EditorState,
  request,
  resources,
  useAction,
} from "~/features/editor/session";
import { Toast } from "~/ui/elements";
import { Family } from "./family";
import { Fields } from "./fields";
import { useProblem } from "./problems";

export function RecordForm({ state }: { state: EditorState }) {
  const { section, token = "", item } = state;
  const resource = resources[section][0];
  const path = resource + (item ? `/${encodeURIComponent(state.id)}` : "");
  const action = useAction();
  const draft = useDraft(item);
  const formRef = useRef<HTMLFormElement>(null);
  const { problem, guard, report } = useProblem(formRef);
  const fields = fieldSets[resource];
  const back = `/admin/${section}`;
  const refusal = problem?.field === "remove" ? problem.message : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    action.run(() =>
      guard(async () => {
        const changes = values(form, fields, draft.baseline);
        const result = await draft.save(path, token, changes);

        if (!item) {
          location.assign(`${back}/${encodeURIComponent(result.id)}`);
        }

        return "Registro salvo.";
      }),
    );
  }

  function remove() {
    action.run(() =>
      guard(async () => {
        await request(path, "DELETE", token);
        location.assign(back);

        return undefined;
      }, "remove"),
    );
  }

  function adopt() {
    if (!formRef.current) {
      return;
    }

    const form = new FormData(formRef.current);

    try {
      const changes = values(form, fields, draft.baseline);
      draft.reconcile({ ...changes, ...keptPreview(form, changes) });
    } catch (error) {
      report(error);
    }
  }

  return (
    <form
      key={draft.version}
      ref={formRef}
      method="post"
      aria-labelledby="editor-title"
      aria-busy={action.pending}
      className="editor-form"
      onSubmit={submit}
    >
      <div className="editor-form-main">
        <Fields
          state={state}
          fields={fields}
          draft={draft.fields ?? state.prefill}
          problem={problem}
        />
        {item && state.family && (
          <Family resource={resource} item={item} rows={state.family} />
        )}
      </div>
      <aside className="editor-form-side" aria-label="Situação e ações do registro">
        <Status resource={resource} baseline={draft.baseline} fields={draft.fields} />
        {draft.remote && (
          <Conflict
            remote={draft.remote}
            resource={resource}
            fields={fields}
            adopt={adopt}
          />
        )}
        <Commands
          editing={!!item}
          pending={action.pending}
          blocked={!!draft.remote}
          back={back}
          problem={refusal}
          remove={remove}
        />
        <Toast {...action.notice} />
      </aside>
    </form>
  );
}
