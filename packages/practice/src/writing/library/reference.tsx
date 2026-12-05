import type { Reference } from "../../data";
import { Outside } from "../../ui";

export function ReferenceCard({ item, open }: { item: Reference; open?: boolean }) {
  return (
    <details className="pr-card pr-reference" open={open}>
      <summary>
        <small>{item.author}</small>
        <strong>{item.name}</strong>
      </summary>
      <div className="pr-pad">
        <h3>Ideia central</h3>
        <p>{item.idea}</p>
        <h3>Como usar na redação</h3>
        {item.uses?.map((use) => (
          <article key={use.trecho ?? use.tema}>
            <small>{use.eixo}</small>
            <h4>{use.tema}</h4>
            <p>{use.trecho}</p>
          </article>
        ))}
        {item.limits && (
          <>
            <h3>Limites de uso</h3>
            <p>{item.limits}</p>
          </>
        )}
        <Outside href={item.sourceUrl}>Consultar fonte</Outside>
      </div>
    </details>
  );
}
