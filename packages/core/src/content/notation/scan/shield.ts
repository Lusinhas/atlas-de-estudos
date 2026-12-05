const protectedText = [
  /\\\([\s\S]*?(?:\\\)|$)|\\\[[\s\S]*?(?:\\\]|$)/u,
  /\$\$[\s\S]*?(?:\$\$|$)|(?<![\w\\])\$(?!\s)[^$\n]+?\$/u,
  /(?:https?:\/\/|www\.)[^\s<>"»”]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}/iu,
  /(?<![\p{L}\d])'[^'\n]+'|«[^»]*(?:»|$)|“[^”]*(?:”|$)|‘[^’]*(?:’|$)|"[^"\n]*(?:"|$)|`[^`\n]*(?:`|$)/u,
  /<\/?[A-Za-z][^<>\n]{0,160}>/u,
  /\[(?:\/?[\w-]+(?:\s+[^\]\n]+)?)\]|\\[a-zA-Z]+(?:\{[^{}\n]*\})*/u,
  /\b\d{1,4}([./-])\d{1,2}\1\d{2,4}\b|\b\d{4}[-/–]\d{2,4}\b|\b\d{2}\/\d{4}\b/u,
  /\b(?:[Aa]rt(?:igo)?\.?|pp?\.|págs?\.|n[º°.]|[Ll]ei|ISBN|ISSN)\s*\d[\d./º°–-]*/iu,
  /\b(?:[A-Z][A-Z\d]{1,}|[A-Z][a-z]?)-\d{2,}\b/u,
  /\b(?:[Gg]rupo|[Tt]urma|[Cc]lasse|[Vv]ersão|[Tt]ipo|[Pp]lano|[Ff]ormato)s?\s+[A-Z][/-][A-Z]\b/iu,
  /\b(?:[Dd]ia|[Dd]ata|[Ee]m)\s+\d{1,2}\/\d{1,2}\b/iu,
  /\b[A-Z][A-Za-z₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]*(?:[₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+[A-Z][A-Za-z₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]*|\((?:aq|s|l|g)\))/u,
  /\b\d{2}:\d{2}(?::\d{2})?\b|\r?\n/u,
];

const shield = new RegExp(protectedText.map((part) => part.source).join("|"), "gu");

export function editable(text: string, format: (prose: string) => string) {
  const prose = text.replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/gu, "");

  if (/\\(?:[a-zA-Z]+|[,;! ])|\$?\{[^}]*\}/u.test(prose)) {
    return text;
  }

  let output = "";
  let start = 0;

  for (const match of text.matchAll(shield)) {
    output += format(text.slice(start, match.index)) + match[0];
    start = match.index + match[0].length;
  }

  return output + format(text.slice(start));
}
