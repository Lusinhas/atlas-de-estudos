import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { getNote, saveNote } from "~/features/notebook/local";
import { Panel } from "~/features/reading/materials";
import { Icon, Toast } from "~/ui/elements";

interface Props {
  id: string;
  title: string;
  url: string;
  exercise?: boolean;
}

export function Notes({ id, title, url, exercise }: Props) {
  const kind = exercise ? "exercise" : "lesson";
  const [draft, setDraft] = useState<string | null>(null);
  const [notice, setMessage] = useState<{ message: string; tone?: "error" }>();
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    getNote(kind, id)
      .then((v) => {
        if (active) {
          setUnavailable(false);
          setDraft(v);
        }
      })
      .catch(() => {
        if (active) {
          setUnavailable(true);
        }
      });

    return () => {
      active = false;
    };
  }, [id, kind]);

  async function save() {
    if (draft === null || busy) {
      return;
    }

    setBusy(true);

    try {
      await saveNote(kind, id, draft, title, url);
      setMessage({ message: exercise ? "Resposta salva." : "Anotação salva." });
    } catch {
      setMessage({
        message: "Não foi possível salvar. Tente novamente.",
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <div className={exercise ? "st-notes" : "st-notes st-lesson-note"} aria-busy={busy}>
      <fieldset className="st-entry">
        <label>
          <span>
            {exercise
              ? "Sua resposta"
              : url.startsWith("/treinos/estrategias")
                ? "Anotação sobre a estratégia"
                : "Anotação sobre a aula"}
          </span>
          <textarea
            rows={exercise ? undefined : 5}
            value={draft ?? ""}
            readOnly={draft === null || busy}
            onChange={(e) => {
              setDraft(e.target.value);
              setMessage(undefined);
            }}
            placeholder={
              exercise
                ? "Escreva seu raciocínio."
                : "Registre uma ideia ou dúvida desta aula."
            }
          />
        </label>
        <button
          type="button"
          className="st-btn"
          disabled={!draft?.trim() || busy}
          onClick={save}
        >
          {exercise ? (
            <Save size={16} aria-hidden="true" />
          ) : (
            <Icon name="save" size={17} />
          )}
          <span>
            {busy ? "Salvando…" : exercise ? "Salvar resposta" : "Salvar anotação"}
          </span>
        </button>
        {unavailable && (
          <p role="status">Recarregue a página para abrir este registro.</p>
        )}
        <Toast
          message={notice?.message ?? ""}
          tone={notice?.tone}
          dismiss={() => setMessage(undefined)}
        />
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
