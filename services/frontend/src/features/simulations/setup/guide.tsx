import { Block, Rail } from "~/features/practice/layout";
import { type Plan, size } from "~/features/simulations/plan";
import { maximum } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";

const rules = [
  [
    "clock",
    `De 1 a ${maximum.minutes} minutos. Ao fim do prazo, a correção é automática.`,
  ],
  ["untimed", "Sem limite, você decide quando entregar."],
  [
    "done",
    "Antes de entregar, o simulado confirma quantas questões ficaram em branco.",
  ],
  ["refresh", "Recarregar a aba conserva as respostas e o tempo por questão."],
  ["notebook", "A correção registra acertos e erros no seu caderno."],
];

export function Guide({ plan }: { plan: Plan }) {
  const items = [["exam", size(plan.total)], ...rules];

  return (
    <Rail label="Regras do simulado">
      <Block title="Como funciona" label="Como funciona">
        <ul className="sim-guide">
          {items.map(([icon, text]) => (
            <li key={icon}>
              <Icon name={icon} size={16} />
              {text}
            </li>
          ))}
        </ul>
      </Block>
    </Rail>
  );
}
