export function number(value: number) {
  return String(value).replace("-", "−");
}

export function factor(value: number) {
  return value < 0 ? `(${number(value)})` : number(value);
}
