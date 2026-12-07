import { useEffect, useState } from "react";
import { getNote, saveNote } from "~/features/notebook/local";
import { AtlasIcon, Toast } from "~/ui/elements";
import { caption, examLink, Outside } from "~/ui/practice";
import type { Question } from "./question";

export function Resources({ q, href }: { q: Question; href: string }) {
  return (
    <aside aria-label="Caderno e prova" className="pr-sidebar sticky">
      <Notes q={q} href={href} />
      <section className="window pr-booklet" aria-label="Caderno da prova">
        <h2 className="window-title">
          <AtlasIcon name="exam" size={14} />
          Caderno da prova
        </h2>
        <div className="window-body">
          <p className="pr-booklet-name">
            <strong>
              {q.exam.institution.shortName} {q.exam.year}
            </strong>
            {[q.exam.phase, caption(q.exam.booklet) || q.exam.title]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <a className="button" href={examLink(q.exam)}>
            <AtlasIcon name="lesson" size={16} />
            Abrir caderno da prova
          </a>
          <Outside href={q.sourceUrl}>
            <AtlasIcon name="externalFile" size={16} />
            Abrir PDF da prova
          </Outside>
        </div>
      </section>
    </aside>
  );
}

function Notes({ q, href }: { q: Question; href: string }) {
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
      const title = `${exam} · Questão ${q.code ?? q.number}`;
      await saveNote("question", q.id, text, title, href);
      cache(text);
      show({ message: "Anotação salva." });
    } catch {
      show({ message: "Não foi possível salvar a anotação.", tone: "error" });
    }
  }

  return (
    <section className="window pr-notes">
      <h2 className="window-title">
        <AtlasIcon name="annotation" size={14} />
        Minhas anotações
      </h2>
      <div className="window-body">
        <textarea
          aria-label="Anotação sobre a questão"
          value={text}
          readOnly={saved === null}
          onChange={(e) => set(e.target.value)}
          rows={5}
          placeholder="O que ajudou você a resolver esta questão?"
        />
        <button
          className="button"
          type="button"
          onClick={save}
          disabled={saved === null || text === saved}
        >
          <AtlasIcon name="save" size={16} />
          Salvar anotação
        </button>
        {unavailable && (
          <p className="notice warning" role="status">
            Recarregue a página para abrir a anotação.
          </p>
        )}
        <Toast
          message={notice?.message ?? ""}
          tone={notice?.tone}
          dismiss={() => show(undefined)}
        />
      </div>
    </section>
  );
}
