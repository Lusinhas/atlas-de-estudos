import { type ReactNode, type RefObject, useEffect, useMemo, useState } from "react";
import type { Entry } from "~/features/notebook/database";
import { Filters, useFilterUrl } from "~/features/notebook/filters";
import { fold } from "~/features/notebook/highlight";
import { Confirm } from "~/features/notebook/shared";
import { useLeaving } from "~/ui/interaction";
import { useAnimatedSize } from "~/ui/motion";
import { arrange, belongs, collections, identity, type RecordItem } from "./model";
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
  const filter = useFilterUrl(manual);
  const [ready, setReady] = useState(false);
  const removal = useRemoval(owner);
  const { request, leaving, task } = removal;
  const records = useMemo(
    () => arrange(rows, [request, leaving]),
    [rows, request, leaving],
  );
  const term = fold(filter.query);
  const shown = records.filter(
    (item) => belongs(item, filter.group) && item.search.includes(term),
  );
  const exiting = leaving && identity(leaving);
  const key = shown.map((item) => identity(item)).join(" ");
  const list = useAnimatedSize<HTMLDivElement>(key);
  const visible = useLeaving<RecordItem, HTMLDivElement>(shown, (item) =>
    identity(item),
  );

  useEffect(() => setReady(true), []);

  if (!records.length) {
    return empty;
  }

  return (
    <div className="nb-browser" ref={list}>
      <Filters
        filter={filter}
        options={collections}
        counts={tally(records)}
        shown={shown.length}
      />
      {visible.entries.length > 0 && (
        <div
          className="nb-rows nb-list"
          ref={visible.list}
          data-ready={ready || undefined}
        >
          {visible.entries.map(({ key, item }) => (
            <Row
              key={key}
              item={item}
              term={filter.query}
              leaving={key === exiting}
              left={removal.left}
              remove={() => removal.ask(item)}
            />
          ))}
        </div>
      )}
      {shown.length === 0 && (
        <p className="nb-none arrive" role="status">
          Nenhum registro corresponde à seleção.
        </p>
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

function tally(records: RecordItem[]) {
  const counts: Record<string, number> = {};

  for (const key of Object.keys(collections)) {
    counts[key] = records.filter((item) => belongs(item, key)).length;
  }

  return counts;
}
