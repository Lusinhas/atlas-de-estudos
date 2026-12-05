import { object, words } from "@/application/data/notebook";

export function diagnostic(value: unknown) {
  const row = object(value);
  const step = Number(row.step);

  return {
    step: Number.isInteger(step) && step >= 0 && step <= 2 ? step : 0,
    phase: row.phase === "example" || row.phase === "retry" ? row.phase : "first",
    start: words(row.start),
    route: words(row.route),
    followup: words(row.followup),
    first: Array.isArray(row.first)
      ? (row.first.filter((v) => typeof v === "string") as string[])
      : [],
  };
}
