import { ItemReader } from "~/features/practice/simulation/reading";
import { clock, move, type Session } from "~/features/practice/simulation/session";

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
    <section className="pr-card pr-pad">
      <h2>Caderno do simulado</h2>
      {s.items.length < s.requested && (
        <p>
          <b>Caderno incompleto</b> · {s.items.length} questões disponíveis.
        </p>
      )}
      <p>
        Tempo restante <b>{clock(s.deadline - now)}</b>
      </p>
      <fieldset disabled={s.locked} className="pr-session">
        <nav aria-label="Questões do simulado">
          {s.items.map((v, i) => (
            <button
              className="pr-button"
              type="button"
              key={v.id}
              aria-current={i === s.index ? "step" : undefined}
              onClick={() => navigate(i)}
            >
              {i + 1}
            </button>
          ))}
        </nav>
        <h3>
          Questão {s.index + 1} de {s.items.length}
        </h3>
        <p>
          {item.board} · {item.year} · {item.subject}
        </p>
        <ItemReader
          key={item.id}
          id={item.id}
          selection={s.choices[item.id] ?? ""}
          choose={choose}
        />
        <div className="pr-actions">
          <button
            className="pr-button"
            type="button"
            disabled={!s.index}
            onClick={() => navigate(s.index - 1)}
          >
            Questão anterior
          </button>
          <button className="pr-button" type="button" onClick={() => choose("")}>
            Limpar resposta
          </button>
          <button
            className="pr-button"
            type="button"
            disabled={s.index === s.items.length - 1}
            onClick={() => navigate(s.index + 1)}
          >
            Próxima questão
          </button>
        </div>
      </fieldset>
      <button
        className="pr-button primary"
        type="button"
        disabled={grading}
        onClick={finish}
      >
        {grading
          ? "Corrigindo…"
          : s.locked
            ? "Tentar corrigir novamente"
            : "Corrigir simulado"}
      </button>
    </section>
  );
}
