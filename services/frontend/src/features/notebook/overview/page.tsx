import { useRef, useState } from "react";
import { Collection } from "~/features/notebook/collection";
import { snapshot } from "~/features/notebook/local";
import { Fold, Notice, Pending, useLoad, useTask } from "~/features/notebook/shared";
import { Icon, Toast } from "~/ui/elements";
import { Compose } from "./compose";
import { EmptyBook } from "./empty";

export function Book({ manual }: { manual: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [composing, setComposing] = useState(false);
  const task = useTask();
  const { value, error } = useLoad(snapshot, { owner: "", rows: [] });
  const records = value.rows.filter(
    (entry) => !entry.deletedAt && entry.collection !== "setting",
  );
  const loading = !value.owner && !error;

  function finish() {
    setComposing(false);
    toggle.current?.focus();
  }

  return (
    <section className="nb-records" aria-labelledby="nb-records-title">
      <div className="section-head">
        <h2 id="nb-records-title" ref={heading} tabIndex={-1}>
          Seus registros
        </h2>
        <button
          ref={toggle}
          type="button"
          className="button small"
          aria-expanded={composing}
          aria-controls="nb-compose"
          onClick={() => setComposing(!composing)}
        >
          <Icon name={composing ? "close" : "plus"} size={16} />
          Nova anotação
        </button>
      </div>
      <Fold open={composing} id="nb-compose">
        <Compose task={task} close={finish} />
      </Fold>
      <Notice text={error} />
      {loading ? (
        <Pending label="Abrindo seus registros…" />
      ) : (
        <Collection
          key={value.owner}
          empty={<EmptyBook />}
          heading={heading}
          rows={records}
          owner={value.owner}
          manual={manual}
        />
      )}
      <Toast {...task.notice} />
    </section>
  );
}
