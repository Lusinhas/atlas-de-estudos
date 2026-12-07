import { Icon } from "~/ui/elements";

type Props = { count: number; filtered: boolean; clear: () => void };

export function Count({ count, filtered, clear }: Props) {
  return (
    <div className="nb-count" data-empty={count ? undefined : true}>
      <p role="status">
        {count
          ? `${count} ${count === 1 ? "registro" : "registros"}`
          : "Nenhum registro corresponde à seleção."}
      </p>
      {filtered && (
        <button
          type="button"
          className="button small quiet"
          data-clear="active"
          onClick={clear}
        >
          <Icon name="close" size={16} />
          Limpar filtros
        </button>
      )}
    </div>
  );
}
