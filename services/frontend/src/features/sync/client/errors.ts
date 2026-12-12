const ownerMismatch = "OWNER_MISMATCH";

export class RemoteError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

export class RecordTooLarge extends Error {
  constructor() {
    super("Este registro passa de 64 KiB e não pode ir para a conta. Encurte o texto.");
  }
}

export function isOwnerMismatch(error: unknown) {
  return error instanceof RemoteError && error.code === ownerMismatch;
}

export function hasCode(error: unknown, code: string): error is RemoteError {
  return error instanceof RemoteError && error.code === code;
}
