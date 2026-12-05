import { useRef } from "react";
import { Link } from "react-router";

import { usePanelMotion } from "@/ui/motion";
import { Icon } from "@/ui/symbols";
import { type Matches, searchPath } from "../catalog";
import { Option } from "./option";
import { searchStatus } from "./status";

interface PopupProps {
  id: string;
  open: boolean;
  matches: Matches;
  selected: number;
  term: string;
  dismiss: () => void;
}

export default function Popup(props: PopupProps) {
  const { id, open, matches, term, selected, dismiss } = props;

  const panel = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const pending = matches.status === "pending";
  usePanelMotion(panel, surface, open);

  return (
    <div ref={panel} className="suggestionPanel" data-open={open} inert={!open}>
      <div className="suggestionSurface" ref={surface}>
        <p className="suggestionStatus" role="status" aria-live="polite">
          {searchStatus(matches)}
        </p>
        <div
          id={id}
          role="listbox"
          aria-label="Sugestões de busca"
          aria-busy={pending}
          className="suggestionList"
        >
          {(matches.previous ?? matches.items).map((item, index) => (
            <Option
              key={item.href}
              id={`${id}-${index}`}
              item={item}
              pending={pending}
              selected={selected === index && !pending}
              dismiss={dismiss}
            />
          ))}
        </div>
        {term.length >= 2 && (
          <Link className="suggestionAll" to={searchPath(term)} onClick={dismiss}>
            <Icon name="search" size={16} />
            Ver todos os resultados
            <Icon name="arrow" size={16} />
          </Link>
        )}
      </div>
    </div>
  );
}
