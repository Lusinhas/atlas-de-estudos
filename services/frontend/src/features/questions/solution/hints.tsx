import { useEffect, useRef, useState } from "react";
import { BoxHead } from "~/features/practice/layout";
import { keyed } from "~/ui/common/keys";
import { Icon } from "~/ui/elements";
import { useExit } from "~/ui/motion";

export function Hints({ items }: { items: string[] }) {
  const [shown, reveal] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const foot = useExit<HTMLElement>(shown < items.length);

  useEffect(() => {
    if (shown === items.length) {
      list.current?.querySelector<HTMLElement>("li:last-child")?.focus();
    }
  }, [items.length, shown]);

  return (
    <section className="pr-panel pr-hints" aria-label="Pistas da questão">
      <BoxHead
        title={
          <>
            <Icon name="note" size={20} />
            Pistas
          </>
        }
        meta={[
          <span key="hints" className="pr-hint-count">
            <span className="progress" aria-hidden="true">
              <span style={{ width: `${(shown / items.length) * 100}%` }} />
            </span>
            {`${shown} de ${items.length}`}
          </span>,
        ]}
      />
      <div aria-live="polite" aria-relevant="additions">
        {shown > 0 && (
          <ol ref={list}>
            {keyed(items.slice(0, shown)).map(({ key, value }, index) => (
              <li tabIndex={-1} key={key}>
                <div>
                  <span className="pr-hint-mark" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span>{value}</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      {foot.mounted && (
        <footer
          ref={foot.ref}
          className="pr-foot"
          inert={foot.closing}
          data-closing={foot.closing || undefined}
        >
          <button
            type="button"
            className="button"
            onClick={() => reveal((count) => Math.min(count + 1, items.length))}
          >
            <Icon name="plus" size={16} />
            {shown ? "Revelar próxima pista" : "Revelar primeira pista"}
          </button>
        </footer>
      )}
    </section>
  );
}
