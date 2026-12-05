import type { Entry } from "~/features/notebook/local/database";
import { href } from "~/features/notebook/screens/shared";
import { ButtonLink, Icon } from "~/ui/elements";

const labels: Record<string, string> = {
  note: "Anotação",
  answer: "Resposta",
  draft: "Rascunho",
  essay: "Rascunho",
  progress: "Aula concluída",
  setting: "Preferência",
};

export function Records({ rows }: { rows: Entry[] }) {
  if (!rows.length) {
    return (
      <div className="nb-empty">
        <div className="nb-illustration">
          <img src="/art/sections/notebook-empty.png" alt="" />
        </div>
        <div>
          <h3>Comece seu caderno</h3>
          <p>
            Abra uma aula e salve sua primeira anotação. Suas respostas e rascunhos de
            redação também ficam reunidos aqui.
          </p>
          <div className="actions">
            <ButtonLink primary href="/aulas">
              <Icon name="lesson" size={18} />
              Explorar aulas
            </ButtonLink>
            <ButtonLink href="/questoes">Praticar questões</ButtonLink>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="nb-records">
      {rows.map((row) => {
        const v = row.value;
        const title = String(
          v.anchorLabel ??
            v.title ??
            v.questionTitle ??
            v.essayTitle ??
            labels[row.collection] ??
            row.collection,
        );
        const body = v.body ?? v.text ?? v.writing ?? v.choice;
        const url = href(v.href);
        return (
          <article className="panel" key={`${row.collection}:${row.recordId}`}>
            <small>{labels[row.collection] ?? "Registro"}</small>
            <h3>{url ? <a href={url}>{title}</a> : title}</h3>
            {typeof body === "string" && <p className="nb-multiline">{body}</p>}
            <time dateTime={row.updatedAt}>
              {new Date(row.updatedAt).toLocaleDateString("pt-BR")}
            </time>
          </article>
        );
      })}
    </div>
  );
}
