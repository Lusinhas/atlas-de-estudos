import { type RefObject, useId } from "react";
import { Tip } from "~/features/reader/layout";
import { SignIn, useMember } from "~/features/study/progress";
import { Icon } from "~/ui/elements";
import { useDraft } from "./draft";
import { Field, type Note, Save } from "./field";
import { usePanelFocus } from "./focus";

interface Props {
  id: string;
  title: string;
  url: string;
}

interface TriggerProps {
  control: RefObject<HTMLButtonElement | null>;
  popover: string;
  saved: boolean;
}

export function NotesPanel(props: Props) {
  const popover = useId();
  const member = useMember();
  const note = useDraft(props);
  const { panel, trigger } = usePanelFocus();
  const strategy = props.url.startsWith("/treinos/estrategias");
  const saved = !!note.saved.trim();

  return (
    <>
      <Trigger control={trigger} popover={popover} saved={saved} />
      <div
        ref={panel}
        id={popover}
        popover="auto"
        role="dialog"
        aria-labelledby={`${popover}-titulo`}
        className="st-notes-panel"
      >
        <header className="st-notes-head">
          <h2 id={`${popover}-titulo`}>Minhas anotações</h2>
          <button
            type="button"
            className="button small square quiet"
            popoverTarget={popover}
            popoverTargetAction="hide"
            aria-label="Fechar anotações"
          >
            <Icon name="close" size={16} />
          </button>
        </header>
        {member === false ? <Visitor /> : <Editor note={note} strategy={strategy} />}
      </div>
    </>
  );
}

function Trigger({ control, popover, saved }: TriggerProps) {
  return (
    <button
      ref={control}
      type="button"
      className="button small quiet st-tool st-notes-trigger"
      popoverTarget={popover}
      aria-haspopup="dialog"
      aria-label={saved ? "Anotações, 1 anotação salva" : "Anotações"}
    >
      <Icon name="annotation" size={18} />
      <span className="st-notes-label">Anotações</span>
      {saved && (
        <span className="st-count" aria-hidden="true">
          1
        </span>
      )}
      <Tip text="Anotações" />
    </button>
  );
}

function Editor({ note, strategy }: { note: Note; strategy: boolean }) {
  return (
    <>
      <div className="st-notes-body">
        <Field
          note={note}
          label={strategy ? "Anotação sobre a estratégia" : "Anotação sobre a aula"}
          placeholder="Registre uma ideia ou dúvida desta aula."
        />
      </div>
      <footer className="st-notes-foot">
        <p className="hint">A anotação fica guardada em Meu caderno.</p>
        <Save note={note} label="Salvar anotação" variant="small" />
      </footer>
    </>
  );
}

function Visitor() {
  return (
    <>
      <div className="st-notes-body">
        <p className="st-remark">
          Entre para anotar ideias e dúvidas desta aula no seu caderno.
        </p>
      </div>
      <footer className="st-notes-foot">
        <SignIn label="Entrar para anotar" />
      </footer>
    </>
  );
}
