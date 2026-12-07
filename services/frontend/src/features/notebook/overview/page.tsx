import { type RefObject, useRef, useState } from "react";
import { Collection } from "~/features/notebook/collection";
import { Box, Frame } from "~/features/notebook/layout";
import { snapshot } from "~/features/notebook/local";
import { Fold, Notice, useLoad, useTask } from "~/features/notebook/shared";
import { Icon, Toast } from "~/ui/elements";
import { Compose } from "./compose";
import { EmptyBook } from "./empty";
import { Offer } from "./offer";

type Snapshot = Awaited<ReturnType<typeof snapshot>>;

export function Book({ manual }: { manual: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [composing, setComposing] = useState(false);
  const task = useTask();
  const { value, error } = useLoad<Snapshot | null>(snapshot, null);
  const records = (value?.rows ?? []).filter(
    (entry) => !entry.deletedAt && entry.collection !== "setting",
  );

  function finish() {
    setComposing(false);
    toggle.current?.focus();
  }

  const write = <Write control={toggle} open={composing} change={setComposing} />;

  return (
    <Frame path="/caderno" actions={write}>
      <Offer />
      <Box
        id="nb-records-title"
        title="Seus registros"
        heading={heading}
        meta={records.length > 0 && <p>{amount(records.length)}</p>}
        className="nb-records"
      >
        <Fold open={composing} id="nb-compose">
          <Compose task={task} close={finish} />
        </Fold>
        <Notice text={error} />
        {value === null && !error ? (
          <EmptyBook pending />
        ) : (
          <Collection
            key={value?.owner}
            empty={<EmptyBook />}
            heading={heading}
            rows={records}
            owner={value?.owner ?? ""}
            manual={manual}
          />
        )}
      </Box>
      <Toast {...task.notice} />
    </Frame>
  );
}

function amount(count: number) {
  return count === 1 ? "1 registro" : `${count} registros`;
}

type WriteProps = {
  control: RefObject<HTMLButtonElement | null>;
  open: boolean;
  change: (open: boolean) => void;
};

function Write({ control, open, change }: WriteProps) {
  return (
    <button
      ref={control}
      type="button"
      className="button primary nb-write"
      aria-expanded={open}
      aria-controls="nb-compose"
      onClick={() => change(!open)}
    >
      <Icon name={open ? "close" : "plus"} size={16} />
      Nova anotação
    </button>
  );
}
