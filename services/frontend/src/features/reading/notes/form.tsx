import { Panel } from "~/features/reading/materials";
import { SignIn, useMember } from "~/features/study/progress";
import { Icon, Toast } from "~/ui/elements";
import { useDraft } from "./draft";

interface Props {
  id: string;
  title: string;
  url: string;
  exercise?: boolean;
}

export function Notes(props: Props) {
  const member = useMember();
  const form = member === false ? <Visitor {...props} /> : <Entry {...props} />;

  return props.exercise ? (
    form
  ) : (
    <Panel title="Minhas anotações" icon="annotation">
      {form}
    </Panel>
  );
}

function Visitor({ exercise }: Props) {
  return (
    <div className="st-notes st-visitor">
      <p>
        {exercise
          ? "Entre para guardar seu raciocínio no caderno."
          : "Entre para anotar ideias e dúvidas desta aula no seu caderno."}
      </p>
      <SignIn label="Entre para anotar" quiet />
    </div>
  );
}

function Entry(props: Props) {
  const { exercise, url } = props;
  const { draft, notice, unavailable, busy, save, write, dismiss } = useDraft(props);
  const label = exercise
    ? "Sua resposta"
    : url.startsWith("/treinos/estrategias")
      ? "Anotação sobre a estratégia"
      : "Anotação sobre a aula";

  return (
    <div className="st-notes" aria-busy={busy}>
      <fieldset className="st-entry">
        <label>
          <span className={exercise ? "label" : "visually-hidden"}>{label}</span>
          <textarea
            rows={exercise ? 3 : 5}
            value={draft ?? ""}
            readOnly={draft === null || busy}
            onChange={(event) => write(event.target.value)}
            placeholder={
              exercise
                ? "Escreva seu raciocínio."
                : "Registre uma ideia ou dúvida desta aula."
            }
          />
        </label>
        <div className="st-entry-actions">
          <button
            type="button"
            className={exercise ? "button small" : "button"}
            disabled={!draft?.trim() || busy}
            onClick={save}
          >
            <Icon name="save" size={16} />
            <span>
              {busy ? "Salvando…" : exercise ? "Salvar resposta" : "Salvar anotação"}
            </span>
          </button>
          {!exercise && (
            <p className="hint">A anotação fica guardada em Meu caderno.</p>
          )}
        </div>
        {unavailable && (
          <p className="hint" role="status">
            Recarregue a página para abrir este registro.
          </p>
        )}
        <Toast message={notice?.message ?? ""} tone={notice?.tone} dismiss={dismiss} />
      </fieldset>
    </div>
  );
}
