import { useId, useMemo } from "react";
import type { Mode } from "~/features/reading/modes";
import type { Reading } from "~/features/reading/publication";
import { Icon } from "~/ui/elements";
import { type Entry, entries } from "./entries";
import { usePosition } from "./position";

export function Contents({ data, mode }: { data: Reading; mode: Mode }) {
  const links = useMemo(() => entries(data, mode), [data, mode]);
  return links.length > 1 ? <ContentsMenu links={links} /> : null;
}

function ContentsMenu({ links }: { links: Entry[] }) {
  const id = useId();
  const { trigger, menu } = usePosition();

  return (
    <>
      <button
        type="button"
        className="button small st-contents-trigger"
        ref={trigger}
        popoverTarget={id}
      >
        <Icon name="exam" size={16} />
        Sumário
      </button>
      <nav
        id={id}
        popover="auto"
        ref={menu}
        className="st-contents"
        aria-label="Sumário da aula"
      >
        <ol>
          {links.map(({ id: anchor, title, level }, i) => (
            <li key={anchor} data-depth={level}>
              <a href={`#${anchor}`} onClick={() => menu.current?.hidePopover()}>
                <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
                <span>{title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
