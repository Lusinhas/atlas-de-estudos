export function printedLines(text: string) {
  return /[\r\n]|^(?:\[(?:b|i|u|sub|sup)\])*[\t \u00a0]/iu.test(text) || undefined;
}
