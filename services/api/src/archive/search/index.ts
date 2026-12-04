import { edition } from "./edition";
import { matchInstitutions, words } from "./institutions";

export interface QuestionReference {
  text: string;
  institutions: string[];
  year?: number;
  number?: number;
  intent?: "questions";
}

export async function questionReference(
  db: D1Database,
  query: string,
): Promise<QuestionReference> {
  const tokens = words(query);
  const { institutions, remainder } = /\p{L}/u.test(query)
    ? await matchInstitutions(db, tokens)
    : { institutions: [], remainder: tokens };
  const { year, number, text } = edition(remainder, !!institutions.length);

  if (institutions.length || year || number) {
    return { institutions, year, number, text, intent: "questions" };
  }

  return { institutions, text: query };
}
