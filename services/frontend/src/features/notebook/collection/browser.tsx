import { type ReactNode, type RefObject, useMemo, useState } from "react";
import type { Entry } from "~/features/notebook/database";
import { update } from "~/features/notebook/local";
import { useTask } from "~/features/notebook/shared";
import { Confirm } from "~/features/notebook/shared/confirm";
import { Card } from "./card";
import { Filters } from "./filters";
import { belongs, describe, fold, type RecordItem } from "./model";

type Props = {
  rows: Entry[];
  owner: string;
  manual: boolean;
  compose: ReactNode;
  empty: ReactNode;
  heading: RefObject<HTMLHeadingElement | null>;
};

export function Collection({ rows, owner, manual, compose, empty, heading }: Props) {
  const [group, setGroup] = useState(manual ? "review" : "all");
  const [query, setQuery] = useState("");
  const [request, setRequest] = useState<RecordItem>();
  const task = useTask();
  const records = useMemo(() => {
    const visible = rows.map(describe);

    if (request && !rows.some((entry) => sameRecord(entry, request.entry))) {
      visible.push(request);
    }

    return visible.sort((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
  }, [rows, request]);
  const term = fold(query);
  const filtered = records.filter(
    (item) => belongs(item, group) && item.search.includes(term),
  );
  const count = filtered.length;

  async function remove({ entry: { collection, recordId } }: RecordItem) {
    let removed = false;
    await task.run(async () => {
      await update(collection, recordId, () => null, owner);
      removed = true;
    });

    return removed;
  }

  if (!records.length) {
    return empty;
  }

  return (
    <div className="nb-records">
      <Filters group={group} query={query} setGroup={setGroup} setQuery={setQuery} />
      {group === "compose" ? (
        compose
      ) : (
        <>
          <p role="status">
            {count
              ? `${count} ${count === 1 ? "registro" : "registros"}`
              : "Nenhum registro corresponde à seleção."}
          </p>
          {filtered.map((item) => (
            <Card
              key={JSON.stringify([
                item.group,
                item.entry.recordId,
                item.entry.collection,
              ])}
              item={item}
              remove={() => {
                task.notice.dismiss();
                setRequest(item);
              }}
            />
          ))}
        </>
      )}
      {request && (
        <Confirm
          title="Remover registro do caderno?"
          description={`“${request.title}” será removido de Meu caderno.`}
          action="Remover registro"
          dismiss={() => setRequest(undefined)}
          confirm={() => remove(request)}
          fallbackFocus={heading}
          busy={task.busy}
          error={task.notice.message}
        />
      )}
    </div>
  );
}

function sameRecord(a: Entry, b: Entry) {
  return a.collection === b.collection && a.recordId === b.recordId;
}
