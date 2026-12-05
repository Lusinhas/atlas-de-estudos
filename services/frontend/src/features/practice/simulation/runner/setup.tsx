import { type FormEvent, useState } from "react";
import type { Catalog } from "~/features/practice/catalog/bank";
import { begin, draw, type Session } from "~/features/practice/simulation/session";
import { Select } from "~/features/practice/ui";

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
    <form className="pr-form pr-sim-setup" onSubmit={submit}>
      <h2>Monte seu simulado</h2>
      <div className="pr-filter-grid">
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
        <label>
          Número de questões
          <input
            type="number"
            name="count"
            min="1"
            max="60"
            required
            defaultValue="10"
          />
        </label>
        <label>
          Duração (minutos)
          <input
            type="number"
            name="duration"
            min="1"
            max="300"
            required
            defaultValue="30"
          />
        </label>
      </div>
      <button type="submit" className="pr-button primary" disabled={pending}>
        Iniciar simulado
      </button>
      <p role="status">{error}</p>
    </form>
  );
}
