import { ArrowLeft, ArrowRight, CheckCheck } from "lucide-react";
import { ItemReader, Navigation, Progress } from "~/features/simulations/reading";
import { move, type Session } from "~/features/simulations/session";
import { SectionTitle } from "~/ui/practice";

interface Props {
  session: Session;
  now: number;
  update: (s: Session) => void;
  finish: () => void;
  grading: boolean;
}

export function Active({ session: s, now, update, finish, grading }: Props) {
  const item = s.items[s.index];
  const navigate = (i: number) => update(move(s, i, Date.now()));
  const choose = (v: string) =>
    update({ ...s, choices: { ...s.choices, [item.id]: v } });

  return (
    <section className="sim-active">
      <SectionTitle>Caderno do simulado</SectionTitle>
      <Progress session={s} now={now} />
      {s.items.length < s.requested && (
        <p>
          <b>Caderno incompleto</b> · {s.items.length} questões disponíveis.
        </p>
      )}
      <fieldset disabled={s.locked} className="sim-session">
        <Navigation session={s} navigate={navigate} />
        <article className="pr-card sim-paper" aria-label="Questão atual">
          <header>
            <h3>
              Questão {s.index + 1} de {s.items.length}
            </h3>
            <span>
              {item.board} · {item.year} · {item.subject}
            </span>
          </header>
          <ItemReader
            key={item.id}
            id={item.id}
            selection={s.choices[item.id] ?? ""}
            choose={choose}
          />
          <button
            className="sim-clear"
            type="button"
            disabled={!s.choices[item.id]}
            onClick={() => choose("")}
          >
            Limpar resposta
          </button>
        </article>
        <div className="pr-actions sim-paging">
          <button
            className="pr-button"
            type="button"
            disabled={!s.index}
            onClick={() => navigate(s.index - 1)}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Questão anterior
          </button>
          <button
            className="pr-button"
            type="button"
            disabled={s.index === s.items.length - 1}
            onClick={() => navigate(s.index + 1)}
          >
            Próxima questão
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </fieldset>
      <div className="sim-submit">
        <button
          className="pr-button primary"
          type="button"
          disabled={grading}
          onClick={finish}
        >
          <CheckCheck size={18} aria-hidden="true" />
          {grading
            ? "Corrigindo…"
            : s.locked
              ? "Tentar corrigir novamente"
              : "Corrigir simulado"}
        </button>
      </div>
    </section>
  );
}
