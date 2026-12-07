import { useEffect, useState } from "react";
import { getDraft, saveDraft } from "~/features/notebook/local";
import { Toast } from "~/ui/elements";
import { draftState, stateLabels, stateTones, wordCount } from "./status";

export function Draft({ id, title }: { id: string; title: string }) {
  const [text, set] = useState("");
  const [saved, cache] = useState<string | null>(null);
  const [notice, show] = useState<{ message: string; tone?: "error" }>();
  const [unavailable, setUnavailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const state = draftState({ text, saved, saving, unavailable });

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
    <section className="stack sticky wr-draft" aria-labelledby="rascunho-titulo">
      <header className="section-head">
        <h2 id="rascunho-titulo">Seu rascunho</h2>
      </header>
      <div className="window">
        <div className="window-title wr-draft-state">
          <span className={`tag ${stateTones[state] ?? ""}`}>{stateLabels[state]}</span>
          <span>{wordCount(text)}</span>
        </div>
        <div className="window-body stack">
          <label className="wr-field">
            <span className="label">Texto da redação</span>
            <textarea
              id="rascunho"
              rows={14}
              value={text}
              readOnly={saved === null}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <div className="actions wr-draft-actions">
            <button
              type="button"
              className="button primary"
              disabled={saving || saved === null || saved === text}
              aria-busy={saving}
              onClick={save}
            >
              <span aria-hidden={saving}>Salvar rascunho</span>
              <span aria-hidden={!saving}>Salvando…</span>
            </button>
            <p className="hint">Guardado no caderno deste navegador.</p>
          </div>
          {unavailable && (
            <p className="notice warning" role="status">
              Recarregue a página para abrir o rascunho.
            </p>
          )}
        </div>
      </div>
      <Toast
        message={notice?.message ?? ""}
        tone={notice?.tone}
        dismiss={() => show(undefined)}
      />
    </section>
  );
}
