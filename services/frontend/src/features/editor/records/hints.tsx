import { type FormEvent, useState } from "react";
import {
  type EditorState,
  type Row,
  request,
  useAction,
} from "~/features/editor/session";
import { ButtonLink } from "~/ui/elements";

export function Hints({ state }: { state: EditorState }) {
  const action = useAction();
  const [revision, setRevision] = useState(state.item?.revision);
  const [remote, setRemote] = useState<Row>();
  const hints = state.item?.hints;
  const path = `questions/${encodeURIComponent(state.id)}`;
  const token = state.token ?? "";

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = new FormData(event.currentTarget).getAll("hint");
    action.run(async () => {
      const lines = values.map((v) => String(v).trim()).filter(Boolean);

      try {
        const result = await request(`${path}/hints`, "PATCH", token, {
          hints: lines,
          revision,
        });
        setRevision(result.revision ?? result.item?.revision);
      } catch (error) {
        if ((error as { status?: number })?.status === 409) {
          const latest = await request(path, "GET", token);
          setRemote(latest.item);
        }

        throw error;
      }

      return "Pistas salvas.";
    });
  }

  return (
    <form className="panel editor-form" method="post" onSubmit={save}>
      {[0, 1].map((i) => (
        <label key={i}>
          Pista {i + 1}
          <textarea
            name="hint"
            rows={3}
            maxLength={500}
            defaultValue={Array.isArray(hints) ? hints[i] : ""}
          />
        </label>
      ))}
      {remote && (
        <aside>
          <h3>Pistas da versão atual</h3>
          {Array.isArray(remote.hints) && <p>{remote.hints.map(String).join(" · ")}</p>}
          <button
            type="button"
            className="button"
            onClick={() => {
              setRevision(remote.revision);
              setRemote(undefined);
            }}
          >
            Usar versão atual como base
          </button>
        </aside>
      )}
      <div className="actions">
        <button
          className="button primary"
          type="submit"
          disabled={action.pending || !!remote}
        >
          Salvar pistas
        </button>
        <ButtonLink href="/admin/questoes">Voltar às questões</ButtonLink>
      </div>
      <p role="status">{action.message}</p>
    </form>
  );
}
