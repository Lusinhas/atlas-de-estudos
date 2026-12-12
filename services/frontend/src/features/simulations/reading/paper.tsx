import type { Item } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";
import { useContentSize } from "~/ui/motion";
import { SheetHead } from "~/ui/practice";
import { ItemReader } from "./item";
import { Label } from "./label";

interface Props {
  item: Item;
  index: number;
  total: number;
  selection: string;
  choose: (value: string) => void;
  navigate: (index: number) => void;
}

export function Paper({ item, index, total, selection, choose, navigate }: Props) {
  const body = useContentSize<HTMLDivElement>();

  return (
    <article className="pr-sheet sim-paper" aria-label="Questão atual">
      <SheetHead
        number={index + 1}
        total={total}
        identity={`${item.board} ${item.year}`}
        facts={[item.subject]}
      />
      <div ref={body}>
        <ItemReader key={item.id} id={item.id} selection={selection} choose={choose} />
      </div>
      <footer className="pr-sheet-foot sim-paging">
        <button
          className="button"
          type="button"
          aria-label="Questão anterior"
          disabled={!index}
          onClick={() => navigate(index - 1)}
        >
          <Icon name="previous" size={16} />
          <Label full="Questão anterior" short="Anterior" />
        </button>
        <button
          className="button quiet sim-clear"
          type="button"
          disabled={!selection}
          onClick={() => choose("")}
        >
          <Icon name="close" size={16} />
          Limpar resposta
        </button>
        <button
          className="button"
          type="button"
          aria-label="Próxima questão"
          disabled={index === total - 1}
          onClick={() => navigate(index + 1)}
        >
          <Label full="Próxima questão" short="Próxima" />
          <Icon name="next" size={16} />
        </button>
      </footer>
    </article>
  );
}
