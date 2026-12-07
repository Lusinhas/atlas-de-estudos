import { useEffect, useRef, useState } from "react";
import { keyed } from "~/ui/common/keys";
import { AtlasIcon } from "~/ui/elements";
import { SectionTitle } from "~/ui/practice";

export function Hints({ items }: { items: string[] }) {
  const [shown, reveal] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (shown === items.length) {
      list.current?.querySelector<HTMLElement>("li:last-child")?.focus();
    }
  }, [items.length, shown]);

  return (
    <section className="pr-panel pr-hints" aria-label="Pistas da questão">
      <SectionTitle detail={`${shown} de ${items.length}`}>Pistas</SectionTitle>
      <div aria-live="polite" aria-relevant="additions">
        {shown > 0 && (
          <ol ref={list}>
            {keyed(items.slice(0, shown)).map(({ key, value: hint }, i) => (
              <li tabIndex={-1} key={key}>
                <span className="pr-row-mark" aria-hidden="true">
                  {i + 1}
                </span>
                <span>{hint}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      {shown < items.length && (
        <footer className="pr-foot">
          <button
            type="button"
            className="button small"
            onClick={() => reveal((n) => Math.min(n + 1, items.length))}
          >
            <AtlasIcon name="plus" size={16} />
            {shown ? "Revelar próxima pista" : "Revelar primeira pista"}
          </button>
        </footer>
      )}
    </section>
  );
}
