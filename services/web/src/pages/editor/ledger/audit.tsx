import type { DeskItem } from "../resources";

const dates = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function AuditRows({ items }: { items: DeskItem[] }) {
  if (!items.length) {
    return <p className="catalogNotice">Nenhuma alteração encontrada.</p>;
  }

  return (
    <ul className="deskLedger auditLedger" aria-label="Alterações registradas">
      {items.map((row) => {
        const action = name(row.actionLabel, row.action) || "Alteração";
        const resource = name(row.resourceLabel, row.resourceType);
        const raw = typeof row.createdAt === "string" ? row.createdAt : "";
        const stamp = /^(?:\d{4}-\d{2}-\d{2})[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/u.test(
          raw,
        )
          ? `${raw.replace(" ", "T")}Z`
          : raw;
        const time = new Date(stamp);

        return (
          <li key={String(row.id)}>
            <strong>{action}</strong>
            {resource && <span>{resource}</span>}
            {Number.isFinite(time.getTime()) && (
              <time dateTime={time.toISOString()}>{dates.format(time)}</time>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function name(label: unknown, code: unknown) {
  if (typeof label === "string" && label.trim()) {
    return label.trim();
  }

  const words =
    typeof code === "string" && /^[a-z][a-z0-9_-]{0,75}$/iu.test(code)
      ? code.replace(/([a-z])([A-Z])/gu, "$1 $2").replace(/[_-]+/gu, " ")
      : "";

  return words.charAt(0).toLocaleUpperCase("pt-BR") + words.slice(1);
}
