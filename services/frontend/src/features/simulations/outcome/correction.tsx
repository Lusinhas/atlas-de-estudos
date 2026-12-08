import { type CSSProperties, useState } from "react";
import { Reason } from "~/features/questions";
import { clock, type Score } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";
import { useAnimatedSize } from "~/ui/motion";
import { EmptyState } from "~/ui/page";
import { PenMark, padded } from "~/ui/question";
import { outcomeName } from "./labels";

type Item = Score["items"][number];

interface ListProps {
  items: Item[];
  elapsed: Record<string, number>;
}

export function Corrections({ items, elapsed }: ListProps) {
  const [wrong, filter] = useState(false);
  const missed = items.filter((item) => item.status === "incorrect");
  const shown = wrong ? missed : items;
  const list = useAnimatedSize<HTMLOListElement>(wrong);

  return (
    <div className="pr-panel sim-corrections">
      <header className="sheet-head">
        <h2>Correção por questão</h2>
        <Filter wrong={wrong} filter={filter} counts={[items, missed]} />
      </header>
      {!shown.length && (
        <EmptyState status icon="check" title="Nenhuma questão errada">
          Nenhuma das respostas marcadas neste simulado está errada.
        </EmptyState>
      )}
      <ol className="sim-correction" ref={list}>
        {shown.map((item) => (
          <Correction
            key={item.id}
            item={item}
            index={items.indexOf(item)}
            time={elapsed[item.id]}
          />
        ))}
      </ol>
    </div>
  );
}

function Filter({
  wrong,
  filter,
  counts: [all, missed],
}: {
  wrong: boolean;
  filter: (value: boolean) => void;
  counts: [Item[], Item[]];
}) {
  return (
    <fieldset className="segmented sim-filter">
      <legend className="visually-hidden">Mostrar questões</legend>
      <button type="button" aria-pressed={!wrong} onClick={() => filter(false)}>
        Todas <span className="count">{all.length}</span>
      </button>
      <button type="button" aria-pressed={wrong} onClick={() => filter(true)}>
        Só as erradas <span className="count">{missed.length}</span>
      </button>
    </fieldset>
  );
}

function Correction({
  item,
  index,
  time = 0,
}: {
  item: Item;
  index: number;
  time?: number;
}) {
  return (
    <li data-outcome={item.status} style={{ "--i": index } as CSSProperties}>
      <div className="sim-outcome">
        <span className="pr-row-mark" aria-hidden="true">
          {padded(index + 1)}
        </span>
        <h3>
          <a href={`/questoes/${item.id}#resolucao`}>Questão {index + 1}</a>
        </h3>
        <Answers item={item} time={time} />
        <strong className="tag">{outcomeName(item.status)}</strong>
      </div>
      {item.status === "incorrect" && (
        <div className="pr-member">
          <Reason id={item.id} />
        </div>
      )}
    </li>
  );
}

function Answers({ item, time }: { item: Item; time: number }) {
  const wrong = item.status === "incorrect";

  return (
    <dl>
      <div data-key="choice">
        <dt>Sua resposta</dt>
        <dd>
          <span className="question-bubble">
            {item.choice || <span aria-hidden="true">—</span>}
            {wrong && <PenMark kind="wrong" />}
          </span>
          {!item.choice && <span className="visually-hidden">Em branco</span>}
        </dd>
      </div>
      {item.answer && (
        <div data-key="answer">
          <dt>Gabarito</dt>
          <dd>
            <span className="question-bubble">{item.answer}</span>
            {item.status === "correct" && <PenMark kind="right" />}
          </dd>
        </div>
      )}
      <div data-key="time">
        <dt>
          <Icon name="clock" size={16} />
          <span className="visually-hidden">Tempo por questão</span>
        </dt>
        <dd>{clock(time)}</dd>
      </div>
    </dl>
  );
}
