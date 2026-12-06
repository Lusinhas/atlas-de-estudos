import { type FormEvent, useRef } from "react";
import { fieldSets, Input, values } from "~/features/editor/fields";
import { Conflict, Review, useDraft } from "~/features/editor/revision";
import {
  type EditorState,
  request,
  resources,
  useAction,
} from "~/features/editor/session";
import { ButtonLink, Toast } from "~/ui/elements";

export function RecordForm({ state }: { state: EditorState }) {
  const { section, token = "", item } = state;
  const resource = resources[section][0];
  const path = resource + (item ? `/${encodeURIComponent(state.id)}` : "");
  const action = useAction();
  const draft = useDraft(item);
  const formRef = useRef<HTMLFormElement>(null);
  const fields = fieldSets[resource];
  const verify = draft.baseline && ["questions", "essays"].includes(resource);
  const back = `/admin/${section}`;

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
    if (!window.confirm("Excluir este registro do acervo?")) {
      return;
    }

    action.run(async () => {
      await request(path, "DELETE", token);
      location.assign(back);

      return undefined;
    });
  }

  return (
    <>
      <h2 id="editor-record-heading">{item ? "Editar registro" : "Criar registro"}</h2>
      <form
        key={draft.version}
        ref={formRef}
        method="post"
        aria-labelledby="editor-record-heading"
        className="editor-form panel"
        onSubmit={submit}
      >
        {fields.map((key) => (
          <Input
            key={key}
            name={key}
            section={section}
            options={state.options}
            choices={draft.fields?.choices}
            value={
              key === "publication" ? draft.fields?.publishedAt : draft.fields?.[key]
            }
          />
        ))}
        {verify && (
          <Review
            metadata={draft.baseline?.metadata}
            verified={draft.fields?.verified}
          />
        )}
        {draft.remote && (
          <Conflict
            remote={draft.remote}
            fields={fields}
            adopt={() => {
              if (formRef.current) {
                draft.reconcile(
                  values(new FormData(formRef.current), fields, draft.baseline),
                );
              }
            }}
          />
        )}
        <div className="actions">
          <button
            className="button primary"
            type="submit"
            disabled={action.pending || !!draft.remote}
          >
            {item ? "Salvar registro" : "Criar registro"}
          </button>
          <ButtonLink href={back}>Voltar à coleção</ButtonLink>
          {item && resource === "questions" && (
            <ButtonLink href={`${back}/${encodeURIComponent(state.id)}/pistas`}>
              Editar pistas
            </ButtonLink>
          )}
          {item && (
            <button
              className="button"
              type="button"
              onClick={remove}
              disabled={action.pending}
            >
              Excluir registro
            </button>
          )}
        </div>
        <Toast {...action.notice} />
      </form>
    </>
  );
}
