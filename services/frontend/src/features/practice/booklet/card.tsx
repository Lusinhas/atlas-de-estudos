import type { QuestionDetailDto } from "@atlas/core";
import { attachment, bookletLabel, examPath } from "@/application/data";
import { AdminLink, Button, Icon } from "@/ui";
import { documentLabel } from "./document";

export function Booklet({ item }: { item: QuestionDetailDto }) {
  const { exam } = item;
  const source = attachment(item.sourceUrl);
  const edition = [exam.phase, bookletLabel(exam.booklet)].filter(Boolean).join(" · ");

  return (
    <section className="examBookmark" aria-label="Caderno da prova">
      <div className="bookletHeading">
        <span className="bookletMark">
          <Icon name="exam" size={23} />
        </span>
        <div className="bookletName">
          <strong>
            {exam.institution.shortName} {exam.year}
          </strong>
          <p>{edition || exam.title}</p>
        </div>
      </div>
      <div className="bookletActions">
        <Button to={examPath(exam)} variant="light" className="compact">
          <Icon name="book" size={16} /> Abrir caderno da prova
        </Button>
        {source && (
          <a
            className="button light compact"
            href={source}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="document" size={16} /> {documentLabel(source)}
          </a>
        )}
        <AdminLink section="questions" id={item.id} />
      </div>
    </section>
  );
}
