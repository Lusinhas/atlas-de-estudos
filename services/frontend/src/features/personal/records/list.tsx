import { EntryConflict, refresh } from "@atlas/notebook";
import { useState } from "react";
import { useSearchParams } from "react-router";

import { count } from "@/application/data";
import { FilterResults } from "@/ui/motion";
import { type Entry, EntryCard } from "../notebook/entries";
import { select } from "../notebook/selection";
import { Filters } from "./filters";
import { erase } from "./removal";
import { Welcome } from "./welcome";

type RecordsProps = {
  entries: readonly Entry[];
  notify: (message: string) => void;
};

export function Records({ entries, notify }: RecordsProps) {
  const [params] = useSearchParams();
  const [group, setGroup] = useState(
    params.get("fila") === "revisao" ? "review" : "all",
  );
  const [filter, setFilter] = useState("");
  const matches = select(entries, group, filter);
  const empty = !entries.length;

  function reset() {
    setGroup("all");
    setFilter("");
  }

  async function remove(entry: Entry, button: HTMLButtonElement, revision?: string) {
    try {
      await erase(entry, button, revision);
      notify("Registro removido.");
    } catch (error) {
      if (error instanceof EntryConflict) {
        await refresh().catch(() => undefined);
        notify(
          "O registro mudou desde a confirmação. Confira a versão atual antes de removê-lo.",
        );
      } else {
        notify("Não foi possível remover o registro.");
      }
    }
  }

  return (
    <FilterResults
      className="notebookCollection"
      selection={empty ? "empty" : `${group}:${filter}`}
      resizeOnInteraction
    >
      {empty ? (
        <Welcome />
      ) : (
        <>
          <Filters {...{ group, filter, setGroup, setFilter, reset }} />
          <p role="status">
            {matches.length
              ? count(matches.length, "registro", "registros")
              : "Nenhum registro corresponde à seleção."}
          </p>
          <div className="notebookRecords">
            {matches.map((entry) => (
              <EntryCard
                key={`${entry.collection}:${entry.recordId}`}
                entry={entry}
                onRemove={(button, revision) => remove(entry, button, revision)}
              />
            ))}
          </div>
        </>
      )}
    </FilterResults>
  );
}
