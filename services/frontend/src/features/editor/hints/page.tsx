import { type FormEvent, useState } from "react";
import {
  type EditorState,
  type Row,
  request,
  useAction,
} from "~/features/editor/session";
import { Toast } from "~/ui/elements";
import { Current } from "./current";
import { Statement } from "./statement";
import { Commands, HintSteps } from "./steps";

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
      <form
        className="board"
        method="post"
        aria-labelledby="hint-heading"
        onSubmit={save}
      >
        <header className="board-head">
          <h2 id="hint-heading">Pistas da questão</h2>
          <p>Até 500 caracteres por pista</p>
        </header>
        <div className="field-rows">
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
          <Commands blocked={action.pending || !!remote} />
        </div>
        <Toast {...action.notice} />
      </form>
      <Statement statement={state.item?.statement} number={number} />
    </div>
  );
}
