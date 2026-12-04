export const lessonId = "f2fad3a2-ce72-42ad-8f59-7b0158afa301";
export const version = "2026-11-30.1";
export const bank = {
  id: "banco-1",
  questionId: "a51e768c-7371-4e45-b837-ede3972d194b",
  context: null,
  statement: [{ type: "formula", tex: "2x = 6", display: true }],
  assets: [],
  choices: [
    { letter: "A", content: [{ type: "formula", tex: "x=3" }], asset: null },
    { letter: "C", content: [{ type: "formula", tex: "x=6" }], asset: null },
  ],
};
export const reading = {
  id: "leitura",
  prompt: "Qual operação preserva a igualdade?",
  choices: ["Dividir ambos os membros por dois.", "Dividir somente o segundo membro."],
};
export const check = {
  id: "conferencia",
  prompt: "Como conferir o valor encontrado?",
  choices: ["Substituir x na equação.", "Trocar o sinal de x."],
};
export const assessment = { lessonId, version, items: [bank, reading, check] };
