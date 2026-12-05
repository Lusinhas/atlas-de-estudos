import { bookletLabel, count } from "@/application/data";

type Edition = {
  identity: string[];
  title: string;
  booklet: string;
  format: string;
  questions: unknown;
};

export function edition({ identity, title, booklet, format, questions }: Edition) {
  const context = unique(identity);
  const book = unique([bookletLabel(booklet)], context);
  const labels = new Map(book.map((part) => [key(part), part]));
  const name = unique([title], context).map((part) => labels.get(key(part)) ?? part);
  const heading = name.length ? name : book.length ? book : context;
  const credits = unique(context, heading);
  const variant = unique(book, heading);
  const category = unique([format], [...context, ...heading, ...variant]);
  const meta = [credits.join(" · "), variant.join(" · "), ...category].filter(Boolean);

  if (typeof questions === "number") {
    meta.push(count(questions, "questão", "questões"));
  }

  return { title: heading.join(" · ") || "Caderno de prova", meta };
}

function unique(values: string[], excluded: string[] = []) {
  const seen = new Set(excluded.map(key));
  const result: string[] = [];

  for (const part of values.flatMap((value) => value.split(/\s*·\s*/u))) {
    const normalized = key(part);

    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(part);
    }
  }

  return result;
}

function key(value: string) {
  return value.normalize("NFC").toLocaleLowerCase("pt-BR");
}
