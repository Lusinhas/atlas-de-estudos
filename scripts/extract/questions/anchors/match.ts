import { type Line, ordinalHeading } from "../../model";
import { prefix } from "../series/number";

export interface Anchor {
  index: number;
  number: number;
  label: string;
  offset: number;
  weak: boolean;
  plural?: true;
}

const question =
  /^quest(?:[ãa]o|\s*[˜~]\s*ao)\s*(?:n[º°o.]?\s*)?(\d{1,3})(?:\s*\/\s*(\d{1,3}))?(?=$|\s|[.):–—-](?!\d))/iu;
const pluralHeading = /^quest[õo]es\s+(\d{1,3})$/iu;
const code = /^([A-Z])\s?(\d{2,3})(?=$|\s*[:.)–—-](?:\s|$))/u;
const indexed = /^(?:\[[biu]\])*[A-Z](?:\[\/[biu]\])*\s*\[(?:sub|sup)\]/u;
const bracket = /^\{(\d{1,3})\}(?=\s|$)/u;
const ordinal = /^(\d{1,3})(?:[.)]\s*(?=\D|$)|\s*[-–—:]\s+|$)/u;
const ending = /^(?:\s*[–—-]{2,}\s*|[.):]\s*|\s*[–—-]\s+|\s+)/u;

export function match(line: Line, index: number): Anchor | null {
  const plural = pluralHeading.exec(line.text.trim());
  const named = plural ?? question.exec(line.text) ?? ordinalHeading.exec(line.text);
  const coded = named || indexed.test(line.rich) ? null : code.exec(line.text);
  const frame = named || coded ? null : bracket.exec(line.text);
  const numeric =
    named || coded || frame ? null : (ordinal.exec(line.text) ?? prefix(line));
  const word = named ?? coded ?? frame ?? numeric;

  if (!word) {
    return null;
  }

  const number = Number(coded ? word[2] : word[1]);
  const label = named?.[2]
    ? `${named[1]}/${named[2]}`
    : coded
      ? coded[1] + String(coded[2])
      : String(word[1]);
  const skipped = numeric
    ? 0
    : (line.text.slice(word[0].length).match(ending)?.[0].length ?? 0);

  return number
    ? {
        index,
        number,
        label,
        offset: word[0].length + skipped,
        weak: !!numeric || !!plural,
        plural: plural ? true : undefined,
      }
    : null;
}
