export interface Opening {
  title: string;
  description?: string;
}

export const pages: Record<string, Opening> = {
  "/caderno": {
    title: "Meu caderno",
    description: "Anotações, respostas, aulas concluídas e rascunhos da sua conta.",
  },

  "/caderno/revisao": {
    title: "Revisão espaçada",
    description: "Retomadas das questões em 2, 7 e 14 dias.",
  },

  "/caderno/erros": {
    title: "Caderno de erros",
    description: "As questões erradas com a causa de cada erro e a próxima prática.",
  },

  "/caderno/sem-rede": {
    title: "Estudar sem rede",
    description: "Uma aula, cinco questões e as resoluções guardadas neste aparelho.",
  },

  "/caderno/sincronizacao": {
    title: "Sincronização",
    description: "Como o caderno da sua conta chega a este aparelho.",
  },
};
