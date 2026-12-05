import { BookOpen, Play, Timer } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { Catalog } from "~/features/practice/transport";
import { begin, draw, type Session } from "~/features/simulations/session";
import { SectionTitle, Select } from "~/ui/practice";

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
        <fieldset>
          <legend>
            <BookOpen size={18} aria-hidden="true" />
            Conteúdo da prova
          </legend>
          <div className="pr-fields">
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
        </fieldset>
        <fieldset>
          <legend>
            <Timer size={18} aria-hidden="true" />
            Quantidade e tempo
          </legend>
          <div className="pr-fields">
            <Limit name="count" label="Número de questões" maximum={60} initial={10} />
            <Limit
              name="duration"
              label="Duração (minutos)"
              maximum={300}
              initial={30}
            />
          </div>
        </fieldset>
        <div className="sim-submit">
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="pr-button primary" disabled={pending}>
            <Play size={16} aria-hidden="true" />{" "}
            {pending ? "Preparando simulado…" : "Iniciar simulado"}
          </button>
        </div>
      </form>
    </section>
  );
}

function Limit({
  name,
  label,
  maximum,
  initial,
}: {
  name: string;
  label: string;
  maximum: number;
  initial: number;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        name={name}
        min={1}
        max={maximum}
        required
        defaultValue={initial}
      />
    </label>
  );
}
