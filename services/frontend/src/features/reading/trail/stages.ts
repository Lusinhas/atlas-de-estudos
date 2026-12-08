import type { Mode } from "~/features/reading/modes";

export interface Count {
  done: number;
  total: number;
}

export interface StageFacts {
  complete: boolean;
  approved: boolean;
  missing: boolean;
  minutes: number;
  examples: number;
  sections: Count;
  answers?: Count;
}

type State = "done" | "open" | "locked";

interface Progress {
  state: State;
  status: string[];
  value?: number;
  note?: string;
}

export interface Stage extends Progress {
  key: Mode;
  name: string;
  short: string;
}

export const lockedNote =
  "Disponível depois de concluir a leitura e passar na verificação.";

const names: Record<Mode, [name: string, short: string]> = {
  teoria: ["Teoria", "Teoria"],
  exemplos: ["Exemplos", "Exemplos"],
  exercicios: ["Exercícios", "Exercícios"],
  rapida: ["Aula rápida", "Rápida"],
};

export function stages(modes: readonly Mode[], facts: StageFacts): Stage[] {
  return modes.map((key) => {
    const [name, short] = names[key];

    return { key, name, short, ...progress(key, facts) };
  });
}

export function summary(list: readonly Stage[]) {
  const done = list.filter((stage) => stage.state === "done").length;
  const total = list.reduce((sum, stage) => sum + (stage.value ?? 0), 0);

  return { done, total: list.length, value: total / (list.length || 1) };
}

export function exampleCount(count: number) {
  if (count <= 0) {
    return "Passo a passo";
  }

  return count === 1 ? "1 exemplo resolvido" : `${count} exemplos resolvidos`;
}

function progress(key: Mode, facts: StageFacts): Progress {
  if (key === "teoria") {
    return theory(facts);
  }

  if (key === "exemplos") {
    return worked(facts);
  }

  return key === "exercicios" ? practice(facts) : quick(facts);
}

function theory({ complete, minutes, sections }: StageFacts): Progress {
  if (complete) {
    return { state: "done", status: ["Concluída"], value: 1 };
  }

  const value = sections.total ? sections.done / sections.total : 0;

  if (sections.done > 0) {
    const status = ["Em andamento", `${sections.done} de ${sections.total} seções`];

    return { state: "open", status, value };
  }

  return { state: "open", status: [reading(minutes)], value };
}

function worked({ complete, examples }: StageFacts): Progress {
  const status = [exampleCount(examples)];

  return complete
    ? { state: "done", status, value: 1 }
    : { state: "open", status, value: 0 };
}

function practice({ approved, missing, complete, answers }: StageFacts): Progress {
  if (approved) {
    return { state: "done", status: ["Verificação aprovada"], value: 1 };
  }

  if (missing) {
    return complete
      ? { state: "done", status: ["Concluída"], value: 1 }
      : { state: "open", status: ["Prática"], value: 0 };
  }

  if (answers?.done) {
    const status = ["Em andamento", `${answers.done} de ${answers.total} respondidas`];

    return { state: "open", status, value: answers.done / answers.total };
  }

  return { state: "open", status: ["Verificação", "3 questões"], value: 0 };
}

function quick({ complete, approved }: StageFacts): Progress {
  if (complete && approved) {
    return { state: "done", status: ["Liberada"], value: 1 };
  }

  const status = ["Libera após a verificação"];

  return { state: "locked", status, note: lockedNote };
}

function reading(minutes: number) {
  return minutes > 0 ? `${minutes} min de leitura` : "Leitura";
}
