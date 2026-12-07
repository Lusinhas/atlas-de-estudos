import { Icon } from "~/ui/elements";
import type { FilterProps } from "./bar";

export function Sheet({ options, group, shown, setGroup }: FilterProps) {
  return (
    <div id="nb-filtros" popover="auto" className="nb-sheet">
      <header className="nb-sheet-top">
        <h2>Filtros</h2>
        <button
          type="button"
          className="button quiet square"
          popoverTarget="nb-filtros"
          popoverTargetAction="hide"
          aria-label="Fechar filtros"
        >
          <Icon name="close" size={16} />
        </button>
      </header>
      <fieldset className="nb-sheet-choices">
        <legend className="label">Coleção</legend>
        {Object.entries(options).map(([key, label]) => (
          <label key={key}>
            <input
              type="radio"
              name="nb-colecao"
              value={key}
              checked={group === key}
              onChange={() => setGroup(key)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        className="button primary wide"
        popoverTarget="nb-filtros"
        popoverTargetAction="hide"
      >
        {shown === 1 ? "Mostrar 1 registro" : `Mostrar ${shown} registros`}
      </button>
    </div>
  );
}
