import { type ReactNode, type RefObject, useMemo, useRef, useState } from "react";
import type { Entry } from "~/features/notebook/database";
import { update } from "~/features/notebook/local";
import { Confirm, useTask } from "~/features/notebook/shared";
import { Card } from "./card";
import { Count, Filters } from "./filters";
import { arrange, belongs, fold, identity, type RecordItem } from "./model";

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
  const [request, setRequest] = useState<RecordItem>();
  const [leaving, setLeaving] = useState<RecordItem>();
  const field = useRef<HTMLSelectElement>(null);
  const task = useTask();
  const records = useMemo(
    () => arrange(rows, [request, leaving]),
    [rows, request, leaving],
  );
  const term = fold(query);
  const shown = records.filter(
    (item) => belongs(item, group) && item.search.includes(term),
  );
  const exiting = leaving && identity(leaving);

  async function remove({ entry: { collection, recordId } }: RecordItem) {
    let removed = false;
    await task.run(async () => {
      await update(collection, recordId, () => null, owner);
      removed = true;
    });

    return removed;
  }

  function settle(confirmed: boolean) {
    setLeaving(confirmed ? request : undefined);
    setRequest(undefined);
  }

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
        group={group}
        query={query}
        setGroup={setGroup}
        setQuery={setQuery}
        field={field}
      />
      <Count count={shown.length} filtered={!!query || group !== "all"} clear={clear} />
      {shown.length > 0 && (
        <div className="list nb-list">
          {shown.map((item) => (
            <Card
              key={identity(item)}
              item={item}
              leaving={identity(item) === exiting}
              left={() => setLeaving(undefined)}
              remove={() => {
                task.notice.dismiss();
                setRequest(item);
              }}
            />
          ))}
        </div>
      )}
      {request && (
        <Confirm
          key={identity(request)}
          title="Remover registro do caderno?"
          description={`“${request.title}” será removido de Meu caderno.`}
          action="Remover registro"
          dismiss={settle}
          confirm={() => remove(request)}
          fallbackFocus={heading}
          busy={task.busy}
          error={task.notice.message}
        />
      )}
    </div>
  );
}
