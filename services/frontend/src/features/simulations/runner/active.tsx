import { Block, Rail } from "~/features/practice/layout";
import { Navigation, Paper, Progress } from "~/features/simulations/reading";
import { move, type Session } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";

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
    <section className="pr-detail sim-active">
      <div className="pr-main">
        <Progress session={s} now={now} />
        {s.items.length < s.requested && (
          <p className="notice warning">
            <b>Caderno incompleto</b> · {s.items.length} questões disponíveis.
          </p>
        )}
        <fieldset disabled={s.locked} className="sim-session">
          <Paper
            item={item}
            index={s.index}
            total={s.items.length}
            selection={s.choices[item.id] ?? ""}
            choose={choose}
          />
          <Paging session={s} navigate={navigate} />
        </fieldset>
      </div>
      <Rail label="Andamento do simulado">
        <Block title="Questões" detail={`${s.items.length} no caderno`}>
          <fieldset disabled={s.locked} className="sim-session">
            <Navigation session={s} navigate={navigate} />
          </fieldset>
        </Block>
        <button
          className="button primary sim-submit"
          type="button"
          disabled={grading}
          onClick={finish}
        >
          <AtlasIcon name="done" size={16} />
          {grading
            ? "Corrigindo…"
            : s.locked
              ? "Tentar corrigir novamente"
              : "Corrigir simulado"}
        </button>
      </Rail>
    </section>
  );
}

function Paging({
  session: s,
  navigate,
}: {
  session: Session;
  navigate: (i: number) => void;
}) {
  return (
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
        disabled={s.index === s.items.length - 1}
        onClick={() => navigate(s.index + 1)}
      >
        Próxima questão
        <AtlasIcon name="arrow" size={16} />
      </button>
    </div>
  );
}
