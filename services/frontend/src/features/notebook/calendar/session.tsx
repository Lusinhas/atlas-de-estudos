import { Box } from "~/features/notebook/layout";
import type { Entry } from "~/features/sync/database";
import type { Step } from "~/features/sync/local";
import { Icon, Settle, WaitingRows } from "~/ui/elements";
import { day } from "./stage";

type Props = { due: Step[]; plans: Entry[]; loading: boolean };

export function Session({ due, plans, loading }: Props) {
  const count = due.length === 1 ? "1 questão" : `${due.length} questões`;

  return (
    <Box
      id="nb-session-title"
      title="Para hoje"
      className="nb-session"
      meta={due.length > 0 && <p>{count}</p>}
    >
      <Settle state={loading ? undefined : due.length}>
        {loading && <WaitingRows label="Abrindo as revisões de hoje…" rows={1} />}
        {!loading && due.length > 0 && <Due due={due} />}
        {!loading && !due.length && <Calm next={upcoming(plans)} />}
      </Settle>
    </Box>
  );
}

function Due({ due }: { due: Step[] }) {
  return (
    <ol className="nb-rows nb-due">
      {due.map((step, index) => (
        <li className="nb-due-row" key={step.id} data-invert="">
          <span className="nb-index" aria-hidden="true">
            {index + 1}
          </span>
          <span className="nb-due-copy">
            <strong>{step.title}</strong>
            <time className="meta" dateTime={step.due}>
              Prevista para {day(step.due)}
            </time>
          </span>
          <a className="nb-open" href={`/questoes/${encodeURIComponent(step.id)}`}>
            <span className="visually-hidden">
              Abrir questão de revisão: {step.title}
            </span>
            <Icon name="next" size={20} />
          </a>
        </li>
      ))}
    </ol>
  );
}

function Calm({ next }: { next?: Step }) {
  return (
    <div className="empty" role="status">
      <span className="empty-tile" aria-hidden="true">
        <Icon name="done" size={20} />
      </span>
      <h3>Nenhuma revisão vence hoje</h3>
      <p>
        {next
          ? `A próxima retomada é em ${day(next.due)}.`
          : "As retomadas agendadas aparecem aqui no dia previsto."}
      </p>
    </div>
  );
}

function upcoming(plans: Entry[]) {
  const now = Date.now();

  return plans
    .flatMap((plan) => plan.value.steps as Step[])
    .filter((step) => Date.parse(step.due) > now)
    .sort((left, right) => left.due.localeCompare(right.due))[0];
}
