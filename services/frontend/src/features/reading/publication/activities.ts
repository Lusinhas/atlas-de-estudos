import type { Chapter } from "~/features/reading/content/chapters";

interface ActivityLabel {
  anchor: string;
  title: string;
  category?: string;
  review?: [string, string];
  answer?: string;
}

const fractionPractice: Record<string, ActivityLabel> = {
  "questao-97": { anchor: "aula-secao-96-pratica", title: "Prática 1" },
  "questao-105": {
    anchor: "aula-secao-105",
    title: "Dois sucos na mesma jarra",
    category: "Prática",
    answer: "Conferir resposta",
  },
  "questao-118": {
    anchor: "aula-secao-111-pratica",
    title: "Fatias de duas pizzas",
    category: "Prática",
  },
  "questao-35": {
    anchor: "aula-secao-32-pratica",
    title: "A leitura do livro em dois dias",
    category: "Prática",
    review: ["Rever o trecho na teoria", "#aula-secao-32"],
  },
  "questao-93": {
    anchor: "aula-secao-92-pratica",
    title: "Uma porção do suco",
    category: "Prática",
    review: ["Rever o exemplo", "?modo=exemplos#aula-secao-92"],
  },
  "secao-19": {
    anchor: "aula-secao-20",
    title: "As fotografias de uma exposição",
    category: "Aprofundamento",
  },
};

const otherTitles: Record<string, Record<string, string>> = {
  "lingua-portuguesa--o-mesmo-fato-em-noticia-cronica-e-campanha": {
    "Resolução comentada": "O pedido no fim da crônica",
    "Gênero textual": "As sacolas reutilizáveis na campanha",
    "Problema de aprofundamento": "O plantio das mudas em gêneros diferentes",
  },
  "historia--como-colocar-acontecimentos-numa-linha-do-tempo": {
    "Resolução comentada": "Os séculos atravessados pelo diário",
    cronologia: "A ordem cronológica das cartas",
    "Problema de aprofundamento": "O cais e o crescimento do comércio",
  },
  "biologia--o-que-e-uma-celula-e-como-ela-usa-energia": {
    "Resolução comentada": "Uma célula com glicose e sem reposição de ATP",
    ATP: "A energia para repetir um movimento",
    "Problema de aprofundamento": "O estoque e o consumo de ATP no músculo",
  },
};

export function activityLabel(slug: string, chapter: Chapter, index: number) {
  const fractions = slug === "matematica--fracoes-como-medida-e-reparticao";
  const authored = chapter.blocks.find((block) => block.activity?.title);
  if (fractions && fractionPractice[chapter.id] && !authored) {
    return {
      label: fractionPractice[chapter.id],
      position: Object.keys(fractionPractice).indexOf(chapter.id),
    };
  }

  const origin = chapter.origin;
  const advanced = chapter.title === "Problema de aprofundamento";
  const guided = origin?.example && chapter.title !== "Resolução comentada";
  const explicit = authored?.activity?.title;
  const label: ActivityLabel = {
    anchor: origin
      ? origin.example
        ? `${origin.anchor}-pratica`
        : origin.anchor
      : chapter.id.replace(/^secao-(\d+)$/, (_, n) => `aula-secao-${Number(n) + 1}`),
    title:
      explicit ??
      otherTitles[slug]?.[chapter.title] ??
      chapter.title ??
      `Prática ${index + 1}`,
    category: advanced ? "Aprofundamento" : "Prática",
  };
  if (guided) {
    label.review = ["Rever o exemplo", `?modo=exemplos#${origin.anchor}`];
  } else if (origin && !origin.example) {
    label.answer = "Conferir resposta";
  }

  let position = 1;
  if (!explicit) {
    if (advanced) {
      position = 3;
    } else if (guided) {
      position = 2;
    } else if (chapter.title === "Resolução comentada") {
      position = 0;
    }
  }

  return { label, position };
}
