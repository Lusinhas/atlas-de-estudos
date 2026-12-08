import { useContext, useId, useMemo } from "react";
import { Box, NumberContext } from "~/features/reading/boxes";
import { Icon } from "~/ui/elements";
import type { Entry } from "./entries";
import { usePosition } from "./position";
import { useCurrent } from "./spy";

export { type Entry, entries } from "./entries";

interface Props {
  links: Entry[];
  strategy?: boolean;
}

interface ItemsProps {
  links: Entry[];
  pick?: () => void;
}

export function Contents({ links, strategy }: Props) {
  const label = `Sumário da ${strategy ? "estratégia" : "aula"}`;

  return links.length > 1 ? <ContentsMenu links={links} label={label} /> : null;
}

export function Outline({ links, strategy }: Props) {
  const title = `Nesta ${strategy ? "estratégia" : "aula"}`;

  if (links.length < 2) {
    return null;
  }

  return (
    <Box tag="nav" title={title} className="st-outline" bare>
      <Items links={links} />
    </Box>
  );
}

function ContentsMenu({ links, label }: { links: Entry[]; label: string }) {
  const id = useId();
  const { trigger, menu } = usePosition();

  return (
    <>
      <button
        type="button"
        className="button small st-tool st-contents-trigger"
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

function Items({ links, pick }: ItemsProps) {
  const numbers = useContext(NumberContext);
  const ids = useMemo(() => links.map((link) => link.id), [links]);
  const current = useCurrent(ids);

  return (
    <ol className="st-outline-list">
      {links.map(({ id, title, depth }) => (
        <li key={id} data-depth={depth}>
          <a
            href={`#${id}`}
            onClick={pick}
            data-invert=""
            aria-current={current === id ? "location" : undefined}
          >
            <span className="st-outline-number" aria-hidden="true">
              {numbers.get(id)}
            </span>
            <span className="st-outline-title">{title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
