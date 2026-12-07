import { useEffect, useState } from "react";
import { Icon } from "~/ui/elements";

interface Item {
  key: string;
  title: string;
  kind: string;
  icon: string;
  url: string;
}

export function Resume() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let active = true;

    recent()
      .then((list) => active && setItems(list))
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  if (!items.length) {
    return null;
  }

  return (
    <section className="resume arrive" aria-labelledby="resume-titulo">
      <h2 id="resume-titulo">Continuar estudando</h2>
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            <a className="row-link" href={item.url} data-invert="">
              <Icon name={item.icon} size={20} />
              <span>
                <strong>{item.title}</strong>
                <small>{item.kind}</small>
              </span>
              <Icon name="arrow" size={16} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function recent(): Promise<Item[]> {
  const [{ entries }, { describe }] = await Promise.all([
    import("~/features/notebook/records"),
    import("~/features/notebook/collection/model"),
  ]);
  const rows = await entries();

  return rows
    .filter((row) => !row.deletedAt)
    .map(describe)
    .filter((item) => item.url)
    .sort((left, right) => right.entry.updatedAt.localeCompare(left.entry.updatedAt))
    .slice(0, 3)
    .map((item) => ({
      key: `${item.entry.collection}/${item.entry.recordId}`,
      title: item.title,
      kind: item.kind,
      icon: item.icon,
      url: item.url ?? "/caderno",
    }));
}
