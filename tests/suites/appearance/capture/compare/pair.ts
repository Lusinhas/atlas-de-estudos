import { RegionError } from "~/appearance/capture/frame";

export async function pair<T>(
  reference: Promise<T>,
  candidate: Promise<T>,
): Promise<[T, T] | { issues: string[]; pixels: null }> {
  const results = await Promise.allSettled([reference, candidate]);
  const [left, right] = results;

  if (left.status === "fulfilled" && right.status === "fulfilled") {
    return [left.value, right.value];
  }

  const issues = results.flatMap((result, side) => {
    if (result.status !== "rejected") {
      return [];
    }

    const reason =
      result.reason instanceof RegionError
        ? result.reason.message
        : "não foi possível carregar e capturar a região";
    return [`${side ? "candidata" : "referência"}: ${reason}`];
  });

  return { issues, pixels: null };
}
