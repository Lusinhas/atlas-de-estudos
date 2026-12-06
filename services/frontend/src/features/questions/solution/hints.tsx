import { Lightbulb, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { keyed } from "~/ui/common/keys";

export function Hints({ items }: { items: string[] }) {
  const [shown, reveal] = useState(0);

  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (shown === items.length) {
      list.current?.querySelector<HTMLElement>("li:last-child")?.focus();
    }
  }, [items.length, shown]);

  return (
    <section className="pr-card pr-hints" aria-label="Pistas da questão">
      <header>
        <h2 className="pr-tool-title">
          <i>
            <Lightbulb size={19} aria-hidden="true" />
          </i>
          Pistas
        </h2>
        <span>
          {shown} de {items.length}
        </span>
      </header>
      <div aria-live="polite" aria-relevant="additions">
        {shown > 0 && (
          <ol ref={list}>
            {keyed(items.slice(0, shown)).map(({ key, value: hint }, i) => (
              <li tabIndex={-1} key={key}>
                <b aria-hidden="true">{i + 1}</b>
                <span>{hint}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      {shown < items.length && (
        <button
          type="button"
          className="pr-button"
          onClick={() => reveal((n) => Math.min(n + 1, items.length))}
        >
          <Plus size={16} aria-hidden="true" />
          {shown ? "Revelar próxima pista" : "Revelar primeira pista"}
        </button>
      )}
    </section>
  );
}
