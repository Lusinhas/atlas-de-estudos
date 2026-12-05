export const limit = 8;

export async function settle(tasks: Promise<unknown>[]) {
  const failures = (await Promise.allSettled(tasks)).flatMap((result) =>
    result.status === "rejected" ? [result.reason] : [],
  );

  if (failures.length) {
    throw new AggregateError(failures, "A limpeza de mídias será retomada.");
  }
}
