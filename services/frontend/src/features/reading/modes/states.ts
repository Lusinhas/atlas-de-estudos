import type { Mode } from "./options";

export interface ModeState {
  complete: boolean;
  approved: boolean;
}

export interface StepFacts {
  minutes: number;
  examples: number;
}

export interface Step {
  key: Mode;
  state: "done" | "locked" | "open";
  status: string;
  note?: string;
}

export const lockedNote =
  "Disponível depois de concluir a leitura e passar na verificação.";

export function step(key: Mode, progress: ModeState, facts: StepFacts): Step {
  if (key === "rapida") {
    return quick(progress);
  }

  if (key === "teoria") {
    return progress.complete
      ? { key, state: "done", status: "Concluída", note: "Leitura concluída." }
      : { key, state: "open", status: reading(facts.minutes) };
  }

  if (key === "exercicios") {
    return progress.approved
      ? { key, state: "done", status: "Aprovada", note: "Verificação aprovada." }
      : { key, state: "open", status: "Questões" };
  }

  return { key, state: "open", status: examples(facts.examples) };
}

function quick({ complete, approved }: ModeState): Step {
  return complete && approved
    ? { key: "rapida", state: "open", status: "Liberada" }
    : {
        key: "rapida",
        state: "locked",
        status: "Depois da verificação",
        note: lockedNote,
      };
}

function reading(minutes: number) {
  return minutes > 0 ? `${minutes} min de leitura` : "Leitura";
}

function examples(count: number) {
  if (!count) {
    return "Passo a passo";
  }

  return count === 1 ? "1 exemplo" : `${count} exemplos`;
}
