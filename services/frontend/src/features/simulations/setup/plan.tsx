import { useState } from "react";
import { Block, Rail } from "~/features/practice/layout";
import type { Catalog } from "~/features/practice/transport";
import { maximum, type Problems, planProblems } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";
import { available } from "./filters";
import { Quantity } from "./quantity";

export type Plan = ReturnType<typeof usePlan>;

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

export function usePlan(catalog: Catalog) {
  const [choice, setChoice] = useState({ institution: "", subject: "" });
  const total = available(catalog, choice.institution, choice.subject);
  const [count, setCount] = useState(() => String(fit(10, total)));
  const [duration, setDuration] = useState("30");
  const [unlimited, setUnlimited] = useState(false);
  const [problems, setProblems] = useState<Problems>({});
  const clear = (field: keyof Problems) =>
    setProblems((current) => ({ ...current, [field]: undefined }));

  function pick(field: "institution" | "subject", value: string) {
    const next = { ...choice, [field]: value };
    const limit = available(catalog, next.institution, next.subject);

    setChoice(next);
    setCount((current) => String(fit(Number(current) || 10, limit)));
    clear("count");
  }

  function changeCount(text: string) {
    clear("count");
    setCount(text);
  }

  function changeDuration(text: string) {
    clear("duration");
    setDuration(text);
  }

  function toggle(on: boolean) {
    clear("duration");
    setUnlimited(on);
  }

  function check() {
    const time = unlimited ? null : Number(duration);
    const found = planProblems(Number(count), time, total || maximum.questions);

    setProblems(found);

    return found;
  }

  return {
    ...choice,
    total,
    count,
    setCount: changeCount,
    duration,
    setDuration: changeDuration,
    unlimited,
    toggle,
    problems,
    check,
    pick,
  };
}

function fit(value: number, limit?: number) {
  return Math.max(1, Math.min(value, limit || maximum.questions, maximum.questions));
}

export function Settings({ plan }: { plan: Plan }) {
  return (
    <>
      <Quantity
        name="count"
        label="Número de questões"
        subject="o número de questões"
        maximum={fit(maximum.questions, plan.total)}
        value={plan.count}
        change={plan.setCount}
        presets={{ values: [5, 10, 20, 45], unit: "questões", limit: plan.total }}
        hint={supply(plan.total)}
        limit={ceiling(plan.total)}
        error={plan.problems.count}
      />
      <Quantity
        name="duration"
        label="Duração (minutos)"
        subject="a duração"
        maximum={maximum.minutes}
        value={plan.duration}
        change={plan.setDuration}
        disabled={plan.unlimited}
        presets={{ values: [30, 60, 90], unit: "minutos" }}
        limit={`O limite é de ${maximum.minutes} minutos.`}
        error={plan.problems.duration}
      />
      <label className="sim-unlimited">
        <span>Sem limite de tempo</span>
        <input
          type="checkbox"
          role="switch"
          aria-checked={plan.unlimited}
          checked={plan.unlimited}
          onChange={(event) => plan.toggle(event.target.checked)}
        />
      </label>
    </>
  );
}

function supply(total?: number) {
  if (total === undefined) {
    return undefined;
  }

  return total === 1 ? "1 questão disponível" : `${total} questões disponíveis`;
}

function ceiling(total?: number) {
  const limit = fit(maximum.questions, total);

  if (!total || total >= maximum.questions) {
    return `O limite é de ${limit} questões por simulado.`;
  }

  return limit === 1
    ? "Há 1 questão disponível para esses filtros."
    : `Há ${limit} questões disponíveis para esses filtros.`;
}

function size(total?: number) {
  const limit = fit(maximum.questions, total);
  const range = limit === 1 ? "1 questão disponível" : `De 1 a ${limit} questões`;

  return `${range}, com banca e disciplina opcionais.`;
}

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
