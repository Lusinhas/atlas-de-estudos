import { Line } from "~/features/practice/layout";
import type { Item } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";
import { ItemReader } from "./item";

interface Props {
  item: Item;
  index: number;
  total: number;
  selection: string;
  choose: (value: string) => void;
}

export function Paper({ item, index, total, selection, choose }: Props) {
  return (
    <article className="sim-paper" aria-label="Questão atual">
      <header className="sim-paper-head">
        <h3>
          Questão {index + 1} de {total}
        </h3>
        <Line items={[item.board, item.year, item.subject]} />
      </header>
      <ItemReader key={item.id} id={item.id} selection={selection} choose={choose} />
      <button
        className="button quiet small sim-clear"
        type="button"
        disabled={!selection}
        onClick={() => choose("")}
      >
        <AtlasIcon name="close" size={16} />
        Limpar resposta
      </button>
    </article>
  );
}
