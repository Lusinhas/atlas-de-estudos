import { ButtonLink, Icon } from "~/ui/elements";
import type { RecordItem } from "./model";

export function Card({ item, remove }: { item: RecordItem; remove: () => void }) {
  return (
    <article className="nb-record">
      <div>
        <small>{item.label}</small>
        <h3>{item.title}</h3>
        {item.body && <p className="nb-multiline">{item.body}</p>}
      </div>
      <div className="actions">
        {item.url && (
          <ButtonLink primary href={item.url}>
            Abrir conteúdo <Icon name="arrow" size={16} />
          </ButtonLink>
        )}
        <button type="button" className="button nb-remove" onClick={remove}>
          Remover registro
        </button>
      </div>
    </article>
  );
}
