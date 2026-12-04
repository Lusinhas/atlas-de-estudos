import type { ContentBlock } from "@atlas/core";
import type { Extracted, Supplied } from "../archive";
import { layout, wording } from "./wording";

export function differences(row: Extracted, source?: Supplied) {
  const fields: string[] = [];

  if (!source || row.number !== source.number) {
    return ["identidade"];
  }

  compare("apoio", source.context, row.context, fields);
  compare("enunciado", source.statement, row.statement, fields);

  if (source.choices.length !== row.choices.length) {
    fields.push("quantidade de alternativas");
  }

  for (const [i, found] of row.choices.entries()) {
    const expected = source.choices[i];
    const name = `alternativa ${found.letter}`;

    if (
      !expected ||
      expected.letter !== found.letter ||
      (expected.position != null && expected.position !== found.position)
    ) {
      fields.push(`ordem: ${name}`);
    } else {
      compare(name, expected.content, found.content, fields);

      if (expected.assetKey) {
        fields.push(`imagem do catálogo: ${name}`);
      }
    }
  }

  return fields;
}

function compare(name: string, a: ContentBlock[], b: ContentBlock[], fields: string[]) {
  const left = wording(a).filter(Boolean).join(" ");
  const right = wording(b).filter(Boolean).join(" ");

  if (left !== right) {
    fields.push(`texto: ${name}`);
  }

  if (layout(a) !== layout(b)) {
    fields.push(`estrutura: ${name}`);
  }
}
