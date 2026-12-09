import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";

const starts = [
  ["/aulas", "lesson", "Explorar aulas"],
  ["/questoes", "question", "Responder questões"],
  ["/redacoes", "essay", "Escrever uma redação"],
] as const;

export function EmptyBook({ pending = false }: { pending?: boolean }) {
  return (
    <section
      className="nb-start"
      aria-labelledby={pending ? undefined : "nb-empty-title"}
      aria-busy={pending || undefined}
      data-pending={pending || undefined}
    >
      <EmptyState
        id="nb-empty-title"
        icon="notebook"
        title="Nenhum registro no caderno"
        actions={<Starts />}
      >
        As anotações, as respostas, as aulas concluídas e os rascunhos aparecem aqui
        enquanto você estuda.
      </EmptyState>
      {pending && <Waiting />}
    </section>
  );
}

function Starts() {
  return starts.map(([href, icon, label]) => (
    <a key={href} className="button small" href={href}>
      <Icon name={icon} size={16} />
      {label}
    </a>
  ));
}

function Waiting() {
  return (
    <div className="nb-start-wait">
      <p className="visually-hidden" role="status">
        Abrindo seus registros…
      </p>
      <span className="skeleton" aria-hidden="true" />
      <span className="skeleton" aria-hidden="true" />
      <span className="skeleton" aria-hidden="true" />
    </div>
  );
}
