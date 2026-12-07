import type { Entry } from "~/features/notebook/database";
import type { Step } from "~/features/notebook/local";
import { entries } from "~/features/notebook/local";
import { useLoad } from "~/features/notebook/shared";
import { Plans } from "./plans";
import { Session } from "./session";

export function Calendar() {
  const { value, error, refresh } = useLoad(entries, []);
  const live = value.filter((row) => !row.deletedAt);
  const plans = live.filter(
    (row) =>
      row.collection === "setting" &&
      Array.isArray(row.value.steps) &&
      row.value.steps.length > 0,
  );
  const answered = (id: string): Entry | undefined =>
    live.find((row) => row.collection === "answer" && row.recordId === id);
  const due = plans
    .flatMap((row) => row.value.steps as Step[])
    .filter((step) => Date.parse(step.due) <= Date.now() && !answered(step.id))
    .slice(0, 3);

  return (
    <>
      <Session due={due} refresh={refresh} />
      <Plans plans={plans} answered={answered} error={error} />
    </>
  );
}
