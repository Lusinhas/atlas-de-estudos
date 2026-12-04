export class Failure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export function invalid(message = "Confira os campos enviados."): never {
  throw new Failure(400, "INVALID_INPUT", message);
}

export function missing(): never {
  throw new Failure(404, "NOT_FOUND", "Conteúdo não encontrado.");
}

export function deny(): never {
  throw new Failure(401, "UNAUTHORIZED", "Credenciais inválidas ou expiradas.");
}
