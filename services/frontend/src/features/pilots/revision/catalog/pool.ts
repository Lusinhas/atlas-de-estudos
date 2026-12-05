import { retrieve } from "@/application/data/catalog/request";

export type ReviewSkill = "fracoes" | "porcentagem";
export type ReviewCatalog = {
  items: {
    skill: ReviewSkill;
    title: string;
    questions: { id: string; board: string; year: number; number: number }[];
  }[];
};

let request: Promise<ReviewCatalog> | undefined;

export function reviewPool() {
  request ??= retrieve<ReviewCatalog>("/revisoes").catch((error) => {
    request = undefined;
    throw error;
  });

  return request;
}

export function titleFor(skill: ReviewSkill) {
  return skill === "fracoes" ? "Frações" : "Porcentagem";
}
