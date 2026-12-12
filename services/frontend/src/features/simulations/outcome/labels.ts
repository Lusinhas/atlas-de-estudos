export const outcomes = {
  correct: {
    one: "Correta",
    many: "Corretas",
    icon: "check",
  },

  incorrect: {
    one: "Incorreta",
    many: "Incorretas",
    icon: "close",
  },

  omitted: {
    one: "Omitida",
    many: "Omitidas",
    icon: "minus",
  },

  changed: {
    one: "Alterada",
    many: "Alteradas",
    icon: "refresh",
  },
} as const;

export type Outcome = keyof typeof outcomes;

export function outcomeName(status: string) {
  return outcomes[status as Outcome]?.one ?? status;
}
