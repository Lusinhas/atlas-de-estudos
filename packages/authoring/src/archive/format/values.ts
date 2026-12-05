export const archiveByteLimit = 32 * 1024 * 1024;

export function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function integer(value: unknown, minimum = 0): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum;
}

export function invalidPlan(): never {
  throw new TypeError("O plano de exportação é inválido. Gere o plano novamente.");
}
