import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../../../../ui/styles";
import { array, text } from "../../data";
import { Solution } from "./solution";

export function Hints({
  hints,
  solution,
  assets,
}: {
  hints: unknown;
  solution: unknown;
  assets: unknown;
}) {
  const [revealed, reveal] = useState(0);
  const id = useId();
  const resolution = useRef<HTMLElement>(null);
  const last = useRef<HTMLLIElement>(null);
  const unique = new Set(
    array(hints)
      .map((hint) => text(hint).trim())
      .filter(Boolean),
  );
  const items = [...unique].slice(0, 2);

  useEffect(() => {
    if (revealed && revealed === items.length) {
      (resolution.current ?? last.current)?.focus();
    }
  }, [revealed, items.length]);

  return (
    <>
      {items.length ? (
        <section className="study-reader" aria-label="Pistas graduais">
          <ol id={id} aria-live="polite" aria-relevant="additions">
            {items.slice(0, revealed).map((hint, index) => (
              <li
                key={hint}
                ref={index === items.length - 1 ? last : undefined}
                tabIndex={-1}
              >
                {hint}
              </li>
            ))}
          </ol>
          {revealed < items.length ? (
            <Button
              variant="secondary"
              aria-controls={id}
              onClick={() => reveal((count) => Math.min(count + 1, items.length))}
            >
              {revealed ? "Revelar próxima pista" : "Revelar primeira pista"}
            </Button>
          ) : null}
        </section>
      ) : null}
      {solution && revealed >= items.length ? (
        <details className="study-reader">
          <summary ref={resolution}>Ver resolução</summary>
          <Solution value={solution} assets={assets} />
        </details>
      ) : null}
    </>
  );
}
