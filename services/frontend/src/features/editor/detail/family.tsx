import type { Api } from "~/application/routing";
import { read } from "~/features/editor/session/request";
import type { Row } from "~/features/editor/session/state";
import { ContentSection } from "~/features/identity/settings";
import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";

interface Kin {
  resource: string;
  field: string;
  key: string;
  anchor: string;
  icon: string;
  title: string;
  none: string;
  create: string;
  empty: string;
  path: string;
  param: string;
  count: [string, string, string];
}

const kin: Record<string, Kin> = {
  areas: {
    resource: "courses",
    field: "area",
    key: "slug",
    anchor: "disciplinas",
    icon: "book",
    title: "Disciplinas desta categoria",
    none: "Nenhuma disciplina ainda",
    create: "Nova disciplina nesta categoria",
    empty: "Nenhuma disciplina usa esta categoria ainda.",
    path: "/admin/disciplinas",
    param: "categoria",
    count: ["moduleCount", "etapa", "etapas"],
  },
  courses: {
    resource: "modules",
    field: "courseId",
    key: "id",
    anchor: "etapas",
    icon: "track",
    title: "Etapas desta disciplina",
    none: "Nenhuma etapa ainda",
    create: "Nova etapa nesta disciplina",
    empty: "Esta disciplina ainda não tem etapas.",
    path: "/admin/etapas",
    param: "disciplina",
    count: ["lessonCount", "aula", "aulas"],
  },
};

export async function family(resource: string, item: Row, api: Api) {
  const relation = kin[resource];

  if (!relation) {
    return undefined;
  }

  const items: Row[] = [];

  for (let page = 1; page <= 10; page += 1) {
    const path = `/api/admin/${relation.resource}?pageSize=100&page=${page}`;
    const result = await read(api, path);
    const rows: Row[] = result.items ?? [];

    items.push(...rows.filter((row) => row[relation.field] === item[relation.key]));

    if (page >= Number(result.pageCount ?? 1)) {
      break;
    }
  }

  return items;
}

export function Family({
  resource,
  item,
  rows,
}: {
  resource: string;
  item: Row;
  rows: Row[];
}) {
  const relation = kin[resource];
  const query = new URLSearchParams({ [relation.param]: String(item[relation.key]) });
  const create = (
    <a className="button small" href={`${relation.path}/novo?${query}`}>
      <Icon name="plus" size={16} />
      {relation.create}
    </a>
  );

  return (
    <ContentSection title={relation.title} anchor={relation.anchor} aside={create}>
      {rows.length ? (
        <ul className="editor-family">
          {rows.map((row) => (
            <Relative key={String(row.id)} row={row} relation={relation} />
          ))}
        </ul>
      ) : (
        <div className="settings-rows">
          <EmptyState icon={relation.icon} title={relation.none}>
            {relation.empty}
          </EmptyState>
        </div>
      )}
    </ContentSection>
  );
}

function Relative({ row, relation }: { row: Row; relation: Kin }) {
  const [field, singular, plural] = relation.count;
  const total = Number(row[field] ?? 0);

  return (
    <li>
      <a
        className="row-link"
        data-invert=""
        href={`${relation.path}/${encodeURIComponent(String(row.id))}`}
      >
        <span className="editor-family-copy">
          <strong>{String(row.title ?? row.name ?? row.id)}</strong>
          <small>{String(row.slug ?? "")}</small>
        </span>
        <span className="editor-family-count">
          {total} {total === 1 ? singular : plural}
        </span>
        <Icon name="arrow" size={16} />
      </a>
    </li>
  );
}
