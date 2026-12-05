export const reasons: Record<string, string> = {
  conceito: "Conceito",
  interpretacao: "Interpretação",
  calculo: "Cálculo",
  tempo: "Tempo",
};
const aliases: Record<string, string> = {
  concept: "conceito",
  interpretation: "interpretacao",
  calculation: "calculo",
  time: "tempo",
};

export function reasonKey(value: string) {
  const key = value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  return aliases[key] ?? key;
}
