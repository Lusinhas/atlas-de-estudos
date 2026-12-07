import { RichText } from "~/ui/content";

interface StatementProps {
  statement: unknown;
  number: unknown;
}

export function Statement({ statement, number }: StatementProps) {
  return (
    <aside className="hint-rail">
      <section className="board" aria-labelledby="hint-statement">
        <h2 className="board-title" id="hint-statement">
          Enunciado
          {number != null && <span className="tag">Questão {String(number)}</span>}
        </h2>
        <div className="board-row hint-reference">
          <RichText value={statement} />
        </div>
      </section>
    </aside>
  );
}
