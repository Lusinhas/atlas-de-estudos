import { isExamYear } from "../../runtime";
import { markedNumber, positive } from "./numbers";

const labels = new Set(
  "ano da das de do dos em na no prova provas questao questoes vestibular vestibulares".split(
    " ",
  ),
);

export function edition(tokens: string[], hasInstitution: boolean) {
  const words = [...tokens];
  const number = markedNumber(words, hasInstitution || words.some(isExamYear));
  const year = takeYear(words, hasInstitution || number !== undefined);

  if (!number && year && hasInstitution && words.length === 1) {
    const bare = positive(words[0]);

    if (bare) {
      return { year, number: bare, text: "" };
    }
  }

  const text = words.every((word) => labels.has(word)) ? "" : words.join(" ");

  return { year, number, text };
}

function takeYear(words: string[], hasReference: boolean) {
  const years = words.filter(isExamYear);
  const [year] = years;

  if (!year || years.length !== 1) {
    return undefined;
  }

  if (!hasReference && words.some((word) => word !== year && !labels.has(word))) {
    return undefined;
  }

  words.splice(words.indexOf(year), 1);

  return Number(year);
}
