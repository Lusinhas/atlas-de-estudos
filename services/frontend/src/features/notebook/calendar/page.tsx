import type { Entry } from "~/features/notebook/database";
import { Frame } from "~/features/notebook/layout";
import { dueSteps, entries, live, reviewPlans } from "~/features/notebook/local";
import { useLoad } from "~/features/notebook/shared";
import { Icon } from "~/ui/elements";
import { Plans } from "./plans";
import { Session } from "./session";

export function Calendar() {
  const { value, error } = useLoad<Entry[] | null>(entries, null);
  const rows = live(value ?? []);
  const plans = reviewPlans(rows);
  const due = dueSteps(rows);
  const answered = (id: string): Entry | undefined =>
    rows.find((row) => row.collection === "answer" && row.recordId === id);
  const start = due[0] && (
    <a className="button primary" href={`/questoes/${encodeURIComponent(due[0].id)}`}>
      <Icon name="play" size={16} />
      Começar revisão de hoje ({due.length})
    </a>
  );

  return (
    <Frame path="/caderno/revisao" actions={start}>
      <Session due={due} plans={plans} loading={value === null && !error} />
      <Plans plans={plans} answered={answered} error={error} />
    </Frame>
  );
}
