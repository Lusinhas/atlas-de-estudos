export const strategiesCourse = "estrategias-de-prova";

export function inCollection(strategies: boolean) {
  const operator = strategies ? "=" : "<>";

  return `c.slug${operator}'${strategiesCourse}'`;
}
