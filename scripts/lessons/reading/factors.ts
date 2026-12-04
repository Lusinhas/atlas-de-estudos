const integer = String.raw`(?:\{(\d{1,9})\}|(\d))`;
export const fraction = `${String.raw`\\(?:[td]?frac)\s*` + integer}\\s*${integer}`;
const pair = new RegExp(fraction + String.raw`\s*(\\cdot|\\times)\s*` + fraction, "u");

export function crossing(tex: string) {
  return tex.replace(pair, (whole, a, b, c, d, sign, e, f, g, h) => {
    const [first, second] = [
      { top: Number(a ?? b), bottom: Number(c ?? d) },
      { top: Number(e ?? f), bottom: Number(g ?? h) },
    ] as const;

    if (!first.top || !first.bottom || !second.top || !second.bottom) {
      return whole;
    }

    const left = gcd(first.top, second.bottom);
    const right = gcd(second.top, first.bottom);

    if (left === 1 && right === 1) {
      return whole;
    }

    return (
      "\\frac{" +
      product(first.top, left) +
      "}{" +
      product(first.bottom, right) +
      "}" +
      sign +
      "\\frac{" +
      product(second.top, right) +
      "}{" +
      product(second.bottom, left) +
      "}"
    );
  });
}

export function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

export function product(value: number, factor: number) {
  if (factor === 1) {
    return String(value);
  }

  const crossed = `\\cancel{${factor}}`;
  const rest = value / factor;

  return rest === 1 ? crossed : `${rest}\\cdot${crossed}`;
}
