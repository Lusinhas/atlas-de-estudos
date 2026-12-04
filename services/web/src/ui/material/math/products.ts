const argument = String.raw`(?:\{[a-z\d+^_\s-]+\}|[a-z\d])`;
const power = `(?:[_^]${argument})*`;
const factor = String.raw`(?:\\(?:d?frac|tfrac)\s*${argument}\s*${argument}|[a-z]|\d+)${power}`;
const operator = String.raw`\\(?:cdot|times)(?![a-z])`;
const dots = String.raw`\\cdots(?![a-z])`;
const chain = new RegExp(
  String.raw`^\s*${factor}(?:\s*(?:${operator}\s*${factor}|${dots}(?:\s*${factor})?))+[.,;:]?\s*$`,
  "iu",
);

export function productDots(tex: string) {
  return (
    tex.length < 3000 &&
    tex.includes("\\cdots") &&
    /\\(?:cdot|times)(?![a-z])/iu.test(tex) &&
    chain.test(tex)
  );
}
