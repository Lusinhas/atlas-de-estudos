import { type RefObject, useRef, useState } from "react";
import { Collection } from "~/features/notebook/collection";
import { Box, Layout } from "~/features/notebook/layout";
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

  const write = <Write control={toggle} open={composing} change={setComposing} />;

  return (
    <Layout path="/caderno">
      <Box
        id="nb-records-title"
        title="Seus registros"
        heading={heading}
        meta={write}
        className="nb-records"
      >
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
      </Box>
      <Toast {...task.notice} />
    </Layout>
  );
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
      className="button small"
      aria-expanded={open}
      aria-controls="nb-compose"
      onClick={() => change(!open)}
    >
      <Icon name={open ? "close" : "plus"} size={16} />
      Nova anotação
    </button>
  );
}
