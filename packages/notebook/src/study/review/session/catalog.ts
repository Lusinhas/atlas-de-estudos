import { identifier, object, studyRequest } from "../../shared";
import type { ReviewSkill } from "../agenda";

export async function reviewCatalog(signal?: AbortSignal) {
  const data = await studyRequest("revisoes", signal);
  const items = object(data).items;

  if (!Array.isArray(items)) {
    throw new Error("Não foi possível carregar as habilidades de revisão.");
  }

  const pools: Record<ReviewSkill, Set<string>> = {
    fracoes: new Set(),
    porcentagem: new Set(),
  };

  for (const item of items) {
    const { skill, questions } = object(item);

    if ((skill !== "fracoes" && skill !== "porcentagem") || !Array.isArray(questions)) {
      throw new Error("Catálogo de revisão inválido.");
    }

    for (const question of questions) {
      const id = object(question).id;

      if (!identifier(id)) {
        throw new Error("Questão de revisão inválida.");
      }

      pools[skill].add(id);
    }
  }

  return pools;
}
