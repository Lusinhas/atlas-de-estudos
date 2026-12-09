import { type FormEvent, useState } from "react";
import { BoxHead } from "~/features/practice/layout";
import type { Catalog } from "~/features/practice/transport";
import { begin, draw, invalidPlan, type Session } from "~/features/simulations/session";
import { Icon, Toast } from "~/ui/elements";
import { Filters } from "./filters";
import { Guide, type Plan, Settings, usePlan } from "./plan";

interface SetupProps {
  catalog: Catalog;
  start: (s: Session) => void;
}

export function Setup({ catalog, start }: SetupProps) {
  const plan = usePlan(catalog);
  const [pending, busy] = useState(false);
  const [error, warn] = useState("");
  const [empty, setEmpty] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const count = Number(plan.count);
    const duration = plan.unlimited ? null : Number(plan.duration);
    const problem = invalidPlan(count, duration);

    setEmpty(false);
    warn(problem);
    if (problem) {
      focusInvalid(
        event.currentTarget,
        invalidPlan(count, null) ? "count" : "duration",
      );
      return;
    }

    busy(true);
    try {
      const { items } = await draw(query(plan, count));
      setEmpty(!items.length);
      if (items.length) {
        start(begin(items, count, duration, Date.now()));
      }
    } catch {
      warn("Não foi possível iniciar o simulado.");
    } finally {
      busy(false);
    }
  }

  return (
    <section className="pr-detail sim-configure">
      <form
        className="pr-panel sim-setup"
        onSubmit={submit}
        aria-busy={pending}
        noValidate
      >
        <BoxHead title="Monte seu simulado" />
        <div className="sim-settings">
          <Filters catalog={catalog} {...plan} />
          <Settings plan={plan} />
        </div>
        {empty && (
          <p className="notice warning" role="status">
            Nenhuma questão disponível para esses filtros.
          </p>
        )}
        <footer className="pr-foot sim-start">
          <button type="submit" className="button primary" disabled={pending}>
            <span key={pending ? "pending" : "idle"} className="arrive">
              {pending ? "Preparando simulado…" : "Iniciar simulado"}
            </span>
            {!pending && <Icon name="arrow" size={16} />}
          </button>
        </footer>
        <Toast message={error} tone="error" dismiss={() => warn("")} />
      </form>
      <Guide plan={plan} />
    </section>
  );
}

function focusInvalid(form: HTMLFormElement, field: string) {
  const control = form.elements.namedItem(field);

  if (control instanceof HTMLInputElement) {
    control.focus();
  }
}

function query(plan: Plan, count: number) {
  const search = new URLSearchParams({ count: String(count) });

  for (const key of ["institution", "subject"] as const) {
    if (plan[key]) {
      search.set(key, plan[key]);
    }
  }

  return search;
}
