import type { Progress } from "~/features/reading/actions/progress";
import { modeLink } from "~/features/reading/modes";
import { Facts } from "~/features/study/layout";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  id: string;
  path: string;
  progress: Progress;
}

interface Step {
  title: string;
  href: string;
  done: boolean;
  states: [done: string, pending: string];
  locked?: boolean;
}

export function Status({ id, path, progress }: Props) {
  const steps = milestones(path, progress);

  return (
    <section className="st-panel" aria-labelledby="titulo-progresso">
      <header className="st-bar">
        <h2 id="titulo-progresso">Seu progresso</h2>
      </header>
      <ul className="st-rows" aria-live="polite">
        {steps.map((step) => (
          <li key={step.title}>
            <Stage step={step} />
          </li>
        ))}
      </ul>
      <a className="st-row" data-action href={`/caderno/sem-rede?aula=${id}`}>
        <span className="st-index" aria-hidden="true">
          <AtlasIcon name="download" size={16} />
        </span>
        <span className="st-text">
          <strong>Consultar estudo sem rede</strong>
        </span>
        <span className="st-cue">
          <AtlasIcon name="arrow" size={16} />
        </span>
      </a>
    </section>
  );
}

function milestones(path: string, { complete, approved }: Progress): Step[] {
  const exercises = `${modeLink(path, "exercicios")}#verificacao`;

  return [
    {
      title: "Leitura",
      href: "#concluir",
      done: complete,
      states: ["Concluída", "Pendente"],
    },
    {
      title: "Verificação",
      href: exercises,
      done: approved,
      states: ["Aprovada", "Pendente"],
    },
    {
      title: "Aula rápida",
      href: modeLink(path, "rapida"),
      done: complete && approved,
      states: ["Liberada", "Bloqueada"],
      locked: true,
    },
  ];
}

function Stage({ step: { title, href, done, states, locked } }: { step: Step }) {
  const pending = locked ? (
    <AtlasIcon name="padlock" size={16} />
  ) : (
    <span className="st-led" />
  );

  return (
    <a className="st-row" href={href} data-done={done || undefined}>
      <span className="st-index" aria-hidden="true">
        {done ? <AtlasIcon name="correct" size={16} /> : pending}
      </span>
      <span className="st-line">
        <span className="st-text">
          <strong>{title}</strong>
        </span>
        <Facts items={[done ? states[0] : states[1]]} />
      </span>
      <span className="st-cue">
        <AtlasIcon name="arrow" size={16} />
      </span>
    </a>
  );
}
