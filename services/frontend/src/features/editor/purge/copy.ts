export interface Purge {
  one: string;
  many: string;
  all: string;
  detail: string[];
}

export const purges: Record<string, Purge> = {
  categorias: {
    one: "categoria",
    many: "categorias",
    all: "todas as categorias",
    detail: [
      "Saem junto as disciplinas, as etapas, as aulas e os assuntos",
      "dessas categorias. As questões ficam sem assunto, e os treinos,",
      "sem categoria.",
    ],
  },

  disciplinas: {
    one: "disciplina",
    many: "disciplinas",
    all: "todas as disciplinas",
    detail: [
      "Saem junto as etapas, as aulas, os vínculos e as ordens de estudo",
      "dessas disciplinas.",
    ],
  },

  etapas: {
    one: "etapa",
    many: "etapas",
    all: "todas as etapas",
    detail: [
      "Saem junto as aulas dessas etapas, com os vínculos, os estudos e as atividades",
      "de treino delas.",
    ],
  },

  aulas: {
    one: "aula",
    many: "aulas",
    all: "todas as aulas",
    detail: [
      "Saem junto os vínculos com disciplinas, os estudos e as atividades de treino",
      "dessas aulas.",
    ],
  },

  questoes: {
    one: "questão",
    many: "questões",
    all: "todas as questões",
    detail: [
      "Saem junto as alternativas, as resoluções, as atividades de treino e as versões",
      "dos simulados dessas questões.",
    ],
  },

  redacoes: {
    one: "proposta",
    many: "propostas",
    all: "todas as propostas",
    detail: [
      "Saem junto as atividades de treino dessas propostas.",
      "Os modelos de redação ficam sem proposta.",
    ],
  },

  provas: {
    one: "prova",
    many: "provas",
    all: "todas as provas",
    detail: [
      "Saem junto as questões dessas provas, com alternativas, resoluções e atividades",
      "de treino.",
    ],
  },

  instituicoes: {
    one: "instituição",
    many: "instituições",
    all: "todas as instituições",
    detail: [
      "Saem junto as provas e as questões dessas instituições.",
      "As propostas e os modelos de redação ficam sem instituição.",
    ],
  },

  arquivos: {
    one: "arquivo",
    many: "arquivos",
    all: "todos os arquivos",
    detail: [
      "As capas e os ícones ficam vazios, e os textos que mostram essas imagens ficam",
      "sem elas.",
    ],
  },
};
