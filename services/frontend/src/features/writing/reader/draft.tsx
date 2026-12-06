import { useEffect, useState } from "react";
import { getDraft, saveDraft } from "~/features/notebook/local";
import { AtlasIcon } from "~/ui/elements";

export function WritingTitle() {
  return (
    <div className="pr-writing-title">
      <h2>Proposta de escrita</h2>
      <a className="pr-button" href="#rascunho">
        <AtlasIcon name="edit" size={16} />
        Ir ao rascunho
      </a>
    </div>
  );
}

export function Draft({ id, title }: { id: string; title: string }) {
  const [text, set] = useState("");
  const [saved, cache] = useState<string | null>(null);
  const [message, show] = useState("");

  useEffect(() => {
    let active = true;

    getDraft(id, location.pathname)
      .then((value) => {
        if (active) {
          set(value);
          cache(value);
        }
      })
      .catch(() => {
        if (active) {
          show("Recarregue a página para abrir o rascunho.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function save() {
    try {
      await saveDraft(id, text, title, location.pathname);
      cache(text);
      show("Rascunho salvo.");
    } catch {
      show("Não foi possível salvar o rascunho.");
    }
  }

  return (
    <section className="pr-draft" id="rascunho">
      <h2>Seu rascunho</h2>
      <div className="pr-card">
        <label>
          Texto da redação
          <textarea
            rows={14}
            value={text}
            readOnly={saved === null}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="pr-button primary"
          disabled={saved === null || saved === text}
          onClick={save}
        >
          Salvar rascunho
        </button>
        <span role="status">{message}</span>
      </div>
    </section>
  );
}
