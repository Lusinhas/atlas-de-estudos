export const interest = "exponenciais-juros-e-meia-vida";
export const interestPath = `/aulas/matematica/${interest}`;

export const probes = [
  {
    title: "Porcentagens",
    prompt: "Uma aplicação cresce 8% em um mês. Qual fator multiplica o saldo inicial?",
    choices: ["0,08", "1,08", "1,8"],
    answer: "1,08",
    explanation:
      "O saldo final reúne os 100% iniciais e o acréscimo de 8%. De R$ 100 para R$ 108, o fator é 108/100, ou 1,08.",
    slug: "porcentagens-pontos-percentuais-e-bases-moveis",
    anchor: "aula-secao-15",
    again:
      "Uma mensalidade aumenta 6%. Por qual número multiplicar seu valor anterior?",
    alternatives: ["0,94", "1,6", "1,06"],
    equivalent: "1,06",
  },
  {
    title: "Potências",
    prompt:
      "Um capital recebe o fator 1,10 em cada um de três meses. Que expressão representa o fator acumulado?",
    choices: ["3 × 1,10", "1,10³", "1 + 0,10 ÷ 3"],
    answer: "1,10³",
    explanation:
      "Em cada mês, o saldo anterior é multiplicado por 1,10. Três atualizações dão 1,10 × 1,10 × 1,10. O expoente conta os períodos.",
    slug: "potencias-e-raizes-a-partir-de-um-quadrado",
    anchor: "aula-secao-9",
    again:
      "Um saldo é multiplicado por 1,04 em cada bimestre. Que fator corresponde a quatro bimestres?",
    alternatives: ["1,04⁴", "4 × 1,04", "1,16"],
    equivalent: "1,04⁴",
  },
] as const;

export const followup = {
  prompt:
    "R$ 500 ficam aplicados a 10% ao ano, por dois anos, sem novos depósitos. Qual é o saldo final?",
  choices: ["R$ 600,00", "R$ 605,00", "R$ 610,00"],
  answer: "R$ 605,00",
};
