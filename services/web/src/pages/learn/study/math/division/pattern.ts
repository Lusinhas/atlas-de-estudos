export interface Division {
  root: number;
  powers: number[];
  coefficients: number[];
  products: number[];
  sums: number[];
}

const model = /^\\begin\{array\}\{r\|(r{1,7})\|r\}([\s\S]+)\\end\{array\}$/u;

export function division(tex: string): Division | undefined {
  const match = model.exec(tex.trim());
  const width = (match?.[1]?.length ?? 0) + 1;
  const rows = match?.[2]?.split(/\\\\/u).map((row) => row.trim());

  if (rows?.length !== 3 || !rows[2]?.startsWith("\\hline")) {
    return;
  }

  const cells = rows.map((row, i) =>
    (i === 2 ? row.slice(6) : row).split("&").map((cell) => cell.trim()),
  );
  const [top, middle, last] = cells;

  if (
    !top ||
    !middle ||
    !last ||
    cells.some((row) => row.length !== width + 1) ||
    top[0] !== "" ||
    last[0] !== "" ||
    middle[1] !== ""
  ) {
    return;
  }

  const coefficients = numbers(top.slice(1));
  const products = numbers(middle.slice(2));
  const sums = numbers(last.slice(1));
  const root = numbers([middle[0] ?? ""])?.[0];

  if (
    !coefficients ||
    !products ||
    !sums ||
    root === undefined ||
    !coefficients[0] ||
    sums[0] !== coefficients[0]
  ) {
    return;
  }

  for (let i = 1; i < width; i++) {
    const previous = sums[i - 1];
    const coefficient = coefficients[i];
    const product = products[i - 1];

    if (
      previous === undefined ||
      coefficient === undefined ||
      product === undefined ||
      previous * root !== product ||
      coefficient + product !== sums[i]
    ) {
      return;
    }
  }

  const powers = coefficients.map((_, at) => coefficients.length - at - 1);

  return { coefficients, products, sums, root, powers };
}

function numbers(cells: string[]) {
  if (cells.every((cell) => /^[+-]?\d{1,7}$/u.test(cell))) {
    return cells.map(Number);
  }
}

export function polynomial(coefficients: number[]) {
  const terms: string[] = [];

  for (const [i, value] of coefficients.entries()) {
    if (!value) {
      continue;
    }

    const degree = coefficients.length - i - 1;
    const sign = value < 0 ? "-" : terms.length ? "+" : "";
    const factor = degree && Math.abs(value) === 1 ? "" : String(Math.abs(value));
    const power = degree > 1 ? `x^{${degree}}` : degree ? "x" : "";
    terms.push(sign + factor + power);
  }

  return terms.join("") || "0";
}
