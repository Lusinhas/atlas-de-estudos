import type { Line } from "../../model";
import type { Support } from "./attachment";
import { targets } from "./range";

export { attach } from "./attachment";

const starts =
  /^(?:instru[çc][aã]o\b|(?:para|ao)\s+responder\b|(?:o[s]? |as? )?(?:texto[s]?|enunciado|material|quest[oõ]es|quest[ãa]o|figura|imagem)\b|(?:leia|observe|considere|analise|examine)\b|(?:com base|baseie-se)\b)/iu;
const implicit = /\b(?:quest[oõ]es|quest[ãa]o)\s+(?:seguintes?|a seguir)\b/iu;
const bare = /^quest(?:[oõ]es|[ãa]o)\s+(?:de\s+)?\d[\d\s,eàa–—.-]*$/iu;
const dangling =
  /(?:quest[oõ]es?|quest[ãa]o|n[uú]meros?|res-?|(?:responder|comum)\s+(?:[aà]s?)?)\s*$/iu;

export function supports(lines: Line[], next: number): Support[] {
  const result: Support[] = [];

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];

    if (!line || !starts.test(line.text) || bare.test(line.text)) {
      continue;
    }

    const lead = instruction(lines, index);
    const explicit = targets(lead.text);
    const uncertain = !explicit.length && implicit.test(lead.text);

    if (explicit.includes(next) || uncertain) {
      result.push({
        index,
        lines: [],
        targets: explicit,
        uncertain,
        announcement: lead.count,
      });
    }
  }

  for (let i = 0; i < result.length; i++) {
    const support = result[i];

    if (support) {
      support.lines = lines.slice(support.index, result[i + 1]?.index);
    }
  }

  return result;
}

function instruction(lines: Line[], index: number) {
  let text = lines[index]?.text ?? "";
  let count = 1;

  for (const line of lines.slice(index + 1, index + 4)) {
    if ((targets(text).length && !dangling.test(text)) || /[.!?]$/u.test(text)) {
      break;
    }

    count++;
    text = text.endsWith("-") ? text.slice(0, -1) + line.text : `${text} ${line.text}`;
  }

  return { text, count };
}
