import { useState } from "react";
import { BusyLabel, Button } from "@/ui";
import { FilterResults } from "@/ui/motion";
import type { Model, Versions } from "../text";
import { Compare, Discussed } from "./compare";

interface Props {
  data: Versions;
  model: Model;
  edit(field: "second" | "transfer", value: string): void;
}

export function Rewriting({ data, model, edit }: Props) {
  const [compared, compare] = useState(false);

  return (
    <>
      <Discussed model={model} />
      <label className="field">
        Segunda versão
        <textarea
          rows={5}
          maxLength={5000}
          value={data.second}
          onChange={(e) => {
            edit("second", e.target.value);
            compare(false);
          }}
        />
      </label>
      {data.second && (
        <>
          <Button
            variant="light"
            aria-expanded={compared}
            onClick={() => compare(!compared)}
          >
            <BusyLabel
              busy={compared}
              idle="Comparar versões"
              working="Recolher comparação"
            />
          </Button>
          <FilterResults className="workshopStep" selection={String(compared)}>
            {compared && <Compare original={data.original} second={data.second} />}
          </FilterResults>
          <label className="field">
            Transferir a outro tema · {model.transfer}
            <textarea
              rows={4}
              maxLength={5000}
              value={data.transfer}
              onChange={(e) => edit("transfer", e.target.value)}
            />
          </label>
        </>
      )}
    </>
  );
}
