import { useEffect, useRef, useState } from "react";
import { Box, Frame } from "~/features/notebook/layout";
import { Notice, reasonKey, useTask } from "~/features/notebook/shared";
import { type Attempt, listAttempts, useRecords } from "~/features/sync/local";
import { ButtonLink, Icon, Toast, WaitingRows } from "~/ui/elements";
import { useLeaving } from "~/ui/interaction";
import { Mistake } from "./mistake";
import { Causes } from "./reasons";

export function Errors() {
  const { value, error } = useRecords<Attempt[] | null>(listAttempts, null);
  const [chosen, setCause] = useState("");
  const marked = value?.filter((row) => row.reason) ?? [];
  const of = (row: Attempt) => reasonKey(row.reason ?? "");
  const cause = marked.some((row) => of(row) === chosen) ? chosen : "";
  const shown = marked.filter((row) => !cause || of(row) === cause);
  const heading = useLostFocus(marked.length);
  const task = useTask();
  const rows = useLeaving<Attempt, HTMLDivElement>(shown, (row) => row.questionId);
  const count = marked.length === 1 ? "1 questão" : `${marked.length} questões`;

  return (
    <Frame path="/caderno/erros">
      <Box
        id="nb-mistakes-title"
        title="Questões classificadas"
        heading={heading}
        meta={marked.length > 0 && <p>{count}</p>}
        className="nb-mistakes"
      >
        <Notice text={error} />
        {value === null && !error && (
          <WaitingRows label="Abrindo o caderno de erros…" />
        )}
        {marked.length > 0 && <Causes items={marked} cause={cause} choose={setCause} />}
        {rows.entries.length > 0 && (
          <div className="nb-rows" ref={rows.list}>
            {rows.entries.map(({ key, item }) => (
              <Mistake key={key} attempt={item} page={task} />
            ))}
          </div>
        )}
        {value !== null && !marked.length && <Clean />}
      </Box>
      <Toast {...task.notice} />
    </Frame>
  );
}

function useLostFocus(length: number) {
  const heading = useRef<HTMLHeadingElement>(null);
  const count = useRef(length);

  useEffect(() => {
    const lost = length < count.current && document.activeElement === document.body;
    count.current = length;

    if (lost) {
      heading.current?.focus({ preventScroll: true });
    }
  }, [length]);

  return heading;
}

function Clean() {
  return (
    <div className="empty">
      <span className="empty-tile" aria-hidden="true">
        <Icon name="flag" size={20} />
      </span>
      <h3>Nenhuma questão classificada</h3>
      <p>Após errar uma questão, registre o motivo da resposta para retomá-la aqui.</p>
      <div className="empty-actions">
        <ButtonLink primary href="/questoes">
          <Icon name="question" size={16} />
          Praticar questões
        </ButtonLink>
      </div>
    </div>
  );
}
