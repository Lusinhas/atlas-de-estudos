import type { DeskItem } from "../resources";

export function InstitutionRows({ rows }: { rows: DeskItem[] }) {
  return (
    <ul className="deskLedger institutionLedger" aria-label="Instituições">
      {rows.map((row) => {
        const short = clean(row.shortName);
        const name = clean(row.name);
        const distinct =
          short && short.toLocaleLowerCase("pt-BR") !== name.toLocaleLowerCase("pt-BR");

        const affiliation =
          row.slug === "escola-naval" && name === "Escola Naval"
            ? "Integra a Marinha do Brasil"
            : "";

        return (
          <li key={String(row.id)}>
            <strong>{short || name}</strong>
            {distinct && name ? (
              <span>{name}</span>
            ) : (
              affiliation && <span>{affiliation}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function clean(value: unknown) {
  return typeof value === "string"
    ? value.trim().replace(/\s+/gu, " ").normalize("NFC")
    : "";
}
