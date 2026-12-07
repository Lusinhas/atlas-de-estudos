import { Panel } from "~/features/reading/materials";
import { Icon, Toast } from "~/ui/elements";
import { useDraft } from "./draft";

interface Props {
  id: string;
  title: string;
  url: string;
  exercise?: boolean;
}

export function Notes(props: Props) {
  const { exercise, url } = props;
  const { draft, notice, unavailable, busy, save, write, dismiss } = useDraft(props);
  const label = exercise
    ? "Sua resposta"
    : url.startsWith("/treinos/estrategias")
      ? "Anotação sobre a estratégia"
      : "Anotação sobre a aula";
  const action = exercise ? "Salvar resposta" : "Salvar anotação";

  const form = (
    <div className={exercise ? "st-notes" : "st-notes st-lesson-note"} aria-busy={busy}>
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
            <span>{busy ? "Salvando…" : action}</span>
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

  return exercise ? (
    form
  ) : (
    <Panel title="Minhas anotações" icon="annotation">
      {form}
    </Panel>
  );
}
