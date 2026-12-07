import type { Summary } from "~/features/notebook/local";

export interface Opening {
  title: string;
  label: string;
  icon: string;
  tone: string;
  meta: string[];
  count?: keyof Summary;
}

export const pages: Record<string, Opening> = {
  "/caderno": {
    title: "Meu caderno",
    label: "Registros",
    icon: "notebook",
    tone: "notebook",
    meta: [],
    count: "records",
  },

  "/caderno/revisao": {
    title: "Revisão espaçada",
    label: "Revisão espaçada",
    icon: "calendar",
    tone: "study",
    meta: ["Retomadas em 2, 7 e 14 dias"],
    count: "due",
  },

  "/caderno/erros": {
    title: "Caderno de erros",
    label: "Caderno de erros",
    icon: "flag",
    tone: "mistakes",
    meta: ["Causas e próxima prática"],
    count: "mistakes",
  },

  "/caderno/sem-rede": {
    title: "Estudar sem rede",
    label: "Estudar sem rede",
    icon: "download",
    tone: "exams",
    meta: ["Uma aula, cinco questões e as resoluções no aparelho"],
  },
};

export const order = [
  "/caderno",
  "/caderno/revisao",
  "/caderno/erros",
  "/caderno/sem-rede",
];
