import { useId, useMemo } from "react";
import type { Mode } from "~/features/reading/modes";
import type { Reading } from "~/features/reading/publication";
import { Icon } from "~/ui/elements";
import { type Entry, entries } from "./entries";
import { usePosition } from "./position";

interface Props {
  data: Reading;
  mode: Mode;
  strategy?: boolean;
}

export function Contents({ data, mode, strategy }: Props) {
  const links = useMemo(() => entries(data, mode), [data, mode]);
  const label = `Sumário da ${strategy ? "estratégia" : "aula"}`;

  return links.length > 1 ? <ContentsMenu links={links} label={label} /> : null;
}

export function Outline({ data, mode, strategy }: Props) {
  const links = useMemo(() => entries(data, mode), [data, mode]);
  const title = `Nesta ${strategy ? "estratégia" : "aula"}`;

  if (links.length < 2) {
    return null;
  }

  return (
    <nav className="st-panel st-outline" aria-label={title}>
      <header className="st-bar">
        <h2>{title}</h2>
      </header>
      <Items links={links} />
    </nav>
  );
}

function ContentsMenu({ links, label }: { links: Entry[]; label: string }) {
  const id = useId();
  const { trigger, menu } = usePosition();

  return (
    <>
      <button
        type="button"
        className="button quiet small st-contents-trigger"
        ref={trigger}
        popoverTarget={id}
      >
        <Icon name="list" size={16} />
        Sumário
      </button>
      <nav id={id} popover="auto" ref={menu} className="st-contents" aria-label={label}>
        <Items links={links} pick={() => menu.current?.hidePopover()} />
      </nav>
    </>
  );
}

function Items({ links, pick }: { links: Entry[]; pick?: () => void }) {
  return (
    <ol>
      {links.map(({ id: anchor, title, level }, i) => (
        <li key={anchor} data-depth={level}>
          <a href={`#${anchor}`} onClick={pick} data-invert="">
            <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
            <span>{title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
