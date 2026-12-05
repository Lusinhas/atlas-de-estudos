import { type FormEvent, useState } from "react";
import {
  type EditorState,
  type Row,
  request,
  useAction,
} from "~/features/editor/session";
import { RichText } from "~/ui/content";
import { Icon, Toast } from "~/ui/elements";

import { HintSteps } from "./steps";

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
    <section className="hint-workspace">
      <header className="hint-heading">
        <h1>Editar pistas</h1>
        <p>Prepare a ajuda que o estudante poderá abrir durante a resolução.</p>
      </header>
      <div className="hint-sheet">
        <section className="hint-reference">
          <header className="hint-source">
            <h2>Enunciado</h2>
            {state.item?.number != null && (
              <span>Questão {String(state.item.number)}</span>
            )}
          </header>
          <RichText value={state.item?.statement} />
        </section>
        <form className="hint-writing" method="post" onSubmit={save}>
          <HintSteps hints={hints} />
          {remote && (
            <aside>
              <h3>Pistas da versão atual</h3>
              {Array.isArray(remote.hints) && (
                <p>{remote.hints.map(String).join(" · ")}</p>
              )}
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
          <div className="hint-actions">
            <button
              className="button primary"
              type="submit"
              disabled={action.pending || !!remote}
            >
              Salvar pistas
            </button>
            <a href="/admin/questoes" aria-label="Voltar às questões">
              <Icon name="back" size={16} />
              <span>
                Voltar<span className="hint-destination"> às questões</span>
              </span>
            </a>
          </div>
          {action.failed && <p role="alert">{action.message}</p>}
          <Toast
            message={action.failed ? "" : action.message}
            dismiss={action.dismiss}
          />
        </form>
      </div>
    </section>
  );
}
