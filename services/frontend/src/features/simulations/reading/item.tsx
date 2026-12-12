import { useEffect, useState } from "react";
import { Alternatives } from "~/features/questions";
import { Context } from "~/features/questions/document";
import { type Detail, detail } from "~/features/simulations/session";
import { Reading } from "~/ui/practice";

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
      {question ? (
        <div className="sim-question-content arrive">
          {question.context && (
            <div className="pr-sheet-context">
              <Context blocks={question.context} />
            </div>
          )}
          <div className="pr-sheet-body">
            <Reading blocks={question.statement} />
          </div>
          <Alternatives
            choices={question.choices}
            selected={selection}
            onChange={choose}
          />
        </div>
      ) : (
        !error && <Loading />
      )}
      <p className={error ? "notice danger" : "sim-status"} role="status">
        {error}
      </p>
    </>
  );
}

function Loading() {
  return (
    <div className="sim-loading" aria-hidden="true">
      <span className="skeleton" />
      <span className="skeleton" />
      <span className="skeleton" />
    </div>
  );
}
