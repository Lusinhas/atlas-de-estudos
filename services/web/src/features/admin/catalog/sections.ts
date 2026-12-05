export const collections = {
  aulas: {
    title: "Aulas",
    path: "/lessons",
    description: "Consulte os materiais da Biblioteca.",
  },
  questoes: {
    title: "Questões",
    path: "/questions",
    description: "Confira o banco e as pistas de cada questão.",
  },
  redacoes: {
    title: "Redações",
    path: "/essays",
    description: "Consulte as propostas da Oficina de redação.",
  },
  provas: {
    title: "Provas",
    path: "/exams",
    description: "Consulte as edições e os cadernos publicados.",
  },
  instituicoes: {
    title: "Instituições",
    path: "/institutions",
    description: "Cadastre e consulte as bancas e instituições.",
  },
} as const;

export type Collection = keyof typeof collections;

export type Item = {
  id: string;
  name?: string;
  title?: string;
  theme?: string;
  slug?: string;
  sourceKey?: string;
  description?: string;
  number?: number;
  year?: number;
  shortName?: string;
  metadata?: { hints?: unknown };
};

export function label(item: Item, fallback = "Registro editorial") {
  return (
    item.title ??
    item.name ??
    item.theme ??
    (item.number === undefined
      ? (item.sourceKey ?? fallback)
      : `Questão ${item.number}`)
  );
}
