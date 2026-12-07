export interface Opening {
  title: string;
  eyebrow: string;
  description: string;
  image?: string;
}

export const pages: Record<string, Opening> = {
  "/caderno": {
    title: "Meu caderno",
    eyebrow: "Guardado neste navegador",
    description: "Reúna suas anotações, respostas, rascunhos e leituras concluídas.",
    image: "notebook.png",
  },

  "/sincronizar": {
    title: "Sincronizar aparelhos",
    eyebrow: "Cifrado no navegador",
    description: "Leve suas anotações e seu progresso para outro navegador.",
    image: "sync.png",
  },

  "/caderno/erros": {
    title: "Caderno de erros",
    eyebrow: "Causas e próxima prática",
    description:
      "Retome as questões que você classificou e escolha o que praticar a seguir.",
    image: "student.png",
  },

  "/caderno/revisao": {
    title: "Revisão espaçada",
    eyebrow: "Retomadas em 2, 7 e 14 dias",
    description:
      "Retome frações e porcentagens dois, sete e quatorze dias depois, com outras questões da mesma habilidade.",
  },

  "/caderno/sem-rede": {
    title: "Estudar sem rede",
    eyebrow: "Leitura sem conexão",
    description:
      "Leve uma aula, cinco questões e as resoluções para estudar sem conexão.",
  },
};
