const health = {
  claim: "Valorizar o SUS exige reconhecer seu papel antes mesmo de uma internação.",
  evidence:
    "A vigilância que identifica um surto e organiza a vacinação protege inclusive quem nunca precisou de um hospital público.",
  reasoning:
    "Quando essas ações preventivas ficam invisíveis, o debate se reduz ao tempo de espera no pronto-socorro e perde de vista a proteção coletiva.",
  comment:
    "A primeira frase apresenta um ponto de vista. A segunda o sustenta com um caso concreto. A última explica por que esse caso muda a avaliação do sistema.",
  transfer: "Como tornar visível o trabalho cotidiano de prevenção a enchentes?",
};
const aging = {
  claim:
    "O direito de envelhecer com autonomia depende também de como as cidades organizam seus espaços.",
  evidence:
    "Uma moradora que caminha devagar pode desistir de ir à biblioteca quando o sinal fecha antes que ela termine de atravessar a avenida.",
  reasoning:
    "Nesse caso, a perda de convivência decorre de uma escolha de infraestrutura, e não da idade em si.",
  comment:
    "O argumento liga uma situação observável à tese. A última frase interpreta o exemplo e evita generalizar uma experiência para todas as pessoas idosas.",
  transfer:
    "Que barreira cotidiana pode limitar a autonomia de pessoas com deficiência?",
};

export type Model = typeof health;

export function workshopModel(slug: string) {
  if (slug === "prova-enem-2026-regular-redacao-1") {
    return health;
  }

  if (slug === "prova-enem-2025-regular-redacao-1") {
    return aging;
  }
}
