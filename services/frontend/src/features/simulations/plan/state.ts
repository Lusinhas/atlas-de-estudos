import { useState } from "react";
import type { Catalog } from "~/features/practice/transport";
import { maximum, type Problems, planProblems } from "~/features/simulations/session";
import { available, fit } from "./limits";

export type Plan = ReturnType<typeof usePlan>;

export function usePlan(catalog: Catalog) {
  const [choice, setChoice] = useState({ institution: "", subject: "" });
  const total = available(catalog, choice.institution, choice.subject);
  const [count, setCount] = useState(() => String(fit(10, total)));
  const [duration, setDuration] = useState("30");
  const [unlimited, setUnlimited] = useState(false);
  const [problems, setProblems] = useState<Problems>({});
  const clear = (field: keyof Problems) =>
    setProblems((current) => ({ ...current, [field]: undefined }));

  function pick(field: "institution" | "subject", value: string) {
    const next = { ...choice, [field]: value };
    const limit = available(catalog, next.institution, next.subject);

    setChoice(next);
    setCount((current) => String(fit(Number(current) || 10, limit)));
    clear("count");
  }

  function changeCount(text: string) {
    clear("count");
    setCount(text);
  }

  function changeDuration(text: string) {
    clear("duration");
    setDuration(text);
  }

  function toggle(on: boolean) {
    clear("duration");
    setUnlimited(on);
  }

  function check() {
    const time = unlimited ? null : Number(duration);
    const found = planProblems(Number(count), time, total || maximum.questions);

    setProblems(found);

    return found;
  }

  return {
    ...choice,
    total,
    count,
    setCount: changeCount,
    duration,
    setDuration: changeDuration,
    unlimited,
    toggle,
    problems,
    check,
    pick,
  };
}

export function planQuery(plan: Plan, count: number) {
  const search = new URLSearchParams({ count: String(count) });

  for (const key of ["institution", "subject"] as const) {
    if (plan[key]) {
      search.set(key, plan[key]);
    }
  }

  return search;
}
