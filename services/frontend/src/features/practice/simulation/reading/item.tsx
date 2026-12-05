import { useEffect, useState } from "react";
import { Alternatives } from "~/features/practice/question";
import { type Detail, detail } from "~/features/practice/simulation/session";
import { Reading } from "~/features/practice/ui/layout/blocks";

export function ItemReader({
  id,
  selection,
  choose,
}: {
  id: string;
  selection: string;
  choose: (value: string) => void;
}) {
  const [question, display] = useState<Detail | null>(null);
  const [error, warn] = useState("");

  useEffect(() => {
    let active = true;
    display(null);
    warn("");
    detail(id)
      .then((q) => {
        if (active) {
          display(q);
        }
      })
      .catch(() => {
        if (active) {
          warn("Questão indisponível.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <>
      {question && (
        <>
          <Reading blocks={question.context} />
          <Reading blocks={question.statement} />
          <Alternatives
            choices={question.choices}
            selected={selection}
            onChange={choose}
          />
        </>
      )}
      <p role="status">{error}</p>
    </>
  );
}
