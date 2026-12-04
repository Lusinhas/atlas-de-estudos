import { Failure, first } from "../../../../runtime";

export async function revision(db: D1Database) {
  const value = await first<{ generation: string; version: number }>(
    db,
    "SELECT generation,version FROM export_revision WHERE id=1",
  ).catch((error: unknown) => {
    if (String(error).includes("no such table: export_revision")) {
      return null;
    }

    throw error;
  });

  if (!value) {
    throw new Failure(
      503,
      "EXPORT_UNAVAILABLE",
      "Aplique as migrações do acervo para habilitar a revisão editorial.",
    );
  }

  return `${value.generation}-${value.version}`;
}

export function stale(): never {
  throw new Failure(409, "EXPORT_CHANGED", "O acervo mudou. Gere um novo plano.");
}
