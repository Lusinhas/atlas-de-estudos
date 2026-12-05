export function draw(size: number): number {
  if (!Number.isSafeInteger(size) || size < 1 || size > 0x1_0000_0000) {
    throw new Error("Sorteio inválido.");
  }

  const limit = 0x1_0000_0000 - (0x1_0000_0000 % size);
  const cell = new Uint32Array(1);
  let number: number;

  do {
    [number = 0] = crypto.getRandomValues(cell);
  } while (number >= limit);

  return number % size;
}

export function shuffled<T extends object>(items: readonly T[]): T[] {
  const pool = [...items];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    const left = pool[i];
    const right = pool[j];

    if (left && right) {
      pool[i] = right;
      pool[j] = left;
    }
  }

  return pool;
}
