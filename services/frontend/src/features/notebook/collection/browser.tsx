import {
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Entry } from "~/features/notebook/database";
import { Count, Filters } from "~/features/notebook/filters";
import { fold } from "~/features/notebook/highlight";
import { Confirm } from "~/features/notebook/shared";
import { arrange, belongs, collections, identity } from "./model";
import { useRemoval } from "./removal";
import { Row } from "./row";

type Props = {
  rows: Entry[];
  owner: string;
  manual: boolean;
  empty: ReactNode;
  heading: RefObject<HTMLHeadingElement | null>;
};

export function Collection({ rows, owner, manual, empty, heading }: Props) {
  const [group, setGroup] = useState(manual ? "review" : "all");
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const removal = useRemoval(owner);
  const { request, leaving, task } = removal;
  const records = useMemo(
    () => arrange(rows, [request, leaving]),
    [rows, request, leaving],
  );
  const term = fold(query);
  const shown = records.filter(
    (item) => belongs(item, group) && item.search.includes(term),
  );
  const exiting = leaving && identity(leaving);

  useEffect(() => setReady(true), []);

  function clear() {
    setGroup("all");
    setQuery("");
    field.current?.focus();
  }

  if (!records.length) {
    return empty;
  }

  return (
    <div className="nb-browser">
      <Filters
        options={collections}
        group={group}
        query={query}
        shown={shown.length}
        setGroup={setGroup}
        setQuery={setQuery}
        field={field}
      />
      <Count count={shown.length} filtered={!!query || group !== "all"} clear={clear} />
      {shown.length > 0 && (
        <div className="nb-rows nb-list" data-ready={ready || undefined}>
          {shown.map((item) => (
            <Row
              key={identity(item)}
              item={item}
              term={query}
              leaving={identity(item) === exiting}
              left={removal.left}
              remove={() => removal.ask(item)}
            />
          ))}
        </div>
      )}
      {request && (
        <Confirm
          key={identity(request)}
          title="Remover registro do caderno?"
          description={`“${request.title}” sairá de Meu caderno em todos os aparelhos da sua conta.`}
          action="Remover registro"
          dismiss={removal.settle}
          confirm={() => removal.remove(request)}
          fallbackFocus={heading}
          busy={task.busy}
          error={task.notice.message}
        />
      )}
    </div>
  );
}
