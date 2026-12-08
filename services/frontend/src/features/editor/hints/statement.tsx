import { RichText } from "~/ui/content";

export function Statement({ statement }: { statement: unknown }) {
  return (
    <section
      className="editor-side-block hint-statement"
      aria-labelledby="hint-statement"
    >
      <h2 id="hint-statement">Enunciado</h2>
      <div className="hint-reference">
        <RichText value={statement} />
      </div>
    </section>
  );
}
