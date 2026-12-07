import { useEffect, useRef, useState } from "react";
import { keyed } from "~/ui/common/keys";
import { AtlasIcon } from "~/ui/elements";

export function Hints({ items }: { items: string[] }) {
  const [shown, reveal] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (shown === items.length) {
      list.current?.querySelector<HTMLElement>("li:last-child")?.focus();
    }
  }, [items.length, shown]);

  return (
    <section className="window pr-hints" aria-label="Pistas da questão">
      <header className="window-title">
        <h2>
          <AtlasIcon name="note" size={14} />
          Pistas
        </h2>
        <span>
          {shown} de {items.length}
        </span>
      </header>
      <div className="window-body">
        <div aria-live="polite" aria-relevant="additions">
          {shown > 0 && (
            <ol ref={list}>
              {keyed(items.slice(0, shown)).map(({ key, value: hint }, i) => (
                <li tabIndex={-1} key={key}>
                  <div>
                    <b aria-hidden="true">{i + 1}</b>
                    <span>{hint}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
        {shown < items.length && (
          <button
            type="button"
            className="button small"
            onClick={() => reveal((n) => Math.min(n + 1, items.length))}
          >
            <AtlasIcon name="plus" size={16} />
            {shown ? "Revelar próxima pista" : "Revelar primeira pista"}
          </button>
        )}
      </div>
    </section>
  );
}
