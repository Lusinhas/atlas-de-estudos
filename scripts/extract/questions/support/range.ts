const start = /\bquest(?:[ãa]o|[oõ]es)\s+(?:de\s+)?(?:n[uú]meros?\s+|n[.°ºo]\s*)?/iu;
const list = /^(\d{1,3})((?:\s*(?:,|e|a(?:t[eé])?|[à–—-])\s*\d{1,3})*)/iu;
const step = /(,|e|a(?:t[eé])?|[à–—-])\s*(\d{1,3})/giu;

export function targets(text: string) {
  const lead = start.exec(text);

  if (!lead) {
    return [];
  }

  const groups = list.exec(text.slice(lead.index + lead[0].length));

  if (!groups) {
    return [];
  }

  const numbers = [Number(groups[1])];

  for (const entry of (groups[2] ?? "").matchAll(step)) {
    const next = Number(entry[2]);
    const previous = numbers[numbers.length - 1] ?? 0;

    if (next <= previous) {
      break;
    }

    const from = /^[,e]$/iu.test(entry[1] ?? "") ? next : previous + 1;

    for (let n = from; n <= next; n++) {
      numbers.push(n);
    }
  }

  return numbers;
}
