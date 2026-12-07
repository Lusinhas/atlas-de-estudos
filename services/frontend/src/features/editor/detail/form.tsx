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
  const hints = item && resource === "questions";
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
      aria-labelledby="editor-record-heading"
      aria-busy={action.pending}
      className="editor-record"
      onSubmit={submit}
    >
      <Fields state={state} fields={fields} draft={draft.fields} problem={problem} />
      <aside className="editor-record-side" aria-label="Situação e ações do registro">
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
          hints={hints ? `${back}/${encodeURIComponent(state.id)}/pistas` : undefined}
          problem={refusal}
          remove={remove}
        />
        <Toast {...action.notice} />
      </aside>
    </form>
  );
}
