import { useEffect, useState } from "react";
import { getNote, saveNote } from "~/features/notebook/local";
import { AtlasIcon, Toast } from "~/ui/elements";
import { caption, examLink, Outside } from "~/ui/practice";
import type { Question } from "./question";

export function Resources({ q, href }: { q: Question; href: string }) {
  const [text, set] = useState("");
  const [saved, cache] = useState<string | null>(null);
  const [notice, show] = useState<{ message: string; tone?: "error" }>();
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;

    getNote("question", q.id)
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
  }, [q.id]);

  async function save() {
    try {
      const exam = `${q.exam.institution.shortName} ${q.exam.year}`;
      await saveNote(
        "question",
        q.id,
        text,
        `${exam} · Questão ${q.code ?? q.number}`,
        href,
      );
      cache(text);
      show({ message: "Anotação salva." });
    } catch {
      show({ message: "Não foi possível salvar a anotação.", tone: "error" });
    }
  }

  return (
    <aside aria-label="Caderno e prova" className="pr-sidebar">
      <section className="pr-card">
        <h2 className="pr-tool-title">
          <AtlasIcon name="edit" size={34} />
          Minhas anotações
        </h2>
        <div className="pr-pad">
          <textarea
            aria-label="Anotação sobre a questão"
            value={text}
            readOnly={saved === null}
            onChange={(e) => set(e.target.value)}
            rows={5}
            placeholder="O que ajudou você a resolver esta questão?"
          />
          <button
            className="pr-button"
            type="button"
            onClick={save}
            disabled={saved === null || text === saved}
          >
            <AtlasIcon name="save" size={17} />
            Salvar anotação
          </button>
          {unavailable && (
            <p role="status">Recarregue a página para abrir a anotação.</p>
          )}
          <Toast
            message={notice?.message ?? ""}
            tone={notice?.tone}
            dismiss={() => show(undefined)}
          />
        </div>
      </section>
      <section className="pr-card pr-exam-note" aria-label="Caderno da prova">
        <div className="pr-exam-heading">
          <i>
            <AtlasIcon name="exam" size={23} />
          </i>
          <div>
            <strong>
              {q.exam.institution.shortName} {q.exam.year}
            </strong>
            <p>
              {[q.exam.phase, caption(q.exam.booklet) || q.exam.title]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
        <a className="pr-button" href={examLink(q.exam)}>
          <AtlasIcon name="lesson" size={16} />
          Abrir caderno da prova
        </a>
        <Outside href={q.sourceUrl}>
          <AtlasIcon name="externalFile" size={16} />
          Abrir PDF da prova
        </Outside>
      </section>
    </aside>
  );
}
