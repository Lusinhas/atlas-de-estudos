import { maximum } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";
import { Quantity } from "./quantity";

const rules = [
  ["exam", `De 1 a ${maximum.questions} questões, com banca e disciplina opcionais.`],
  [
    "clock",
    `De 1 a ${maximum.minutes} minutos. Ao fim do prazo, a correção é automática.`,
  ],
  ["untimed", "Sem limite, você decide quando entregar."],
  ["refresh", "Recarregar a aba conserva as respostas e o tempo por questão."],
  ["notebook", "A correção registra acertos e erros no seu caderno."],
];

export function Plan({
  pending,
  unlimited,
  choose,
}: {
  pending: boolean;
  unlimited: boolean;
  choose: (value: boolean) => void;
}) {
  return (
    <div className="window-body sim-plan">
      <Quantity
        name="count"
        label="Número de questões"
        maximum={maximum.questions}
        initial={10}
        subject="o número de questões"
      />
      <Quantity
        name="duration"
        label="Duração (minutos)"
        maximum={maximum.minutes}
        disabled={unlimited}
        initial={30}
        subject="a duração"
      />
      <label className="sim-unlimited">
        <input
          type="checkbox"
          role="switch"
          aria-checked={unlimited}
          checked={unlimited}
          onChange={(event) => choose(event.target.checked)}
        />
        Sem limite de tempo
      </label>
      <button type="submit" className="button primary" disabled={pending}>
        {pending ? "Preparando simulado…" : "Iniciar simulado"}
        {!pending && <AtlasIcon name="arrow" size={16} />}
      </button>
    </div>
  );
}

export function Guide() {
  return (
    <aside className="window sim-guide" aria-labelledby="sim-guide">
      <h3 className="window-title" id="sim-guide">
        <AtlasIcon name="info" size={16} />
        Como funciona
      </h3>
      <ul className="window-body">
        {rules.map(([icon, text]) => (
          <li key={icon}>
            <AtlasIcon name={icon} size={16} />
            {text}
          </li>
        ))}
      </ul>
    </aside>
  );
}
