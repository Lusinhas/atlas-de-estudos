import type { Result } from "~/features/search/data/model";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { useAnimatedSize } from "~/ui/motion";

interface Options {
  open: boolean;
  items: Result[];
  active: number;
  setActive: (i: number) => void;
  label: string;
  busy: boolean;
  term: string;
}

export function Options(props: Options) {
  const { open, items, active, setActive, label, busy, term } = props;
  const shown = items.map(({ href }) => href).join(" ");
  const everything = term.trim().length >= 2;
  const menu = useAnimatedSize<HTMLDivElement>(
    open ? `${shown}|${label}|${everything}` : undefined,
  );

  return (
    <div className="search-menu" inert={!open} aria-busy={busy || undefined} ref={menu}>
      <p role="status">{label}</p>
      <div role="listbox" id="search-list" aria-label="Sugestões de busca">
        {items.map((item, i) => (
          <a
            role="option"
            tabIndex={-1}
            key={item.href}
            href={item.href}
            aria-selected={!busy && i === active}
            aria-disabled={busy || undefined}
            id={`search-result-${i}`}
            data-invert=""
            onMouseEnter={() => setActive(busy ? -1 : i)}
            onClick={(event) => busy && event.preventDefault()}
          >
            <span className="cue">
              <Icon name={item.icon} size={16} />
            </span>
            <span className="match">
              <strong>
                {item.icon === "question" ? (
                  <Prose compact="label" text={item.title} />
                ) : (
                  item.title
                )}
              </strong>
              <small className="meta">
                {item.kind && <span>{item.kind}</span>}
                {item.context.map((fact) => (
                  <span key={fact}>{fact}</span>
                ))}
              </small>
            </span>
            <Icon name="arrow" size={16} />
          </a>
        ))}
      </div>
      {everything && (
        <a className="all-results" href={`/busca?busca=${encodeURIComponent(term)}`}>
          <Icon name="search" size={16} />
          Ver todos os resultados
          <Icon name="arrow" size={16} />
        </a>
      )}
    </div>
  );
}
