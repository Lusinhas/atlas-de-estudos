import { useEffect, useState } from "react";
import { getDraft, saveDraft } from "~/features/notebook/local";
import { AtlasIcon, Toast } from "~/ui/elements";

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
  const [notice, show] = useState<{ message: string; tone?: "error" }>();
  const [unavailable, setUnavailable] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    getDraft(id, location.pathname)
      .then((value) => {
        if (active) {
          setUnavailable(false);
          set(value);
          cache(value);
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
  }, [id]);

  async function save() {
    setSaving(true);
    try {
      await saveDraft(id, text, title, location.pathname);
      cache(text);
      show({ message: "Rascunho salvo." });
    } catch {
      show({ message: "Não foi possível salvar o rascunho.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="pr-draft">
      <h2>Seu rascunho</h2>
      <div className="pr-card">
        <label>
          Texto da redação
          <textarea
            id="rascunho"
            rows={14}
            value={text}
            readOnly={saved === null}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="pr-button primary"
          disabled={saving || saved === null || saved === text}
          aria-busy={saving}
          onClick={save}
        >
          <span aria-hidden={saving}>Salvar rascunho</span>
          <span aria-hidden={!saving}>Salvando…</span>
        </button>
        {unavailable && <p role="status">Recarregue a página para abrir o rascunho.</p>}
        <Toast
          message={notice?.message ?? ""}
          tone={notice?.tone}
          dismiss={() => show(undefined)}
        />
      </div>
    </section>
  );
}
