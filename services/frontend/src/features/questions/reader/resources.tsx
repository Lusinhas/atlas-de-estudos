import { AtlasIcon } from "~/ui/elements";
import { caption, examLink, Outside } from "~/ui/practice";
import { Notes } from "./notes";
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
