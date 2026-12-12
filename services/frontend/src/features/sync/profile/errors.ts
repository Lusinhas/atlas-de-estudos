export class SessionRequired extends Error {
  constructor() {
    super("Entre para usar seu caderno.");
  }
}

export class SessionChanged extends Error {
  constructor() {
    super("A conta deste aparelho mudou. Recarregue a página para continuar.");
  }
}
