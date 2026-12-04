import type { Matches } from "../catalog";

export function searchStatus({ status, items }: Matches) {
  switch (status) {
    case "initial":
      return "Sugestões para começar";
    case "short":
      return "Digite pelo menos dois caracteres para buscar.";
    case "pending":
      return "Buscando no acervo…";
    case "error":
      return "Não foi possível carregar as sugestões.";
    case "ready":
      if (!items.length) {
        return "Nenhuma sugestão encontrada.";
      }

      return items.length === 1 ? "1 sugestão" : `${items.length} sugestões`;
  }
}
