import { ItemReader, Navigation, Progress } from "~/features/simulations/reading";
import { move, type Session } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";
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
  const last = s.items.length - 1;
  const navigate = (i: number) => update(move(s, i, Date.now()));
  const choose = (v: string) =>
    update({ ...s, choices: { ...s.choices, [item.id]: v } });

  return (
    <section className="sim-active">
      <SectionTitle>Caderno do simulado</SectionTitle>
      <Progress session={s} now={now} />
      {s.items.length < s.requested && (
        <p className="notice warning">
          <b>Caderno incompleto</b> · {s.items.length} questões disponíveis.
        </p>
      )}
      <fieldset disabled={s.locked} className="sim-session">
        <Navigation session={s} navigate={navigate} />
        <article className="window pr-paper sim-paper" aria-label="Questão atual">
          <header className="window-title">
            <h3>
              Questão {s.index + 1} de {s.items.length}
            </h3>
            <span>{[item.board, item.year, item.subject].join(" · ")}</span>
          </header>
          <div className="window-body">
            <ItemReader
              key={item.id}
              id={item.id}
              selection={s.choices[item.id] ?? ""}
              choose={choose}
            />
            <button
              className="button quiet small sim-clear"
              type="button"
              disabled={!s.choices[item.id]}
              onClick={() => choose("")}
            >
              <AtlasIcon name="close" size={14} />
              Limpar resposta
            </button>
          </div>
        </article>
        <div className="pr-actions sim-paging">
          <button
            className="button"
            type="button"
            disabled={!s.index}
            onClick={() => navigate(s.index - 1)}
          >
            <AtlasIcon name="arrow" size={16} />
            Questão anterior
          </button>
          <button
            className="button"
            type="button"
            disabled={s.index === last}
            onClick={() => navigate(s.index + 1)}
          >
            Próxima questão
            <AtlasIcon name="arrow" size={16} />
          </button>
        </div>
      </fieldset>
      <div className="sim-submit">
        <button
          className="button primary"
          type="button"
          disabled={grading}
          onClick={finish}
        >
          <AtlasIcon name="done" size={18} />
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
