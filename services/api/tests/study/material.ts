export const source = "questao-das-ondas";
export const figureKey = "media/periodo.png";
export const document = {
  examples: [
    {
      sourceId: source,
      prompt: "Compare os movimentos.",
      method: "Leia a frequência.",
      steps: ["Represente os ciclos."],
      answer: "O primeiro é mais rápido.",
    },
  ],
  application: { sourceKey: source, title: "Explique a frequência." },
  formulaRelation: {
    tex: "f = \\frac{1}{T}",
    spoken: "Frequência é o inverso do período.",
    terms: [["T_0", "período inicial"]],
    interpretation: "Quanto maior o período, menor a frequência.",
    sources: [["Atlas", "https://example.org/periodo"]],
  },
  fractionModel: {
    selected: 1,
    total: 2,
    caption: "Metade de um período.",
    equivalent: { selected: 2, total: 4, caption: "Dois quartos de um período." },
  },
  formulaGuide: {
    idea: "Divida um intervalo em partes iguais.",
    equations: ["t=T/2"],
    notes: ["T representa o período completo."],
    symbols: [["t_1,t_2", "instantes em 1/2 ciclo"]],
    example: {
      prompt: "Quanto dura meio ciclo de oito segundos?",
      method: "Divida o período por dois.",
      steps: ["8/2=4"],
      notes: ["Cada metade dura quatro segundos."],
      answer: "Quatro segundos.",
      figure: {
        file: "periodo.png",
        assetKey: figureKey,
        width: 1,
        height: 1,
        alt: "Um período.",
        caption: "Figura do exemplo.",
        author: "Atlas",
        source: ["Atlas", "https://example.org/periodo"],
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
        edition: "Atlas",
      },
    },
  },
  guided: {
    title: "Ondas de um lago",
    definition: "Ondas transmitem energia.",
    invite: "Compare os registros.",
    refs: [],
    steps: [
      {
        label: "Dois pulsos",
        rows: [["Ciclos", "2"]],
        explanation: "Observe os dois ciclos.",
      },
    ],
  },
  concept: {
    title: "Frequência",
    definition: "Ciclos por segundo.",
    outline: "Oscilação",
    sections: [
      { title: "Contar ciclos", text: "Registre as oscilações completas." },
      { title: "Medir o tempo", text: "Compare os intervalos registrados." },
    ],
  },
  unit: {
    title: "Movimento",
    opening: ["Acompanhe a boia."],
    terms: [["Hz", "Hertz"]],
    lessons: [
      { sourceKey: "orbita" },
      { sourceKey: "rascunho" },
      { sourceKey: "ondas" },
    ],
  },
};
