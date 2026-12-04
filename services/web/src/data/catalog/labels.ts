export const areas = {
  humanas: "Ciências Humanas",
  linguagens: "Linguagens",
  matematica: "Matemática",
  natureza: "Ciências da Natureza",
} as const;

const formats: Record<string, string> = {
  base: "Aula base",
  sub: "Aprofundamento da unidade",
  exam: "Problemas de prova",
  extension: "Extensão",
  advanced: "Aprofundamento",
  strategy: "Estratégia de prova",
  unit: "Guia de unidade",
  objetiva: "Objetiva",
  discursiva: "Discursiva",
  redacao: "Redação",
  vestibular: "Vestibular",
  enem: "Enem",
  simulado: "Simulado",
  diagnostico: "Diagnóstico",
  outro: "Outro",
  facil: "Fácil",
  medio: "Média",
  dificil: "Difícil",
};

export function label(value: string) {
  return formats[value] ?? value;
}

const bookletTerms =
  /^(?:caderno|aplicação|reaplicação|braile|inglês|espanhol|escolha de uma proposta|questão exclusiva do caderno)(?=\s|\/|$)/u;

export function bookletLabel(value: string | null | undefined) {
  return (value ?? "")
    .split(/\s*·\s*/u)
    .map((part) =>
      bookletTerms.test(part)
        ? part.charAt(0).toLocaleUpperCase("pt-BR") + part.slice(1)
        : part,
    )
    .join(" · ");
}

export function questionLabel(number?: number) {
  return number === undefined ? "Questão" : `Questão ${number}`;
}

export function count(value: number, one: string, many: string) {
  return `${value.toLocaleString("pt-BR")} ${value === 1 ? one : many}`;
}

export function pageCount(list: { total: number; pageSize: number }) {
  return Math.max(1, Math.ceil(list.total / Math.max(1, list.pageSize)));
}
