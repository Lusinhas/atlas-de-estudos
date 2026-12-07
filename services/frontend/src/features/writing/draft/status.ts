interface Progress {
  text: string;
  saved: string | null;
  saving: boolean;
  unavailable: boolean;
}

export type DraftState =
  | "loading"
  | "unavailable"
  | "saving"
  | "changed"
  | "saved"
  | "blank";

export const stateLabels: Record<DraftState, string> = {
  loading: "Abrindo rascunho",
  unavailable: "Rascunho indisponível",
  saving: "Salvando",
  changed: "Alterações não salvas",
  saved: "Salvo neste navegador",
  blank: "Rascunho em branco",
};

export const stateTones: Partial<Record<DraftState, string>> = {
  changed: "warning",
  saved: "success",
  unavailable: "danger",
};

export function draftState({ text, saved, saving, unavailable }: Progress): DraftState {
  if (unavailable) {
    return "unavailable";
  }

  if (saved === null) {
    return "loading";
  }

  if (saving) {
    return "saving";
  }

  if (text !== saved) {
    return "changed";
  }

  return text.trim() ? "saved" : "blank";
}

export function wordCount(text: string) {
  const words = text.split(/\s+/).filter(Boolean).length;

  return `${words.toLocaleString("pt-BR")} ${words === 1 ? "palavra" : "palavras"}`;
}
