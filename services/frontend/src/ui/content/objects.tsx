import { keyed } from "~/ui/common/keys";
import { Prose } from "./prose";

type Props = { item: Record<string, unknown> };

export function Table({ item }: Props) {
  const headers = Array.isArray(item.headers) ? item.headers : [];
  const rows = Array.isArray(item.rows) ? item.rows : [];

  return (
    <div className="rich-table">
      <table>
        {typeof item.caption === "string" && (
          <caption>
            <Prose compact text={item.caption} />
          </caption>
        )}
        {headers.length > 0 && (
          <thead>
            <tr>
              {keyed(headers).map(({ key, value }) => (
                <th scope="col" key={key}>
                  <Prose text={value} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {keyed(rows).map(({ key, value: row }) => (
            <tr key={key}>
              {Array.isArray(row) &&
                keyed(row).map(({ key: cellKey, value }) => (
                  <td key={cellKey}>
                    <Prose text={String(value)} />
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Media({ item }: Props) {
  const asset =
    typeof item.asset === "object" && item.asset ? (item.asset as Props["item"]) : item;
  const key =
    typeof asset.key === "string"
      ? asset.key.split("/").map(encodeURIComponent).join("/")
      : "";
  const url = asset.url ?? item.src ?? (key ? `/api/assets/${key}` : undefined);
  const safe =
    typeof url === "string" &&
    (/^\/api\/assets\//.test(url) || /^https:\/\//i.test(url));

  if (!safe) {
    return null;
  }

  return (
    <figure>
      <img src={url} alt={String(asset.alt ?? item.alt ?? "")} />
      {typeof item.caption === "string" && (
        <figcaption>
          <Prose text={item.caption} compact />
        </figcaption>
      )}
    </figure>
  );
}
