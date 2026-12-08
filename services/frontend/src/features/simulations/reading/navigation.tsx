import type { Session } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";
import { padded } from "~/ui/question";

interface Props {
  session: Session;
  navigate: (index: number) => void;
}

interface KeyProps {
  index: number;
  current: boolean;
  choice?: string;
  select: () => void;
}

export function AnswerCard({ session, navigate }: Props) {
  return (
    <nav
      id="sim-cartao"
      popover="auto"
      className="sim-card"
      aria-labelledby="sim-cartao-titulo"
    >
      <header className="sheet-head">
        <h2 id="sim-cartao-titulo">Cartão-resposta</h2>
        <button
          type="button"
          className="button quiet square"
          popoverTarget="sim-cartao"
          popoverTargetAction="hide"
          aria-label="Fechar cartão-resposta"
        >
          <Icon name="close" size={16} />
        </button>
      </header>
      <ol>
        {session.items.map(({ id }, index) => (
          <Key
            key={id}
            index={index}
            current={index === session.index}
            choice={session.choices[id]}
            select={() => navigate(index)}
          />
        ))}
      </ol>
    </nav>
  );
}

function Key({ index, current, choice, select }: KeyProps) {
  const state = choice ? `respondida (${choice})` : "em branco";

  return (
    <li>
      <button
        type="button"
        aria-current={current ? "step" : undefined}
        aria-label={`Questão ${index + 1}, ${state}`}
        data-answered={choice ? "" : undefined}
        onClick={select}
      >
        <span>{padded(index + 1)}</span>
        <b className="question-bubble">{choice}</b>
      </button>
    </li>
  );
}
