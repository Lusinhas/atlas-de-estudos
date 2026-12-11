import type { Block, Study } from "~/features/lesson/publication";
import { isVisual } from "~/ui/visuals";

export interface Rules {
  compared: string[];
  probe?: string;
}

export const polynomialLesson = "polinomios-multiplicidade-e-raizes-complexas";
export const polynomialProbe = "quociente";

const structural = new Set(["heading", "source"]);
const roles = new Set(["question", "lead", "note"]);

export function proseRules(study: Study, slug: string): Rules {
  const sections = study.concept?.sections.map((section) => section.text) ?? [];
  const idea = study.formulaGuide?.idea;
  const compared = idea ? [...sections, idea] : sections;
  const probe = slug === polynomialLesson ? polynomialProbe : undefined;

  return { compared, probe };
}

export function staticBlock(block: Block, rules: Rules) {
  if (
    block.activity ||
    structural.has(block.type) ||
    roles.has(`${block.role}`) ||
    isVisual(block.type)
  ) {
    return false;
  }

  const text = typeof block.text === "string" ? block.text : "";

  if (!text) {
    return true;
  }

  if (rules.probe && text.includes(rules.probe)) {
    return false;
  }

  return !rules.compared.some((value) => value.includes(text));
}
