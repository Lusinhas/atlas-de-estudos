import { ArrowRight } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { Catalog } from "~/features/practice/transport";
import { begin, draw, type Session } from "~/features/simulations/session";
import { SectionTitle, Select } from "~/ui/practice";
import { Quantity } from "./quantity";

export function Setup({
  catalog,
  start,
}: {
  catalog: Catalog;
  start: (s: Session) => void;
}) {
  const [pending, busy] = useState(false);
  const [error, warn] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    const count = Number(fields.get("count"));
    const duration = Number(fields.get("duration"));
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
        warn("Nenhuma questão disponível para esses filtros.");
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
    <section>
      <SectionTitle>Monte seu simulado</SectionTitle>
      <form className="pr-form sim-setup" onSubmit={submit}>
        <div className="sim-filters">
          <Select
            name="institution"
            label="Banca"
            empty="Todas as bancas"
            options={catalog.institutions.map((i) => ({
              label: i.shortName ?? "",
              value: i.slug ?? "",
            }))}
          />
          <Select
            name="subject"
            label="Disciplina"
            empty="Todas as disciplinas"
            options={catalog.subjects
              .filter((i) => !i.parentId)
              .map((i) => ({ label: i.name ?? "", value: i.slug ?? "" }))}
          />
        </div>
        <div className="sim-plan">
          <div className="sim-quantities">
            <Quantity
              name="count"
              label="Número de questões"
              maximum={60}
              initial={10}
              subject="o número de questões"
            />
            <Quantity
              name="duration"
              label="Duração (minutos)"
              maximum={300}
              initial={30}
              subject="a duração"
            />
          </div>
          <button type="submit" className="pr-button primary" disabled={pending}>
            {pending ? "Preparando simulado…" : "Iniciar simulado"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
  );
}
