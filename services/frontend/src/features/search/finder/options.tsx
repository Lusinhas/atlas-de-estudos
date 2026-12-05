import type { Result } from "~/features/search/query/model";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

interface Options {
  open: boolean;
  items: Result[];
  active: number;
  setActive: (i: number) => void;
  label: string;
  term: string;
}

export function Options({ open, items, active, setActive, label, term }: Options) {
  return (
    <div className="search-menu" inert={!open}>
      <p role="status">{label}</p>
      <div role="listbox" id="search-list" aria-label="Sugestões de busca">
        {items.map((item, i) => (
          <a
            role="option"
            tabIndex={-1}
            key={item.href}
            href={item.href}
            aria-selected={i === active}
            id={`search-result-${i}`}
            onMouseEnter={() => setActive(i)}
          >
            <span className={`cue ${item.icon}`}>
              <Icon name={item.icon} size={17} />
            </span>
            <span className="match">
              <strong>
                {item.icon === "question" ? (
                  <Prose compact="label" text={item.title} />
                ) : (
                  item.title
                )}
              </strong>
              <small>{item.meta}</small>
            </span>
            <Icon name="arrow" size={15} />
          </a>
        ))}
      </div>
      {term.trim().length >= 2 && (
        <a className="all-results" href={`/busca?busca=${encodeURIComponent(term)}`}>
          <Icon name="search" size={16} />
          Ver todos os resultados
          <Icon name="arrow" size={16} />
        </a>
      )}
    </div>
  );
}
