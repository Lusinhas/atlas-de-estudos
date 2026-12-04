import { isExamYear } from "../../runtime";

const markers = new Set(["n", "no", "numero"]);

export function markedNumber(words: string[], exam: boolean) {
  for (const [index, word] of words.entries()) {
    const compact = word.startsWith("q") ? positive(word.slice(1)) : undefined;

    if (compact && (exam || words.length === 1)) {
      words.splice(index, 1);

      return compact;
    }

    if (word === "questao" || (word === "q" && (exam || words.length === 2))) {
      const marked = markers.has(words[index + 1] ?? "");
      const last = index + (marked ? 2 : 1);
      const token = words[last] ?? "";
      const number = positive(token);

      if (number && (marked || !isExamYear(token))) {
        words.splice(index, last - index + 1);

        return number;
      }
    }
  }

  return undefined;
}

export function positive(token: string | undefined) {
  const number = Number(token);

  if (token && /^\d+$/u.test(token) && Number.isSafeInteger(number) && number > 0) {
    return number;
  }

  return undefined;
}
