const sentences = new Intl.Segmenter("pt-BR", { granularity: "sentence" });
const protectedText =
  /\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\[(b|i|u|sub|sup)\][\s\S]*?\[\/\1\]|“[^”]*”|«[^»]*»|https?:\/\/[^\s]+/gu;
const transition =
  /^(?:Por exemplo|Considere|Compare|Suponha|Observe|Agora|Por outro lado|Já |Assim[, ]|Portanto|Logo[, ]|Em seguida|Por isso|No entanto|Para verificar|Se |Quando |Nesse caso)/u;

export function paragraph(text: string) {
  return text
    .split(/\n\s*\n/u)
    .map(passage)
    .join("\n\n");
}

function passage(text: string) {
  if (text.length < 260 || text.includes("\n") || /^\s*[-–—“«]/u.test(text)) {
    return text;
  }

  const fragments: string[] = [];
  const mask = text.replace(protectedText, (value) => {
    fragments.push(value);

    return `\uFFF9${fragments.length - 1}\uFFFB`;
  });
  const restore = (part: string) =>
    part.replace(/\uFFF9(\d+)\uFFFB/gu, (token, index) => fragments[index] ?? token);
  const parts = Array.from(sentences.segment(mask), (unit) => restore(unit.segment));

  return separate(parts).join("\n\n");
}

function separate(sentences: string[]) {
  const groups: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    const next = sentence.trimStart();
    const pivot = current.length >= 106 && transition.test(next);
    const long = current.length >= 215 && current.length + next.length > 325;

    if ((pivot || long) && next.length >= 26) {
      groups.push(current.trimEnd());
      current = "";
    }

    current += current ? sentence : next;
  }

  groups.push(current.trimEnd());

  return groups;
}
