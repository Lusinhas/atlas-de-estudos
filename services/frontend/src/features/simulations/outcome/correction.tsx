import { Reason } from "~/features/questions";
import { clock, type Score } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";
import { SectionTitle } from "~/ui/practice";
import { outcomeName } from "./labels";

type Item = Score["items"][number];

interface ListProps {
  items: Item[];
  elapsed: Record<string, number>;
  restart: () => void;
}

interface RowProps {
  item: Item;
  index: number;
  time?: number;
}

export function Corrections({ items, elapsed, restart }: ListProps) {
  const total = items.length;

  return (
    <div className="pr-panel">
      <SectionTitle detail={`${total} ${total === 1 ? "questão" : "questões"}`}>
        Correção por questão
      </SectionTitle>
      <ol className="sim-correction">
        {items.map((item, i) => (
          <Correction key={item.id} item={item} index={i} time={elapsed[item.id]} />
        ))}
      </ol>
      <footer className="pr-foot">
        <button type="button" className="button primary" onClick={restart}>
          <AtlasIcon name="refresh" size={16} />
          Iniciar outro simulado
        </button>
      </footer>
    </div>
  );
}

function Correction({ item, index, time = 0 }: RowProps) {
  return (
    <li data-outcome={item.status}>
      <div className="sim-outcome">
        <span className="pr-row-mark" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3>
          <a href={`/questoes/${item.id}`}>Questão {index + 1}</a>
        </h3>
        <Answers item={item} time={time} />
        <strong className="tag">{outcomeName(item.status)}</strong>
      </div>
      {item.status === "incorrect" && <Reason id={item.id} />}
    </li>
  );
}

function Answers({ item, time }: { item: Item; time: number }) {
  return (
    <dl>
      <div data-key="choice">
        <dt>Sua resposta</dt>
        <dd>{item.choice || "Em branco"}</dd>
      </div>
      {item.answer && (
        <div data-key="answer">
          <dt>Gabarito</dt>
          <dd>{item.answer}</dd>
        </div>
      )}
      <div>
        <dt>
          <AtlasIcon name="clock" size={16} />
          Tempo por questão
        </dt>
        <dd>{clock(time)}</dd>
      </div>
    </dl>
  );
}
