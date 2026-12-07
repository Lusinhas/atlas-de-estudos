import { type FormEvent, useState } from "react";
import type { Catalog } from "~/features/practice/transport";
import { begin, draw, invalidPlan, type Session } from "~/features/simulations/session";
import { Toast } from "~/ui/elements";
import { SectionTitle } from "~/ui/practice";
import { Filters } from "./filters";
import { Guide, Plan } from "./plan";

export function Setup({
  catalog,
  start,
}: {
  catalog: Catalog;
  start: (s: Session) => void;
}) {
  const [pending, busy] = useState(false);
  const [unlimited, toggle] = useState(false);
  const [error, warn] = useState("");
  const [empty, setEmpty] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    const count = Number(fields.get("count"));
    const duration = unlimited ? null : Number(fields.get("duration"));
    const problem = invalidPlan(count, duration);
    setEmpty(false);
    if (problem) {
      warn(problem);
      return;
    }

    warn("");
    busy(true);

    try {
      const { items } = await draw(query(fields, count));

      if (!items.length) {
        setEmpty(true);
      } else {
        start(begin(items, count, duration, Date.now()));
      }
    } catch {
      warn("Não foi possível iniciar o simulado.");
    } finally {
      busy(false);
    }
  }

  function choose(value: boolean) {
    toggle(value);
    warn("");
  }

  return (
    <section className="pr-detail sim-configure">
      <form className="pr-panel sim-setup" onSubmit={submit} aria-busy={pending}>
        <SectionTitle>Monte seu simulado</SectionTitle>
        <div className="sim-settings">
          <Filters catalog={catalog} />
          <Plan pending={pending} unlimited={unlimited} choose={choose} />
        </div>
        {empty && (
          <p className="notice warning" role="status">
            Nenhuma questão disponível para esses filtros.
          </p>
        )}
        <Toast message={error} tone="error" dismiss={() => warn("")} />
      </form>
      <Guide />
    </section>
  );
}

function query(fields: FormData, count: number) {
  const search = new URLSearchParams({ count: String(count) });

  for (const key of ["institution", "subject"]) {
    const value = String(fields.get(key) ?? "");

    if (value) {
      search.set(key, value);
    }
  }

  return search;
}
