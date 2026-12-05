import { Link } from "react-router";

import { Icon } from "@/ui/symbols";
import type { Suggestion } from "../catalog";
import { ResultTitle } from "./title";

interface OptionProps {
  item: Suggestion;
  id: string;
  selected: boolean;
  pending: boolean;
  dismiss: () => void;
}

export function Option({ item, id, selected, pending, dismiss }: OptionProps) {
  const content = <Result item={item} />;

  if (pending) {
    return (
      <div
        role="option"
        tabIndex={-1}
        aria-disabled="true"
        aria-selected="false"
        className="suggestionOption"
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      id={id}
      role="option"
      aria-selected={selected}
      to={item.href}
      tabIndex={-1}
      className="suggestionOption"
      onMouseDown={(event) => {
        if (event.button === 0) {
          event.preventDefault();
        }
      }}
      onClick={dismiss}
    >
      {content}
    </Link>
  );
}

function Result({ item }: { item: Suggestion }) {
  return (
    <>
      <span className="suggestionMark" data-icon={item.icon}>
        <Icon name={item.icon} size={19} />
      </span>
      <span className="suggestionCopy">
        <strong>
          <ResultTitle item={item} />
        </strong>
        <small>
          <span>{item.category}</span>
          {item.detail && <> · {item.detail}</>}
        </small>
      </span>
      <Icon name="arrow" size={15} />
    </>
  );
}
