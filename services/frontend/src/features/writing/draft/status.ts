import type { Paper } from "./saving";

export type DraftState =
  | "visitor"
  | "loading"
  | "unavailable"
  | "saving"
  | "failed"
  | "changed"
  | "saved"
  | "blank";

const labels: Record<DraftState, string> = {
  visitor: "Rascunho não salvo",
  loading: "Abrindo rascunho",
  unavailable: "Rascunho indisponível",
  saving: "Salvando…",
  failed: "Não foi possível salvar",
  changed: "Alterações não salvas",
  saved: "Salvo neste navegador",
  blank: "Rascunho em branco",
};

export const stateTones: Partial<Record<DraftState, string>> = {
  failed: "danger",
  changed: "warning",
  saved: "success",
  unavailable: "danger",
};

export function draftState(paper: Paper): DraftState {
  if (paper.visitor) {
    return "visitor";
  }

  if (paper.unavailable) {
    return "unavailable";
  }

  if (paper.saved === null) {
    return "loading";
  }

  if (paper.saving) {
    return "saving";
  }

  if (paper.text !== paper.saved) {
    return paper.failed ? "failed" : "changed";
  }

  return paper.text.trim() ? "saved" : "blank";
}

export function stateLabel(state: DraftState, at: number | null) {
  if (state !== "saved" || at === null) {
    return labels[state];
  }

  const time = new Date(at).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${labels.saved} às ${time}`;
}

export function wordCount(text: string) {
  const words = text.split(/\s+/).filter(Boolean).length;

  return `${words.toLocaleString("pt-BR")} ${words === 1 ? "palavra" : "palavras"}`;
}
