const graphic =
  /^((?:de acordo com o|com base no) gráfico)\s+ao lado(?=\s*[,.:;!?]|\s*$)/iu;
const generic = /^\s*,\s*determine\s*:\s*$/iu;

export function questionLead(text: string): string {
  const position = graphic.exec(text);

  if (!position?.[1]) {
    return text;
  }

  const command = text.slice(position[0].length);

  return generic.test(command) ? position[1] : position[1] + command;
}
