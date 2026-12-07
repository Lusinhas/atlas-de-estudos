import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";
import type { BarProps } from "./bar";

interface MoreProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function Sheet({ id, fields, more, moreTitle = "Mais filtros" }: BarProps) {
  const sheet = `${id}-filtros`;

  return (
    <fieldset
      id={sheet}
      popover="auto"
      className="pr-filter-sheet"
      aria-labelledby={`${sheet}-titulo`}
    >
      <header className="pr-sheet-top">
        <h2 id={`${sheet}-titulo`}>Filtros</h2>
        <Closer target={sheet} label="Fechar filtros" />
      </header>
      {fields}
      {more && (
        <More id={`${id}-mais`} title={moreTitle}>
          {more}
        </More>
      )}
      <footer className="pr-sheet-end">
        <button type="submit" className="button primary">
          Aplicar filtros
        </button>
      </footer>
    </fieldset>
  );
}

function More({ id, title, children }: MoreProps) {
  return (
    <>
      <fieldset
        id={id}
        popover="auto"
        className="pr-more"
        aria-labelledby={`${id}-titulo`}
      >
        <h3 id={`${id}-titulo`}>{title}</h3>
        <div className="pr-more-fields">{children}</div>
        <footer>
          <Closer target={id} label={`Fechar ${title.toLowerCase()}`} text="Fechar" />
          <button type="submit" className="button primary">
            Aplicar filtros
          </button>
        </footer>
      </fieldset>
      <Opener target={id} label={title} more />
    </>
  );
}

export function Opener({
  target,
  label,
  more,
}: {
  target: string;
  label: string;
  more?: boolean;
}) {
  return (
    <button
      type="button"
      className={more ? "button pr-more-open" : "button pr-filter-open"}
      popoverTarget={target}
    >
      <Icon name="filter" size={16} />
      {label}
      <span className="count" />
    </button>
  );
}

function Closer({
  target,
  label,
  text,
}: {
  target: string;
  label: string;
  text?: string;
}) {
  return (
    <button
      type="button"
      className={text ? "button quiet" : "button quiet square"}
      popoverTarget={target}
      popoverTargetAction="hide"
      aria-label={text ? undefined : label}
    >
      {text ?? <Icon name="close" size={16} />}
    </button>
  );
}
