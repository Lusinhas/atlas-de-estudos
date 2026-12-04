import type { Assessment } from "../../../src";

export const instrument: Assessment = [
  { sourceKey: "prism" },
  {
    prompt: "Qual é o ângulo de reflexão para uma incidência de 30°?",
    choices: ["30°", "60°"],
    answer: "A",
    explanation: "Incidência e reflexão têm o mesmo ângulo com a normal.",
  },
  {
    prompt: "Qual grandeza do raio luminoso se conserva na refração?",
    choices: ["Velocidade", "Frequência", "Comprimento de onda"],
    answer: "B",
    explanation: "A frequência é determinada pela fonte.",
  },
];
