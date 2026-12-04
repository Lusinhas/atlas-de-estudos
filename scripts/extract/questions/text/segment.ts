import type { Line } from "../../model";

const tag = /(\[\/?(?:b|i|sup|sub|u)\])/gu;
const whitespace = /^\s*/u;

export function segment(line: Line, start: number, end = line.text.length): Line {
  const part = line.text.slice(start, end);
  const text = part.trim();

  if (!text) {
    return { ...line, text: "", rich: "" };
  }

  const plain = line.rich.replace(tag, "");
  const offset =
    plain.search(/\S/u) + start + (part.match(whitespace)?.[0].length ?? 0);
  const rich =
    plain.trim() === line.text.trim()
      ? markup(line.rich, offset, offset + text.length)
      : text;

  return { ...line, text, rich };
}

function markup(source: string, start: number, end: number) {
  const stack: string[] = [];
  let offset = 0;
  let result = "";

  for (const token of source.split(tag)) {
    if (token.startsWith("[/") && token.match(tag)) {
      stack.pop();
    } else if (token.startsWith("[") && token.match(tag)) {
      stack.push(token.slice(1, -1));
    } else {
      const left = Math.max(start - offset, 0);
      const right = Math.min(end - offset, token.length);

      if (right > left) {
        result += stack.map((key) => `[${key}]`).join("");
        result += token.slice(left, right);
        result += stack
          .toReversed()
          .map((key) => `[/${key}]`)
          .join("");
      }

      offset += token.length;
    }
  }

  return result;
}
