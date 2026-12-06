import { type FormEvent, useState } from "react";
import type { Catalog } from "~/features/practice/transport";
import {
  begin,
  draw,
  invalidPlan,
  maximum,
  type Session,
} from "~/features/simulations/session";
import { Toast } from "~/ui/elements";
import { SectionTitle } from "~/ui/practice";
import { Filters } from "./filters";
import { Quantity } from "./quantity";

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
    const query = new URLSearchParams({ count: String(count) });

    for (const key of ["institution", "subject"]) {
      const value = String(fields.get(key) ?? "");

      if (value) {
        query.set(key, value);
      }
    }

    busy(true);

    try {
      const { items } = await draw(query);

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

  return (
    <section className="sim-configure">
      <SectionTitle>Monte seu simulado</SectionTitle>
      <form className="pr-form sim-setup" onSubmit={submit}>
        <Filters catalog={catalog} />
        <div className="sim-plan">
          <div className="sim-quantities">
            <Quantity
              name="count"
              label="Número de questões"
              maximum={maximum.questions}
              initial={10}
              subject="o número de questões"
            />
            <Quantity
              name="duration"
              label="Duração (minutos)"
              maximum={maximum.minutes}
              disabled={unlimited}
              initial={30}
              subject="a duração"
            />
            <label className="sim-unlimited">
              <input
                type="checkbox"
                role="switch"
                aria-checked={unlimited}
                checked={unlimited}
                onChange={(event) => {
                  toggle(event.target.checked);
                  warn("");
                }}
              />
              Sem limite de tempo
            </label>
          </div>
          <button type="submit" className="pr-button primary" disabled={pending}>
            {pending ? "Preparando simulado…" : "Iniciar simulado"}
          </button>
        </div>
        {empty && <p role="status">Nenhuma questão disponível para esses filtros.</p>}
        <Toast message={error} tone="error" dismiss={() => warn("")} />
      </form>
    </section>
  );
}
