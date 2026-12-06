import type { Catalog } from "~/features/practice/transport";
import { Select } from "~/ui/practice";

export function Filters({ catalog }: { catalog: Catalog }) {
  return (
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
  );
}
