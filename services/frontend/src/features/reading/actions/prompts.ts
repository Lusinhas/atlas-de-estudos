import { partition } from "~/features/reading/content/chapters";
import type { Block, Lesson } from "~/features/reading/publication";

interface Label {
  anchor: string;
  title: string;
  category?: string;
  review?: [string, string];
  answer?: string;
}

const fractionPractice: Record<string, Label> = {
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

export function prompts(lesson: Lesson) {
  const { exercises } = partition(lesson.content ?? []);
  const labels =
    lesson.slug === "matematica--fracoes-como-medida-e-reparticao"
      ? fractionPractice
      : {};
  const order = new Map(Object.keys(labels).map((id, index) => [id, index]));

  return exercises
    .toSorted((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity))
    .map((chapter, index) => {
      const authored = chapter.blocks.find((block) => block.activity?.title);
      const fallback: Label = {
        anchor: chapter.id,
        title: authored?.activity?.title || `Prática ${index + 1}`,
      };
      const label = labels[chapter.id] ?? fallback;
      const question = chapter.blocks.find((block) => block.role === "question");
      const intro = chapter.blocks.filter(
        (block) => block === question || block.role === "lead",
      );
      const solution = chapter.blocks.filter(
        (block) => !intro.includes(block) && block.role !== "question",
      );

      return {
        ...label,
        id: chapter.id,
        intro: intro.length ? intro : chapter.blocks,
        solution: reasoning(solution),
      };
    });
}

function reasoning(blocks: Block[]) {
  const arranged: Block[] = [];

  for (const block of blocks) {
    const previous = arranged.at(-1);

    if (block.type === "list" && block.ordered && previous?.text?.includes("\uFFF9")) {
      arranged.splice(arranged.length - 1, 0, block);
    } else {
      arranged.push(block);
    }
  }

  return arranged;
}
