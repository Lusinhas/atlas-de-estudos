import { useEffect, useId, useRef } from "react";
import { SignIn, useMember } from "~/features/study/progress";
import { Icon } from "~/ui/elements";
import { useDraft } from "./draft";
import { Field, type Note, Save } from "./field";

interface Props {
  id: string;
  title: string;
  url: string;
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
      <button
        ref={trigger}
        type="button"
        className="button small st-notes-trigger"
        popoverTarget={popover}
        aria-haspopup="dialog"
        aria-label={saved ? "Anotações, 1 anotação salva" : "Anotações"}
      >
        <Icon name="annotation" size={16} />
        <span>Anotações</span>
        {saved && (
          <span className="st-count" aria-hidden="true">
            1
          </span>
        )}
      </button>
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
        <Save note={note} label="Salvar anotação" small />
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
        <SignIn label="Entre para anotar" />
      </footer>
    </>
  );
}

function usePanelFocus() {
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = panel.current;
    const toggle = (event: Event) => {
      const open = (event as ToggleEvent).newState === "open";
      const active = document.activeElement;

      if (open) {
        element?.querySelector<HTMLElement>("textarea, .st-notes-foot a")?.focus();
      } else if (!active || active === document.body || element?.contains(active)) {
        trigger.current?.focus();
      }
    };

    element?.addEventListener("toggle", toggle);

    return () => element?.removeEventListener("toggle", toggle);
  }, []);

  return { panel, trigger };
}
