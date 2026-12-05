let tail = Promise.resolve();

export function exclusive<T>(operation: () => Promise<T>): Promise<T> {
  const locks = globalThis.navigator?.locks;

  if (locks) {
    return locks.request("atlas-vivo:cofre", operation);
  }

  const result = tail.then(operation);
  tail = result.then(
    () => undefined,
    () => undefined,
  );

  return result;
}
