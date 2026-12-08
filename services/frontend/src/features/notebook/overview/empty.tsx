import { Icon } from "~/ui/elements";

const starts = [
  ["/aulas", "lesson", "Anotar uma aula", "Salve notas no trecho que você lê."],
  ["/questoes", "question", "Responder questões", "Respostas e erros ficam aqui."],
  ["/redacoes", "essay", "Escrever uma redação", "Rascunhos guardados para depois."],
] as const;

export function EmptyBook({ pending = false }: { pending?: boolean }) {
  return (
    <section
      className="nb-start"
      aria-labelledby={pending ? undefined : "nb-empty-title"}
      aria-busy={pending || undefined}
      data-pending={pending || undefined}
    >
      {pending ? (
        <p className="nb-start-title" role="status">
          <span className="visually-hidden">Abrindo seus registros…</span>
          <span className="skeleton" aria-hidden="true" />
        </p>
      ) : (
        <h3 id="nb-empty-title" className="nb-start-title">
          Comece seu caderno
        </h3>
      )}
      <ul>
        {starts.map(([href, icon, title, text]) => (
          <li key={href}>
            {pending ? (
              <Ghost />
            ) : (
              <div className="arrive">
                <Start item={[href, icon, title, text]} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Start({ item: [href, icon, title, text] }: { item: readonly string[] }) {
  return (
    <a className="row-link" href={href} data-invert="">
      <Icon name={icon} size={20} />
      <span>
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
      <Icon name="arrow" size={16} />
    </a>
  );
}

function Ghost() {
  return (
    <span className="row-link nb-ghost" aria-hidden="true">
      <span className="skeleton" />
      <span>
        <span className="skeleton" />
        <span className="skeleton" />
      </span>
    </span>
  );
}
