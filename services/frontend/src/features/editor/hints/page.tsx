import { type FormEvent, useState } from "react";
import {
  type EditorState,
  type Row,
  request,
  useAction,
} from "~/features/editor/session";
import { ContentSection } from "~/features/identity/settings";
import { Toast } from "~/ui/elements";
import { Current } from "./current";
import { Statement } from "./statement";
import { Commands, HintSteps } from "./steps";

const help =
  "Até 500 caracteres por pista. O estudante abre uma pista de cada vez enquanto " +
  "resolve a questão.";

export function Hints({ state }: { state: EditorState }) {
  const action = useAction();
  const [revision, setRevision] = useState(state.item?.revision);
  const [remote, setRemote] = useState<Row>();
  const path = `questions/${encodeURIComponent(state.id)}`;
  const token = state.token ?? "";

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

  function adopt(latest: Row) {
    setRevision(latest.revision);
    setRemote(undefined);
  }

  return (
    <form
      className="editor-form"
      method="post"
      aria-labelledby="hint-heading"
      onSubmit={save}
    >
      <div className="editor-form-main">
        <ContentSection
          rows
          title="Pistas da questão"
          description={help}
          headingId="hint-heading"
        >
          <HintSteps hints={state.item?.hints} />
          {remote && <Current remote={remote} adopt={() => adopt(remote)} />}
        </ContentSection>
      </div>
      <aside className="editor-form-side" aria-label="Ações e enunciado da questão">
        <Commands blocked={!!remote} pending={action.pending} />
        <Statement statement={state.item?.statement} />
        <Toast {...action.notice} />
      </aside>
    </form>
  );
}
