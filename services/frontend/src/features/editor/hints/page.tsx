import { type FormEvent, useState } from "react";
import {
  type EditorState,
  type Row,
  request,
  useAction,
} from "~/features/editor/session";
import { RichText } from "~/ui/content";
import { Icon, Toast } from "~/ui/elements";
import { Current } from "./current";
import { HintSteps } from "./steps";

export function Hints({ state }: { state: EditorState }) {
  const action = useAction();
  const [revision, setRevision] = useState(state.item?.revision);
  const [remote, setRemote] = useState<Row>();
  const path = `questions/${encodeURIComponent(state.id)}`;
  const token = state.token ?? "";
  const number = state.item?.number;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = new FormData(event.currentTarget).getAll("hint");
    action.run(async () => {
      const hints = values.map((v) => String(v).trim()).filter(Boolean);

      try {
        const result = await request(`${path}/hints`, "PATCH", token, {
          hints,
          revision,
        });
        setRevision(result.revision ?? result.item?.revision);
      } catch (error) {
        if ((error as { status?: number })?.status === 409) {
          setRemote((await request(path, "GET", token)).item);
        }

        throw error;
      }

      return "Pistas salvas.";
    });
  }

  return (
    <div className="hint-sheet">
      <section className="window hint-reference" aria-labelledby="hint-statement">
        <h2 className="window-title" id="hint-statement">
          Enunciado
          {number != null && <span className="tag">Questão {String(number)}</span>}
        </h2>
        <div className="window-body">
          <RichText value={state.item?.statement} />
        </div>
      </section>
      <form className="editor-form hint-writing" method="post" onSubmit={save}>
        <HintSteps hints={state.item?.hints} />
        {remote && (
          <Current
            remote={remote}
            adopt={() => {
              setRevision(remote.revision);
              setRemote(undefined);
            }}
          />
        )}
        <div className="hint-actions">
          <button
            className="button primary"
            type="submit"
            disabled={action.pending || !!remote}
          >
            <Icon name="save" size={16} />
            Salvar pistas
          </button>
          <a
            className="button quiet"
            href="/admin/questoes"
            aria-label="Voltar às questões"
          >
            <Icon name="back" size={16} />
            <span>
              Voltar<span className="hint-destination"> às questões</span>
            </span>
          </a>
        </div>
        <Toast {...action.notice} />
      </form>
    </div>
  );
}
